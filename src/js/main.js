import { COPY, EXPERIENCE_LOGOS, CALENDAR_URL, CASE_STUDIES } from './content.js';
import { escapeHtml, methodStepsHtml, systemsHtml, logosHtml, caseStudyCardsHtml, fitListHtml, faqHtml } from './render.js';
import { SceneManager } from './core/SceneManager.js';
import { ScrollManager } from './core/ScrollManager.js';
import { Effects } from './three/Effects.js';
import { initGeoAnswers } from './geo-answer.js';

// The server picks the language from the URL (/ for English, /ar/ for Arabic) and marks
// it on <html lang>, so every language has its own crawlable address.
const SUPPORTED_LANGUAGES = ['en', 'ar'];
const DEFAULT_LANGUAGE = 'en';

class App {
    constructor() {
        this.language = this.getInitialLanguage();
        this.sceneManager = null;
        this.scrollManager = null;
        this.effects = null;
        this.clock = new THREE.Clock();
        this.isAnimating = false;
    }

    init() {
        this.renderContent();
        this.setupNavigation();
        const more = document.querySelector('.work-more');
        more?.addEventListener('click', () => {
            const expanded = more.getAttribute('aria-expanded') !== 'true';
            more.setAttribute('aria-expanded', String(expanded));
            document.getElementById('work-grid').classList.toggle('is-expanded', expanded);
            more.textContent = expanded ? 'Show fewer case studies' : 'Show all case studies';
        });
        this.setupAuditFloat();
        this.setFooterYear();

        this.sceneManager = new SceneManager().init();
        this.effects = new Effects(this.sceneManager.getScene()).init();
        this.scrollManager = new ScrollManager().init();
        this.setupScrollCallbacks();
        this.setupResizeHandler();
        this.updateThreeBackgroundFromScroll();
        this.startAnimation();
    }

    // The markup carries a hardcoded year as the no-JS fallback; this keeps it current.
    setFooterYear() {
        const year = document.querySelector('[data-footer-year]');
        if (year) year.textContent = String(new Date().getFullYear());
    }

    // The rope is a hero device. It resolves to the right of the viewport, which is exactly
    // where the following sections put their copy — so retire it as soon as the first
    // content section starts rising, not only once the intro has fully cleared the top.
    updateThreeBackgroundFromScroll() {
        const hero = document.getElementById('home');
        if (!hero || !this.sceneManager) return;
        this.sceneManager.setThreeBackgroundVisible(hero.getBoundingClientRect().bottom > 0);
    }

    getInitialLanguage() {
        const pageLanguage = document.documentElement.lang;
        return SUPPORTED_LANGUAGES.includes(pageLanguage) ? pageLanguage : DEFAULT_LANGUAGE;
    }

    get copy() {
        return COPY[this.language] || COPY[DEFAULT_LANGUAGE];
    }

    renderContent() {
        const copy = this.copy;
        const isArabic = this.language === 'ar';

        document.documentElement.lang = this.language;
        document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
        document.body.dataset.language = this.language;
        document.title = copy.meta.title;

        const description = document.querySelector('meta[name="description"]');
        if (description) {
            description.setAttribute('content', copy.meta.description);
        }

        document.querySelectorAll('[data-i18n]').forEach((element) => {
            const value = this.getPath(copy, element.dataset.i18n);
            if (typeof value === 'string') {
                element.textContent = value;
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
            const value = this.getPath(copy, element.dataset.i18nAria);
            if (typeof value === 'string') {
                element.setAttribute('aria-label', value);
            }
        });

        document.querySelectorAll('a[href*="calendar.app.google"]').forEach((link) => {
            link.href = CALENDAR_URL;
        });

        this.renderMethodSteps(copy.method.steps);
        this.renderSystems(copy.systems.items);
        this.renderLogos();
        this.renderCaseStudies(copy.work);
        this.renderFitList(copy.fit.items);
        const faq = document.getElementById('faq-list');
        if (faq) faq.innerHTML = faqHtml(copy.faq.items);
        this.updateMenuButton(false);

        if (this.scrollManager) {
            this.scrollManager.refresh();
        }
    }

    getPath(source, path) {
        return path.split('.').reduce((value, key) => {
            if (value && Object.prototype.hasOwnProperty.call(value, key)) {
                return value[key];
            }
            return undefined;
        }, source);
    }

    // The server already wrote this markup into the page for crawlers; rendering it again
    // here keeps the page correct when content.js changes without a server restart.
    renderMethodSteps(steps) {
        const list = document.getElementById('method-list');
        if (list) list.innerHTML = methodStepsHtml(steps);
    }

    renderSystems(items) {
        const grid = document.getElementById('systems-grid');
        if (!grid) return;
        grid.innerHTML = systemsHtml(items);
        // A missing picture should not leave an empty frame.
        grid.querySelectorAll('.service-tile__media img').forEach((img) => {
            img.addEventListener('error', () => img.closest('.service-tile__media')?.remove());
        });
        initGeoAnswers(grid);
    }

    renderLogos() {
        const grid = document.getElementById('logo-strip');
        if (!grid) return;
        grid.innerHTML = logosHtml(EXPERIENCE_LOGOS);
        // Same optical sizing as the careers wall: wide wordmarks shrink, square marks grow.
        grid.querySelectorAll('img').forEach((img) => {
            const size = () => {
                const aspect = img.naturalWidth / img.naturalHeight || 1;
                img.style.setProperty('--logo-h', `${Math.round(Math.min(38, Math.max(16, 40 / Math.pow(aspect, 0.4))))}px`);
            };
            if (img.complete && img.naturalWidth) size();
            else img.addEventListener('load', size);
        });
    }

    renderCaseStudies(workCopy) {
        const grid = document.getElementById('work-grid');
        if (!grid) return;
        grid.dataset.count = String(CASE_STUDIES.length);
        grid.innerHTML = caseStudyCardsHtml(CASE_STUDIES, workCopy);
    }

    renderFitList(items) {
        const list = document.getElementById('fit-list');
        if (list) list.innerHTML = fitListHtml(items);
    }

    setupNavigation() {
        const toggle = document.querySelector('[data-menu-toggle]');
        const nav = document.getElementById('site-nav');
        if (!toggle || !nav) return;

        toggle.addEventListener('click', () => {
            const nextState = !document.body.classList.contains('nav-open');
            document.body.classList.toggle('nav-open', nextState);
            this.updateMenuButton(nextState);
        });

        nav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                this.closeMenu();
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.closeMenu();
            }
        });
    }

    closeMenu() {
        document.body.classList.remove('nav-open');
        this.updateMenuButton(false);
    }

    updateMenuButton(isOpen) {
        const toggle = document.querySelector('[data-menu-toggle]');
        if (!toggle) return;

        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? this.copy.ui.closeMenu : this.copy.ui.openMenu);
    }

    // Floating audit offer: shows once the hero is behind you, and steps aside over the
    // closing CTA so there are never two competing calls to action on screen.
    setupAuditFloat() {
        const float = document.querySelector('[data-audit-float]');
        if (!float) return;

        if (window.sessionStorage.getItem('spaghetti-audit-dismissed') === '1') {
            float.remove();
            return;
        }

        float.hidden = false;

        const dismiss = float.querySelector('[data-audit-dismiss]');
        if (dismiss) {
            dismiss.addEventListener('click', () => {
                float.classList.remove('is-visible');
                window.sessionStorage.setItem('spaghetti-audit-dismissed', '1');
                window.setTimeout(() => float.remove(), 400);
            });
        }

        const fit = document.getElementById('fit');
        const update = () => {
            const pastHero = window.scrollY > window.innerHeight * 0.85;
            const atClosingCta = fit
                ? fit.getBoundingClientRect().top < window.innerHeight * 0.75
                : false;
            float.classList.toggle('is-visible', pastHero && !atClosingCta);
        };

        let ticking = false;
        window.addEventListener(
            'scroll',
            () => {
                if (ticking) return;
                ticking = true;
                window.requestAnimationFrame(() => {
                    update();
                    ticking = false;
                });
            },
            { passive: true }
        );

        window.addEventListener('resize', update);
        update();
    }

    setupScrollCallbacks() {
        this.scrollManager.on('onScrollProgress', (progress) => {
            this.sceneManager.updateScrollProgress(progress);
            this.effects.updateScrollProgress(progress);
            this.updateThreeBackgroundFromScroll();
        });

        this.scrollManager.on('onSceneChange', (payload) => {
            this.updateActiveNavigation(payload.scene);
        });

        this.scrollManager.on('onSceneProgress', (payload) => {
            this.effects.updateSceneState(payload);
        });

        this.scrollManager.on('onSectionVisible', ({ section }) => {
            section.classList.add('section-ready');
        });
    }

    setupResizeHandler() {
        window.addEventListener('resize', () => {
            this.sceneManager.handleResize();
            this.effects.positionRig();
            this.scrollManager.refresh();
            this.updateThreeBackgroundFromScroll();
        });
    }

    updateActiveNavigation(scene) {
        const nav = document.getElementById('site-nav');
        if (!nav) return;

        nav.querySelectorAll('a').forEach((link) => {
            const href = link.getAttribute('href') || '';
            const targetId = href.startsWith('#') ? href.slice(1) : '';
            const isActive = targetId === scene;
            link.classList.toggle('is-active', isActive);
            link.setAttribute('aria-current', isActive ? 'page' : 'false');
        });
    }

    startAnimation() {
        if (this.isAnimating) return;
        this.isAnimating = true;

        const animate = () => {
            if (!this.isAnimating) return;

            const time = this.clock.getElapsedTime();
            this.sceneManager.updateCamera(time);
            if (this.sceneManager.isThreeBackgroundVisible()) {
                this.effects.animate(time, this.sceneManager.pointer);
                this.sceneManager.render();
            }

            requestAnimationFrame(animate);
        };

        animate();
    }

    escapeHtml(value) {
        return escapeHtml(value);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    const app = new App();
    app.init();
    window.app = app;
});

import { initGeoAnswers } from './geo-answer.js';

// Region landing pages (/ai-agency/*) are fully rendered on the server (lib/seo.js).
// This script only adds the mobile menu and keeps the footer year current.
const toggle = document.querySelector('[data-menu-toggle]');
const nav = document.getElementById('site-nav');
const isArabic = document.documentElement.lang === 'ar';

const setMenu = (open) => {
    document.body.classList.toggle('nav-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.setAttribute('aria-label', open ? (isArabic ? 'إغلاق القائمة' : 'Close navigation') : (isArabic ? 'فتح القائمة' : 'Open navigation'));
};

toggle?.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });

const year = document.querySelector('[data-footer-year]');
if (year) year.textContent = String(new Date().getFullYear());

// Showcase pages: sections fade up as they scroll into view. The hidden state is only
// applied once this runs (html.reveal-ready), so the content never depends on it.
const revealable = document.querySelectorAll('[data-reveal]');
if (revealable.length && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -12% 0px' });
    revealable.forEach((element) => observer.observe(element));
}

initGeoAnswers();

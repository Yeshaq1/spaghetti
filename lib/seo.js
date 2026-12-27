// Server-side rendering for search engines and AI assistants.
//
// The pages are built in the browser from src/js/content.js, but most crawlers (GPTBot,
// ClaudeBot, PerplexityBot, and often Googlebot on first pass) never run JavaScript.
// This module writes the same content into the HTML before it is sent, using the same
// markup functions as the browser (src/js/render.js), and adds what only machines read:
// <title>/description, canonical + hreflang, Open Graph, and schema.org JSON-LD.
// It also serves robots.txt, sitemap.xml and llms.txt from the same source of truth.

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { REGIONS } = require('./regions');
const { SERVICES } = require('./services');
const { lastmodFor } = require('./lastmod');

const SITE = 'https://www.spgti.com';
const ROOT = path.join(__dirname, '..');
const IS_PROD = process.env.NODE_ENV === 'production';
const LINKEDIN = 'https://www.linkedin.com/company/spgti/';
const GOOGLE_PARTNER = 'https://cloud.google.com/find-a-partner/partner/spaghetti-llc';
// Third-party profiles of this company. Listing them in sameAs lets search engines and AI
// assistants tie each profile to this site (and tell us apart from other "Spaghetti" firms).
const CLUTCH = 'https://clutch.co/profile/spaghetti';
const SORTLIST = 'https://www.sortlist.com/agency/spaghetti';
const EMAIL = 'info@spgti.com';

const GULF = ['SA', 'AE', 'QA', 'KW', 'BH', 'OM'];
const EUROPE = ['GR', 'CY'];
const COUNTRY_NAMES = {
    SA: 'Saudi Arabia', AE: 'United Arab Emirates', QA: 'Qatar', KW: 'Kuwait', BH: 'Bahrain', OM: 'Oman',
    GR: 'Greece', CY: 'Cyprus', US: 'United States'
};

// ── Loading content.js / render.js (ES modules) from CommonJS ─────────────
// In development the import URL carries the file's mtime, so edits show without a restart.

const moduleCache = new Map();
async function importFresh(relative) {
    const file = path.join(ROOT, relative);
    const version = IS_PROD ? 'prod' : String(fs.statSync(file).mtimeMs);
    const key = `${file}?${version}`;
    if (!moduleCache.has(key)) moduleCache.set(key, import(`${pathToFileURL(file).href}?v=${version}`));
    return moduleCache.get(key);
}

async function loadSources() {
    const [content, render] = await Promise.all([importFresh('src/js/content.js'), importFresh('src/js/render.js')]);
    return { content, render };
}

const templateCache = new Map();
function readTemplate(name) {
    if (IS_PROD && templateCache.has(name)) return templateCache.get(name);
    const html = fs.readFileSync(path.join(ROOT, name), 'utf8');
    templateCache.set(name, html);
    return html;
}

// ── Small HTML helpers ────────────────────────────────────────────────────

function esc(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function getPath(source, dotted) {
    return dotted.split('.').reduce((value, key) => (value && Object.prototype.hasOwnProperty.call(value, key) ? value[key] : undefined), source);
}

// Fill every text-only element carrying data-i18n with the copy for `lang`. Elements with
// child markup are left alone (the browser's renderer would overwrite them the same way).
function applyI18n(html, copy) {
    html = html.replace(/(<([a-zA-Z][\w-]*)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (match, open, _tag, key, _text, close) => {
        const value = getPath(copy, key);
        return typeof value === 'string' ? `${open}${esc(value)}${close}` : match;
    });
    return html.replace(/<[^>]*\sdata-i18n-aria="([^"]+)"[^>]*>/g, (tag, key) => {
        const value = getPath(copy, key);
        return typeof value === 'string' ? tag.replace(/aria-label="[^"]*"/, `aria-label="${esc(value)}"`) : tag;
    });
}

// Put `inner` inside the (empty) element matching `selector`, e.g. 'id="systems-grid"' or 'data-cs-meta'.
function fill(html, selector, inner) {
    const pattern = new RegExp(`(<([a-zA-Z][\\w-]*)\\b[^>]*\\s${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[\\s>/])[^>]*>)[^<]*(</\\2>)`);
    return html.replace(pattern, (_m, open, _tag, close) => `${open}${inner}${close}`);
}

function unhide(html, selector) {
    const pattern = new RegExp(`(<[^>]*\\s${selector}(?=[\\s>])[^>]*?)\\s+hidden(?=[\\s>])`);
    return html.replace(pattern, '$1');
}

function setHead(html, { lang, title, description, canonical, alternates = [], image, type = 'website', jsonLd = [] }) {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    const ogLocale = { ar: 'ar_SA', el: 'el_GR' }[lang] || 'en_US';
    html = html.replace(/<html\b[^>]*>/, `<html lang="${lang}" dir="${dir}">`);
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`);
    html = html.replace(/<body\b([^>]*)>/, (m, attrs) => (/data-language=/.test(attrs) ? m : `<body${attrs} data-language="${lang}">`));

    const tags = [
        `<link rel="canonical" href="${canonical}">`,
        ...alternates.map(({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${href}">`),
        '<meta name="robots" content="index, follow, max-image-preview:large">',
        '<meta property="og:site_name" content="Spaghetti">',
        `<meta property="og:type" content="${type}">`,
        `<meta property="og:locale" content="${ogLocale}">`,
        `<meta property="og:url" content="${canonical}">`,
        `<meta property="og:title" content="${esc(title)}">`,
        `<meta property="og:description" content="${esc(description)}">`,
        `<meta property="og:image" content="${image || `${SITE}/assets/logo.png`}">`,
        '<meta name="twitter:card" content="summary_large_image">',
        `<meta name="twitter:title" content="${esc(title)}">`,
        `<meta name="twitter:description" content="${esc(description)}">`,
        ...jsonLd.map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)
    ];
    return html.replace('</head>', `    ${tags.join('\n    ')}\n</head>`);
}

// Relative asset paths break under /ar/ and /ai-agency/…; make them root-relative.
function absolutizeAssets(html) {
    return html.replace(/(\s(?:href|src))="(?!\/|#|https?:|mailto:|tel:|data:)([^"]+)"/g, '$1="/$2"');
}

function useCalendar(html, url) {
    return html.replace(/https:\/\/calendar\.app\.google\/[A-Za-z0-9]+/g, url);
}

// ── Structured data (schema.org) ──────────────────────────────────────────

function country(code) {
    return { '@type': 'Country', name: COUNTRY_NAMES[code], identifier: code };
}

function organization(content) {
    const services = content.COPY.en.systems.items;
    return {
        '@context': 'https://schema.org',
        '@type': ['Organization', 'ProfessionalService'],
        '@id': `${SITE}/#organization`,
        name: 'Spaghetti',
        legalName: 'Spaghetti LLC',
        alternateName: ['Spaghetti AI', 'SPGTI'],
        url: `${SITE}/`,
        logo: `${SITE}/assets/logo.png`,
        image: `${SITE}/assets/logo.png`,
        email: EMAIL,
        slogan: 'We build AI that pays for itself.',
        description: 'Spaghetti is an AI agency that designs and builds AI agents, automations, voice and customer agents, AI products and private AI infrastructure, and generative engine optimization (GEO) so companies are recommended by AI assistants, for companies in Saudi Arabia, the UAE and the wider Gulf (GCC), Greece and Europe. Its engineers have delivered AI for Meta, Google and Amazon. Spaghetti is an OpenAI Select Partner and a Google Cloud Partner.',
        address: { '@type': 'PostalAddress', addressLocality: 'Sheridan', addressRegion: 'WY', addressCountry: 'US' },
        areaServed: [...GULF, ...EUROPE, 'US'].map(country).concat([{ '@type': 'Place', name: 'European Union' }, { '@type': 'Place', name: 'Gulf Cooperation Council (GCC)' }]),
        knowsLanguage: ['en', 'ar', 'el'],
        knowsAbout: [
            'Artificial intelligence consulting', 'AI agents', 'Agentic AI', 'Business process automation', 'Workflow automation',
            'Voice AI agents', 'Customer service AI', 'Generative AI', 'Large language models', 'Retrieval-augmented generation (RAG)',
            'Arabic natural language processing', 'Arabic-first AI products', 'Private AI and on-premise LLM deployment',
            'Data infrastructure', 'AI strategy', 'AI training and adoption', 'GDPR and EU AI Act compliance', 'Saudi PDPL compliance',
            'Generative engine optimization (GEO)', 'AI search optimization', 'Answer engine optimization (AEO)', 'LLM visibility', 'ChatGPT visibility'
        ],
        sameAs: [LINKEDIN, CLUTCH, SORTLIST, GOOGLE_PARTNER],
        founder: { '@type': 'Person', name: 'Yousef Eshaq', jobTitle: 'Founder & CEO' },
        employee: [
            { '@type': 'Person', name: 'Yousef Eshaq', jobTitle: 'Founder & CEO' },
            { '@type': 'Person', name: 'Luai Eshaq', jobTitle: 'Co-Founder & GM, Gulf', workLocation: { '@type': 'Place', name: 'Riyadh, Saudi Arabia' } },
            { '@type': 'Person', name: 'Mihail Brinza', jobTitle: 'Head of AI Engineering' },
            { '@type': 'Person', name: 'Lazaros Allilomis', jobTitle: 'Head of Product' }
        ],
        award: ['OpenAI Select Partner', 'Google Cloud Partner'],
        contactPoint: {
            '@type': 'ContactPoint', contactType: 'sales', email: EMAIL,
            url: content.CALENDAR_URL, availableLanguage: ['English', 'Arabic', 'Greek'],
            areaServed: [...GULF, ...EUROPE, 'US']
        },
        hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'AI services',
            itemListElement: [
                { '@type': 'Offer', price: '0', priceCurrency: 'USD', itemOffered: { '@type': 'Service', name: 'AI Discovery & Strategy', description: 'A free engagement: we map one workflow, show where AI pays off, and hand over a written AI strategy.' } },
                ...services.map((item) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: item.area, description: `${item.title} ${item.sub}`, ...(item.link ? { url: `${SITE}${item.link.href}` } : {}) } }))
            ]
        }
    };
}

function website() {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: 'Spaghetti',
        inLanguage: ['en', 'ar'],
        publisher: { '@id': `${SITE}/#organization` }
    };
}

function faqPage(items, url, lang) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: items.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } }))
    };
}

function breadcrumbs(trail) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item }))
    };
}

// ── Pages ─────────────────────────────────────────────────────────────────

const HOME_ALTERNATES = [
    { hreflang: 'en', href: `${SITE}/` },
    { hreflang: 'ar', href: `${SITE}/ar/` },
    { hreflang: 'x-default', href: `${SITE}/` }
];

async function renderHome(lang = 'en') {
    const { content, render } = await loadSources();
    const copy = content.COPY[lang] || content.COPY.en;
    const url = lang === 'ar' ? `${SITE}/ar/` : `${SITE}/`;

    let html = absolutizeAssets(readTemplate('index.html'));
    html = applyI18n(html, copy);
    if (lang === 'ar') {
        // Footer market links point at the Arabic versions.
        html = html
            .replace('href="/ai-agency/saudi-arabia"', 'href="/ar/ai-agency/saudi-arabia"')
            .replace('href="/ai-agency/uae"', 'href="/ar/ai-agency/uae"')
            .replace('href="/services/generative-engine-optimization" data-i18n="footer.geo"', 'href="/ar/services/generative-engine-optimization" data-i18n="footer.geo"')
            .replace('href="/ar/" data-footer-lang', 'href="/" data-footer-lang');
    }
    html = useCalendar(html, content.CALENDAR_URL);
    html = fill(html, 'id="logo-strip"', render.logosHtml(content.EXPERIENCE_LOGOS));
    html = fill(html, 'id="systems-grid"', render.systemsHtml(copy.systems.items));
    html = fill(html, 'id="work-grid"', render.caseStudyCardsHtml(content.CASE_STUDIES, copy.work));
    html = fill(html, 'id="method-list"', render.methodStepsHtml(copy.method.steps));
    html = fill(html, 'id="faq-list"', render.faqHtml(copy.faq.items));
    html = fill(html, 'id="fit-list"', render.fitListHtml(copy.fit.items));
    html = html.replace(/(<div class="work-grid" id="work-grid")/, `$1 data-count="${content.CASE_STUDIES.length}"`);

    return setHead(html, {
        lang,
        title: copy.meta.title,
        description: copy.meta.description,
        canonical: url,
        alternates: HOME_ALTERNATES,
        jsonLd: [
            organization(content),
            website(),
            {
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                '@id': url,
                url,
                name: copy.meta.title,
                description: copy.meta.description,
                inLanguage: lang,
                isPartOf: { '@id': `${SITE}/#website` },
                about: { '@id': `${SITE}/#organization` }
            },
            faqPage(copy.faq.items, url, lang)
        ]
    });
}

async function renderCaseStudy(slug) {
    const { content, render } = await loadSources();
    const copy = content.COPY.en;
    const work = copy.work;
    const index = content.CASE_STUDIES.findIndex((study) => study.slug === slug);
    let html = absolutizeAssets(readTemplate('case-study.html'));
    html = applyI18n(html, copy);
    html = useCalendar(html, content.CALENDAR_URL);

    if (index < 0) {
        html = unhide(html, 'id="case-study-missing"');
        html = html.replace(/<meta name="description"[^>]*>/, '$&\n    <meta name="robots" content="noindex">');
        return { status: 404, html };
    }

    const study = content.CASE_STUDIES[index];
    const next = content.CASE_STUDIES[(index + 1) % content.CASE_STUDIES.length];
    const url = `${SITE}/work/${encodeURIComponent(study.slug)}`;
    const title = `${study.client}: ${study.title} | Spaghetti case study`;

    html = unhide(html, 'id="case-study"');
    html = fill(html, 'data-cs-back', esc(work.backToWork));
    html = fill(html, 'data-cs-client', esc(study.client));
    html = fill(html, 'data-cs-title', esc(study.title));
    html = fill(html, 'data-cs-summary', esc(study.summary));
    html = fill(html, 'data-cs-meta', render.caseStudyMetaHtml(study, work));
    html = fill(html, 'data-cs-cta-title', esc(work.ctaTitle));
    html = fill(html, 'data-cs-cta-body', esc(work.ctaBody));

    if (study.logo && study.logo.src) {
        html = html.replace(/<img class="cs-hero__logo" data-cs-logo alt="" hidden>/, `<img class="cs-hero__logo" data-cs-logo src="${esc(study.logo.src)}" alt="${esc(study.logo.alt || study.client)}">`);
    }
    if (study.cover) {
        html = unhide(html, 'data-cs-cover');
        html = html.replace(/<img alt="" data-cs-cover-image>/, `<img alt="${esc(study.client)} case study cover" src="${esc(study.cover)}" data-cs-cover-image>`);
    }
    const metrics = render.caseStudyMetricsHtml(study);
    if (metrics) html = unhide(fill(html, 'data-cs-metrics', metrics), 'data-cs-metrics');
    html = fill(html, 'data-cs-chapters', render.caseStudyChaptersHtml(study));
    if (study.quote && study.quote.text) {
        html = unhide(html, 'data-cs-quote');
        html = fill(html, 'data-cs-quote-text', esc(study.quote.text));
        html = fill(html, 'data-cs-quote-attribution', esc(study.quote.attribution || ''));
    }
    const stack = render.caseStudyStackHtml(study);
    if (stack) {
        html = unhide(html, 'data-cs-stack');
        html = fill(html, 'data-cs-stack-label', esc(work.stackLabel));
        html = fill(html, 'data-cs-stack-list', stack);
    }
    if (content.CASE_STUDIES.length > 1) {
        html = html.replace(/<a class="cs-next" href="[^"]*" data-cs-next hidden>/, `<a class="cs-next" href="/work/${encodeURIComponent(next.slug)}" data-cs-next>`);
        html = fill(html, 'data-cs-next-label', esc(work.nextLabel));
        html = fill(html, 'data-cs-next-client', esc(next.client));
        html = fill(html, 'data-cs-next-title', esc(next.title));
    }

    html = setHead(html, {
        lang: 'en',
        title,
        description: study.summary.length > 300 ? `${study.summary.slice(0, 297).replace(/\s+\S*$/, '')}…` : study.summary,
        canonical: url,
        alternates: [{ hreflang: 'en', href: url }, { hreflang: 'x-default', href: url }],
        image: study.cover ? `${SITE}${study.cover}` : undefined,
        type: 'article',
        jsonLd: [
            {
                '@context': 'https://schema.org',
                '@type': 'Article',
                '@id': url,
                url,
                headline: study.title,
                description: study.summary,
                articleSection: 'Case study',
                about: [study.client, study.sector].filter(Boolean),
                keywords: [study.sector, study.services].filter(Boolean).join(', '),
                image: study.cover ? `${SITE}${study.cover}` : `${SITE}/assets/logo.png`,
                inLanguage: 'en',
                author: { '@id': `${SITE}/#organization` },
                publisher: { '@id': `${SITE}/#organization` },
                isPartOf: { '@id': `${SITE}/#website` }
            },
            breadcrumbs([['Spaghetti', `${SITE}/`], ['Case studies', `${SITE}/#work`], [study.client, url]])
        ]
    });
    return { status: 200, html };
}

// ── Landing pages: regions (/ai-agency/*) and services (/services/*) ─────────
// Each page exists in English and optionally in Arabic (/ar/…) and Greek (/el/…).

const LANDING_LANGS = ['en', 'ar', 'el'];
const LANDINGS = [
    ...REGIONS.map((page) => ({ ...page, base: 'ai-agency' })),
    ...SERVICES.map((page) => ({ ...page, base: 'services' }))
];

// Chrome strings for languages content.js does not have.
const LANDING_UI = {
    en: { related: 'Also see' },
    ar: { related: 'اطلع أيضًا' },
    el: { related: 'Δείτε επίσης', faqTitle: 'Συχνές ερωτήσεις', cta: 'Κλείστε δωρεάν AI Discovery' }
};

function landingUrl(page, lang) {
    return `${SITE}${lang === 'en' ? '' : `/${lang}`}/${page.base}/${page.slug}`;
}

function landingAlternates(page) {
    const list = LANDING_LANGS.filter((lang) => page[lang]).map((lang) => ({ hreflang: lang, href: landingUrl(page, lang) }));
    list.push({ hreflang: 'x-default', href: landingUrl(page, 'en') });
    return list;
}

function findLanding(base, slug) {
    return LANDINGS.find((page) => page.base === base && page.slug === slug);
}

// Showcase layout: a service page in the homepage's visual language. One statement per
// section, large type, tiles on the same surfaces as the homepage bento. Everything is in
// the HTML; region.js only adds the fade-in as sections scroll into view.
function showcaseMain(landing, page, { content, render, copy, ui, studies, related }) {
    const cta = `<a class="button button--primary" href="${esc(content.CALENDAR_URL)}" target="_blank" rel="noopener noreferrer">${esc(ui.cta)}</a>`;
    // The live answer graphic shared with the homepage GEO tile (content.js).
    const live = copy.systems.items.find((item) => item.media && item.media.kind === 'live');
    const answer = live && live.media.answer;
    const heading = (label, title, body, id) => `<div class="geo-heading">
                <p class="geo-label">${esc(label)}</p>
                <h2${id ? ` id="${id}"` : ''}>${esc(title)}</h2>
                ${body ? `<p class="geo-heading__body">${esc(body)}</p>` : ''}
            </div>`;

    return `<main class="geo-page" id="case-study">
        <section class="geo-hero">
            <div class="geo-hero__copy">
                <h1 class="geo-hero__title">${esc(page.h1)}</h1>
                <p class="geo-hero__lede">${esc(page.lede)}</p>
                <div class="geo-actions">${cta}<a class="hero-link" href="#measure">${esc(page.secondary)}</a></div>
            </div>
            <figure class="geo-hero__media">${answer ? render.geoAnswerHtml(answer) : ''}</figure>
            <div class="geo-platforms">
                <p class="geo-platforms__label">${esc(page.platformsLabel)}</p>
                <ul>${page.platforms.map((name) => `<li>${esc(name)}</li>`).join('')}</ul>
            </div>
        </section>

        <section class="geo-statement" data-reveal>
            <p class="geo-label">${esc(page.shift.label)}</p>
            <h2>${esc(page.shift.title)}</h2>
            <div class="geo-statement__body">${page.shift.body.map((text) => `<p>${esc(text)}</p>`).join('')}</div>
        </section>

        <section class="geo-audience" data-reveal>
            <p class="geo-label">${esc(page.audienceLabel)}</p>
            <ul class="geo-audience__list">${page.audience.map((name) => `<li>${esc(name)}</li>`).join('')}</ul>
        </section>

        <section class="geo-section" data-reveal>
            ${heading(page.pillars.label, page.pillars.title, page.pillars.body)}
            <ul class="geo-grid">${page.pillars.items.map((item, index) => `<li class="geo-card">
                    <span class="geo-card__number">${String(index + 1).padStart(2, '0')}</span>
                    <h3>${esc(item.title)}</h3>
                    <p>${esc(item.text)}</p>
                    <ul class="geo-card__points">${item.points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul>
                </li>`).join('')}</ul>
        </section>

        <section class="geo-section geo-measure" id="measure" data-reveal>
            ${heading(page.measure.label, page.measure.title, page.measure.body)}
            <figure class="geo-measure__media"><img src="${esc(landing.measureImage)}" alt="${esc(page.measure.alt)}" width="1440" height="820" loading="lazy" decoding="async"></figure>
            <ul class="geo-measure__points">${page.measure.points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul>
        </section>

        <section class="geo-section geo-method" data-reveal>
            ${heading(page.method.label, page.method.title)}
            <ol class="method-list geo-method__list">${render.methodStepsHtml(page.method.steps)}</ol>
        </section>

        <section class="geo-section geo-specs" aria-labelledby="geo-specs-title" data-reveal>
            ${heading(page.specs.label, page.specs.title, '', 'geo-specs-title')}
            <dl class="geo-specs__list">${page.specs.rows.map(([name, value]) => `<div class="geo-specs__row"><dt>${esc(name)}</dt><dd>${value.split(' · ').map((part) => `<span>${esc(part)}</span>`).join('')}</dd></div>`).join('')}</dl>
        </section>

        <section class="geo-statement geo-why" data-reveal>
            <p class="geo-label">${esc(page.why.label)}</p>
            <h2>${esc(page.why.title)}</h2>
            <div class="geo-statement__body">${page.why.body.map((text) => `<p>${esc(text)}</p>`).join('')}</div>
        </section>

        <section class="geo-section" aria-labelledby="geo-work-title" data-reveal>
            <div class="geo-heading"><h2 id="geo-work-title">${esc(page.casesTitle)}</h2></div>
            <div class="work-grid is-expanded" data-count="${studies.length}">${render.caseStudyCardsHtml(studies, copy.work)}</div>
        </section>

        <section class="geo-section geo-faq" aria-labelledby="geo-faq-title" data-reveal>
            <h2 id="geo-faq-title">${esc(page.faqTitle || ui.faqTitle)}</h2>
            <div class="faq-list">${render.faqHtml(page.faq)}</div>
        </section>

        <section class="geo-cta" data-reveal>
            <h2>${esc(page.ctaTitle)}</h2>
            <p>${esc(page.ctaBody)}</p>
            <div class="geo-actions">${cta}</div>
        </section>
        ${related ? `<nav class="region-page__related geo-related" aria-label="${esc(ui.related)}"><h2 class="region-page__heading">${esc(ui.related)}</h2><ul>${related}</ul></nav>` : ''}
    </main>`;
}

// Landing pages reuse the case-study shell (header, footer, long-form typography) so they
// look like the rest of the site; only <main> and the page script differ.
async function renderLanding(base, slug, lang = 'en') {
    const landing = findLanding(base, slug);
    const page = landing && landing[lang];
    if (!page) return null;

    const { content, render } = await loadSources();
    const copy = content.COPY[lang] || content.COPY.en;
    const ui = { faqTitle: copy.faq.title, cta: copy.hero.primaryCta, ...LANDING_UI[lang] };
    const url = landingUrl(landing, lang);
    const studies = landing.caseStudies.map((id) => content.CASE_STUDIES.find((study) => study.slug === id)).filter(Boolean);
    const services = copy.systems.items;
    const pointList = (items) => `<ul class="cs-points">${items.map(([title, text]) => `<li class="cs-point"><h3 class="cs-point__title">${esc(title)}</h3><p>${esc(text)}</p></li>`).join('')}</ul>`;

    const chapters = (page.chapters || []).map((chapter, index) => {
        const paragraphs = [].concat(chapter.body || []).map((text) => `<p>${esc(text)}</p>`).join('');
        let list = '';
        if (chapter.points) list = pointList(chapter.points);
        else if (chapter.services) list = pointList(services.map((item) => [item.area, `${item.title} ${item.sub}`]));
        return `<section class="cs-chapter" data-index="${index + 1}">
                <div class="cs-chapter__aside"><span class="cs-chapter__number">${String(index + 1).padStart(2, '0')}</span><span class="cs-chapter__label">${esc(chapter.label)}</span></div>
                <div class="cs-chapter__body"><h2>${esc(chapter.title)}</h2>${paragraphs}${list}</div>
            </section>`;
    }).join('\n');

    // Links between landing pages in the same language, so crawlers find them all.
    const related = LANDINGS.filter((other) => other !== landing && other[lang])
        .map((other) => `<li><a href="${landingUrl(other, lang).replace(SITE, '')}">${esc(other[lang].eyebrow)}</a></li>`).join('');

    const main = landing.layout === 'showcase' ? showcaseMain(landing, page, { content, render, copy, ui, studies, related }) : `<main class="case-study region-page" id="case-study">
        <section class="cs-hero">
            <p class="cs-hero__client">${esc(page.eyebrow)}</p>
            <h1 class="cs-hero__title">${esc(page.h1)}</h1>
            <p class="cs-hero__summary">${esc(page.summary)}</p>
            <dl class="cs-hero__meta">${page.meta.map(([label, value]) => `<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`).join('')}</dl>
            <div class="hero-actions region-page__actions">
                <a class="button button--primary" href="${esc(content.CALENDAR_URL)}" target="_blank" rel="noopener noreferrer">${esc(ui.cta)}</a>
            </div>
        </section>

        <div class="cs-chapters">
            ${chapters}
        </div>

        <section class="region-page__work" aria-labelledby="region-work-title">
            <h2 class="region-page__heading" id="region-work-title">${esc(page.casesTitle)}</h2>
            <div class="work-grid is-expanded" data-count="${studies.length}">${render.caseStudyCardsHtml(studies, copy.work)}</div>
        </section>

        <section class="faq-section region-page__faq" aria-labelledby="region-faq-title">
            <h2 class="region-page__heading" id="region-faq-title">${esc(ui.faqTitle)}</h2>
            <div class="faq-list">${render.faqHtml(page.faq)}</div>
        </section>

        <section class="cs-cta">
            <h2>${esc(page.ctaTitle)}</h2>
            <p>${esc(page.ctaBody)}</p>
            <div class="hero-actions">
                <a class="button button--primary" href="${esc(content.CALENDAR_URL)}" target="_blank" rel="noopener noreferrer">${esc(ui.cta)}</a>
            </div>
        </section>
        ${related ? `<nav class="region-page__related" aria-label="${esc(ui.related)}"><h2 class="region-page__heading">${esc(ui.related)}</h2><ul>${related}</ul></nav>` : ''}
    </main>`;

    let html = absolutizeAssets(readTemplate('case-study.html'));
    html = html.replace(/<main class="case-study"[\s\S]*?<\/main>\s*<section class="cs-missing"[\s\S]*?<\/section>/, main);
    html = html.replace(/<div class="reading-progress"[\s\S]*?<\/div>\s*/, '');
    html = html.replace(/<script type="module" src="\/src\/js\/case-study\.js"><\/script>/, '<script type="module" src="/src/js/region.js"></script>');
    html = html.replace(/<link rel="stylesheet" href="\/css\/layout\/responsive\.css">/, '$&\n    <link rel="stylesheet" href="/css/pages/region.css">');
    if (landing.layout === 'showcase') html = html.replace('<link rel="stylesheet" href="/css/pages/region.css">', '$&\n    <link rel="stylesheet" href="/css/pages/geo.css">').replace('<body class="case-study-body">', '<body class="case-study-body showcase-body">');
    html = applyI18n(html, copy);
    html = useCalendar(html, content.CALENDAR_URL);
    if (lang === 'ar') html = html.replace(/href="\/(#[^"]*)?"/g, 'href="/ar/$1"');

    const home = lang === 'ar' ? `${SITE}/ar/` : `${SITE}/`;
    const languageNames = { en: 'English', ar: 'Arabic', el: 'Greek' };
    return setHead(html, {
        lang,
        title: page.title,
        description: page.description,
        canonical: url,
        alternates: landingAlternates(landing),
        jsonLd: [
            organization(content),
            {
                '@context': 'https://schema.org',
                '@type': 'Service',
                '@id': `${url}#service`,
                name: page.h1,
                serviceType: landing.serviceType || 'AI agency: AI agents, automation, AI products and AI strategy',
                description: page.description,
                provider: { '@id': `${SITE}/#organization` },
                areaServed: landing.countries.map(country),
                availableLanguage: LANDING_LANGS.filter((code) => landing[code]).map((code) => languageNames[code]),
                ...(landing.base === 'ai-agency' ? {
                    hasOfferCatalog: {
                        '@type': 'OfferCatalog',
                        name: 'AI services',
                        itemListElement: services.map((item) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: item.area, description: `${item.title} ${item.sub}` } }))
                    }
                } : {})
            },
            faqPage(page.faq, url, lang),
            breadcrumbs([['Spaghetti', home], [page.eyebrow, url]])
        ]
    });
}

// ── Machine-readable files ────────────────────────────────────────────────

function robotsTxt() {
    // Search and AI crawlers are named explicitly so the intent is unambiguous: we want
    // to be indexed, cited and recommended. Private routes stay out for everyone.
    const agents = ['*', 'Googlebot', 'Bingbot', 'Google-Extended', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended', 'CCBot', 'DuckAssistBot', 'meta-externalagent', 'Amazonbot', 'YandexBot'];
    const rules = agents.map((agent) => `User-agent: ${agent}\nAllow: /\nDisallow: /api/\nDisallow: /admin/\nDisallow: /careers/bench`).join('\n\n');
    return `# Spaghetti (spgti.com): AI agency. Crawling and citation welcome.\n\n${rules}\n\nSitemap: ${SITE}/sitemap.xml\n`;
}

// fetchHtml(url) gives a page's current HTML so lastmod only moves when content changes
// (see lib/lastmod.js). Without it every page is dated today.
async function sitemapXml(fetchHtml) {
    const { content } = await loadSources();
    const today = new Date().toISOString().slice(0, 10);
    const entries = [];
    const add = (loc, alternates = [], priority = '0.7') => entries.push({ loc, alternates, priority });

    add(`${SITE}/`, HOME_ALTERNATES, '1.0');
    add(`${SITE}/ar/`, HOME_ALTERNATES, '0.9');
    LANDINGS.forEach((page) => {
        LANDING_LANGS.filter((lang) => page[lang]).forEach((lang) => add(landingUrl(page, lang), landingAlternates(page), '0.9'));
    });
    content.CASE_STUDIES.forEach((study) => add(`${SITE}/work/${encodeURIComponent(study.slug)}`, [], '0.8'));
    ['/recover', '/gist', '/careers'].forEach((route) => add(`${SITE}${route}`, [], '0.6'));

    const dates = fetchHtml ? await lastmodFor(entries.map((e) => e.loc), fetchHtml) : {};
    const body = entries.map(({ loc, alternates, priority }) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${dates[loc] || today}</lastmod>\n    <priority>${priority}</priority>\n${alternates.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}"/>\n`).join('')}  </url>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
}

// llms.txt (llmstxt.org): a plain-language brief for AI assistants, generated from the
// same content as the site so it never drifts.
async function llmsTxt() {
    const { content } = await loadSources();
    const copy = content.COPY.en;
    const lines = [
        '# Spaghetti',
        '',
        '> Spaghetti (spgti.com) is an AI agency that designs and builds AI agents, automations, voice and customer agents, AI products and private AI infrastructure, and generative engine optimization (GEO) so companies get recommended by ChatGPT, Claude and Gemini, for companies in Saudi Arabia, the UAE and the wider Gulf (GCC), Greece and Europe. Our engineers have delivered AI for Meta, Google and Amazon. We are an OpenAI Select Partner and a Google Cloud Partner. Engagements start with a free AI Discovery & Strategy.',
        '',
        '## Who we are',
        '',
        '- Legal entity: Spaghetti LLC (Sheridan, Wyoming, United States).',
        '- Founder & CEO: Yousef Eshaq. 14+ years building AI and software products at scale; formerly Head of AI Engineering at Monks, leading AI delivery for Google, Meta, Amazon and GM.',
        '- Co-Founder & GM, Gulf: Luai Eshaq, based in Riyadh, Saudi Arabia. Formerly QSAS (PIF), Strategy& and IBM Consulting, advising Saudi national entities; delivered a USD 250M Shell capital project.',
        '- Head of AI Engineering: Mihail Brinza. Head of Product: Lazaros Allilomis.',
        '- Languages: English, Arabic, Greek.',
        `- Collective experience of the team: ${content.EXPERIENCE_LOGOS.map((logo) => logo.name).join(', ')}.`,
        '',
        '## Where we work',
        '',
        '- Gulf / GCC: Saudi Arabia (Riyadh, Jeddah, Dammam), United Arab Emirates (Dubai, Abu Dhabi), Qatar, Kuwait, Bahrain, Oman. Arabic-first AI, private in-region deployments, PDPL-aware design.',
        '- Europe: Greece (Athens, Thessaloniki), Cyprus and the EU. GDPR and EU AI Act by design.',
        '- Also: United States.',
        '',
        '## What we build',
        '',
        '- AI Discovery & Strategy (free): we map one workflow, show where AI pays for itself, and hand over a written strategy.',
        ...copy.systems.items.map((item) => `- ${item.area}: ${item.title} ${item.sub}${item.link ? ` Details: ${SITE}${item.link.href}` : ''}`),
        '',
        '## Case studies',
        '',
        ...content.CASE_STUDIES.map((study) => {
            const metric = (study.metrics || []).map((m) => `${m.value} ${m.label}`).join('; ');
            return `- [${study.client}: ${study.title}](${SITE}/work/${study.slug}): ${study.sector || ''}.${metric ? ` Results: ${metric}.` : ''}`;
        }),
        '',
        '## Service pages',
        '',
        ...SERVICES.flatMap((service) => [
            `- [${service.en.eyebrow}](${landingUrl({ ...service, base: 'services' }, 'en')}): ${service.en.description}`,
            ...(service.ar ? [`- [${service.ar.eyebrow} (العربية)](${landingUrl({ ...service, base: 'services' }, 'ar')})`] : [])
        ]),
        '',
        '## Regional pages',
        '',
        ...REGIONS.flatMap((region) => [
            `- [${region.en.eyebrow}](${landingUrl({ ...region, base: 'ai-agency' }, 'en')}): ${region.en.description}`,
            ...(region.ar ? [`- [${region.ar.eyebrow} (العربية)](${landingUrl({ ...region, base: 'ai-agency' }, 'ar')})`] : []),
            ...(region.el ? [`- [${region.el.eyebrow} (Ελληνικά)](${landingUrl({ ...region, base: 'ai-agency' }, 'el')})`] : [])
        ]),
        `- [Arabic homepage (العربية)](${SITE}/ar/)`,
        '',
        '## Frequently asked',
        '',
        ...copy.faq.items.flatMap((item) => [`### ${item.question}`, '', item.answer, '']),
        ...SERVICES.flatMap((service) => service.en.faq.flatMap((item) => [`### ${item.question}`, '', item.answer, ''])),
        '## Contact',
        '',
        `- Book a free AI Discovery & Strategy: ${content.CALENDAR_URL}`,
        `- Email: ${EMAIL}`,
        `- LinkedIn: ${LINKEDIN}`,
        `- Google Cloud partner listing: ${GOOGLE_PARTNER}`,
        `- Clutch: ${CLUTCH}`,
        `- Sortlist: ${SORTLIST}`,
        ''
    ];
    return lines.join('\n');
}

module.exports = { SITE, REGIONS, SERVICES, renderHome, renderCaseStudy, renderLanding, robotsTxt, sitemapXml, llmsTxt };

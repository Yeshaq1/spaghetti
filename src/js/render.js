// Markup for the content-driven parts of the site, as HTML strings.
// Shared by the browser (main.js, case-study.js) and the server (lib/seo.js), which
// pre-renders the same markup into the page so search engines and AI crawlers, most of
// which never run JavaScript, read the full page. Keep this file free of DOM access.

export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

const e = escapeHtml;

// ── Homepage ──────────────────────────────────────────────────────────────

export function methodStepsHtml(steps = []) {
    return steps.map((step, index) => `<li class="${step.flag ? 'method-card method-card--flagged' : 'method-card'}">
                <span class="method-card__number">${String(index + 1).padStart(2, '0')}</span>
                ${step.flag ? `<span class="method-card__flag">${e(step.flag)}</span>` : ''}
                <h3>${e(step.title)}</h3>
                <p>${e(step.text)}</p>
            </li>`).join('');
}

function serviceMediaHtml(media) {
    if (!media) return '';
    return `<figure class="service-tile__media"><img src="${e(media.src)}" alt="${e(media.alt || '')}" loading="lazy" decoding="async"></figure>`;
}

// What We Build: six tiles, all visible. Each carries one idea: the service name, a
// short headline, one supporting line, and the deck visual filling the rest.
export function systemsHtml(items = []) {
    return items.map((item) => {
        const kind = (item.media && item.media.kind) || 'diagram';
        return `<article class="service-tile service-tile--${e(kind)}">
                <div class="service-tile__copy">
                    <p class="service-tile__area">${e(item.area)}</p>
                    <h3 class="service-tile__title">${e(item.title)}</h3>
                    <p class="service-tile__sub">${e(item.sub)}</p>
                </div>
                ${serviceMediaHtml(item.media)}
            </article>`;
    }).join('');
}

export function logosHtml(logos = []) {
    return logos.map((logo) => `<li class="experience-grid__item"><img src="${e(logo.src)}" alt="${e(logo.name)}" title="${e(logo.name)}" loading="lazy"></li>`).join('');
}

// Apple-style story tiles: a full-bleed picture, the client mark, one headline,
// one number. Everything else lives on the case study page.
export function caseStudyCardsHtml(studies = [], workCopy = {}) {
    return studies.map((study, index) => {
        const classes = `story${index === 0 ? ' story--featured' : ''}${study.cover ? '' : ` story--tone-${study.tone || 'steel'}`}`;
        const metrics = Array.isArray(study.metrics) ? study.metrics : [];
        const metric = metrics[study.spotlight || 0];
        const logo = study.logo && study.logo.src
            ? `<img class="story__logo" src="${e(study.logo.src)}" alt="${e(study.logo.alt || study.client)}" loading="lazy">`
            : `<span class="story__client">${e(study.client)}</span>`;

        return `<a class="${classes}" href="/work/${encodeURIComponent(study.slug)}">
                ${study.cover ? `<img class="story__image" src="${e(study.cover)}" alt="" loading="lazy" decoding="async">` : ''}
                <div class="story__content">
                    ${logo}
                    <h3 class="story__title">${e(study.cardTitle || study.title)}</h3>
                    <div class="story__foot">
                        ${metric ? `<p class="story__metric"><strong>${e(metric.value)}</strong><span>${e(metric.label)}</span></p>` : ''}
                        <span class="story__cta">${e(workCopy.cardCta)}</span>
                    </div>
                </div>
            </a>`;
    }).join('');
}

export function fitListHtml(items = []) {
    return items.map((text) => `<div class="fit-item">${e(text)}</div>`).join('');
}

export function faqHtml(items = []) {
    return items.map((item) => `<details><summary>${e(item.question)}</summary><p>${e(item.answer)}</p></details>`).join('');
}

// ── Case study page ───────────────────────────────────────────────────────

export function caseStudyMetaHtml(study, work) {
    return [
        [work.sectorLabel, study.sector],
        [work.yearLabel, study.year],
        [work.durationLabel, study.duration],
        [work.servicesLabel, study.services]
    ]
        .filter(([, value]) => Boolean(value))
        .map(([label, value]) => `<dt>${e(label)}</dt><dd>${e(value)}</dd>`)
        .join('');
}

export function caseStudyMetricsHtml(study) {
    const metrics = Array.isArray(study.metrics) ? study.metrics : [];
    return metrics.map((metric) => `<div class="cs-metric"><span class="cs-metric__value">${e(metric.value)}</span><span class="cs-metric__label">${e(metric.label)}</span></div>`).join('');
}

function paragraphsHtml(value) {
    const paragraphs = Array.isArray(value) ? value : [value].filter(Boolean);
    return paragraphs.map((text) => `<p>${e(text)}</p>`).join('');
}

function pointsHtml(value) {
    const points = Array.isArray(value) ? value : [];
    if (!points.length) return '';
    return `<ul class="cs-points">${points.map((point) => `<li class="cs-point">${point.title ? `<h3 class="cs-point__title">${e(point.title)}</h3>` : ''}${paragraphsHtml(point.text)}</li>`).join('')}</ul>`;
}

export function caseStudyChaptersHtml(study) {
    const chapters = Array.isArray(study.chapters) ? study.chapters : [];
    return chapters.map((chapter, index) => {
        const image = chapter.image && chapter.image.src
            ? `<figure class="cs-figure"><img src="${e(chapter.image.src)}" alt="${e(chapter.image.alt || '')}" loading="lazy">${chapter.image.caption ? `<figcaption>${e(chapter.image.caption)}</figcaption>` : ''}</figure>`
            : '';
        return `<section class="cs-chapter reveal" data-index="${index + 1}">
                <div class="cs-chapter__aside"><span class="cs-chapter__number">${String(index + 1).padStart(2, '0')}</span><span class="cs-chapter__label">${e(chapter.label || '')}</span></div>
                <div class="cs-chapter__body">${chapter.title ? `<h2>${e(chapter.title)}</h2>` : ''}${paragraphsHtml(chapter.body)}${pointsHtml(chapter.points)}${paragraphsHtml(chapter.outro)}${image}</div>
            </section>`;
    }).join('');
}

export function caseStudyStackHtml(study) {
    const stack = Array.isArray(study.stack) ? study.stack : [];
    return stack.map((entry) => `<li>${e(entry)}</li>`).join('');
}

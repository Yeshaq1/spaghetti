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
    if (media.kind === 'live' && media.answer) return `<figure class="service-tile__media">${geoAnswerHtml(media.answer)}</figure>`;
    return `<figure class="service-tile__media"><img src="${e(media.src)}" alt="${e(media.alt || '')}" loading="lazy" decoding="async"></figure>`;
}

// GEO: an AI assistant's answer, drawn in HTML. The business type in the question is
// retyped in a loop by geo-answer.js; the answer (your business, first) stays put.
// Rendered complete with the first type, so it reads correctly without JavaScript.
export function geoAnswerHtml(answer) {
    const types = answer.types || [];
    const skeleton = '<div class="geo-answer__item geo-answer__item--muted"><span class="geo-answer__n">{n}</span><div class="geo-answer__lines"><i></i><i></i></div></div>';
    return `<div class="geo-answer" role="img" aria-label="${e(answer.label)}" data-geo-answer data-types="${e(JSON.stringify(types))}">
        <div class="geo-answer__window" aria-hidden="true">
            <p class="geo-answer__ask">${e(answer.before)}<span class="geo-answer__type" data-geo-type>${e(types[0] || '')}</span><span class="geo-answer__caret"></span>${e(answer.after)}</p>
            <div class="geo-answer__reply">
                <span class="geo-answer__spark"><svg viewBox="0 0 24 24"><path d="M12 1.5c.6 5.4 2.9 8.6 10.5 10.5-7.6 1.9-9.9 5.1-10.5 10.5C11.4 17.1 9.1 13.9 1.5 12 9.1 10.1 11.4 6.9 12 1.5z"/></svg></span>
                <div class="geo-answer__body">
                    <p class="geo-answer__lead">${e(answer.lead)}</p>
                    <div class="geo-answer__item geo-answer__item--you">
                        <span class="geo-answer__n">1</span>
                        <div><p class="geo-answer__name">${e(answer.name)}</p><p class="geo-answer__desc">${e(answer.desc)}</p><span class="geo-answer__cite">${e(answer.site)}</span></div>
                    </div>
                    ${skeleton.replace('{n}', '2')}
                    ${skeleton.replace('{n}', '3')}
                </div>
            </div>
            <div class="geo-answer__sources">${(answer.sources || []).map((source, index) => `<span${index === 1 ? ' class="is-you"' : ''}>${e(source)}</span>`).join('')}</div>
        </div>
    </div>`;
}

// What We Build: six tiles, all visible. Each carries one idea: the service name, a
// short headline, one supporting line, and the deck visual filling the rest.
export function systemsHtml(items = []) {
    return items.map((item) => {
        const kind = (item.media && item.media.kind) || 'diagram';
        const wide = item.layout === 'wide' ? ' service-tile--wide' : '';
        const link = item.link ? `<a class="hero-link service-tile__link" href="${e(item.link.href)}">${e(item.link.label)}</a>` : '';
        return `<article class="service-tile service-tile--${e(kind)}${wide}">
                <div class="service-tile__copy">
                    <p class="service-tile__area">${e(item.area)}</p>
                    <h3 class="service-tile__title">${e(item.title)}</h3>
                    <p class="service-tile__sub">${e(item.sub)}</p>
                    ${link}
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

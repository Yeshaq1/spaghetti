#!/usr/bin/env node
// GEO access audit: can search engines and AI assistants reach, read and trust the site?
// Every check is pass / warn / fail against the live site, so a regression shows up as a
// red line rather than as a slow drop in visibility weeks later.
//
//   node tools/geo-audit/access.mjs                  # audits https://www.spgti.com
//   node tools/geo-audit/access.mjs http://localhost:3000
//
// Exit code is 1 when any check fails.
import { Resolver } from 'node:dns/promises';

const BASE = (process.argv[2] || 'https://www.spgti.com').replace(/\/$/, '');
const HOST = new URL(BASE).hostname;
const IS_LIVE = HOST === 'www.spgti.com';
const INDEXNOW_KEY = 'b8984a07a997c0fd6d13e679be5be398';

// Real user-agent strings. Search bots index; "-User" agents fetch live when a person asks.
const AGENTS = {
    'Googlebot': 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Bingbot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/131.0.0.0 Safari/537.36',
    'OAI-SearchBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
    'ChatGPT-User': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot',
    'GPTBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot',
    'ClaudeBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
    'Claude-SearchBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)',
    'Claude-User': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +https://www.anthropic.com)',
    'PerplexityBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
    'Applebot': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)',
};
// Pages that matter most for GEO; every agent must get the full page on each.
const KEY_PAGES = ['/', '/services/generative-engine-optimization', '/ar/services/generative-engine-optimization', '/ai-agency/saudi-arabia', '/el/ai-agency/greece'];

const results = [];
const record = (area, name, status, detail = '') => results.push({ area, name, status, detail });
const pass = (a, n, d) => record(a, n, 'PASS', d);
const warn = (a, n, d) => record(a, n, 'WARN', d);
const fail = (a, n, d) => record(a, n, 'FAIL', d);

async function get(url, { ua = AGENTS.Googlebot, redirect = 'follow', timeout = 15000 } = {}) {
    const started = Date.now();
    try {
        const res = await fetch(url, { redirect, headers: { 'User-Agent': ua, 'Accept-Language': 'en' }, signal: AbortSignal.timeout(timeout) });
        const body = redirect === 'manual' ? '' : await res.text();
        return { status: res.status, headers: res.headers, body, ms: Date.now() - started, url: res.url };
    } catch (error) {
        return { status: 0, error: error.cause?.code || error.name || String(error), ms: Date.now() - started, body: '' };
    }
}

const text = (html) => html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const words = (html) => text(html).split(' ').filter(Boolean).length;
const canonicalOf = (html) => (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
const h1Of = (html) => text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
const isNoindex = (html, headers) => /<meta name="robots" content="[^"]*noindex/i.test(html) || /noindex/i.test(headers?.get?.('x-robots-tag') || '');
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
    try { return JSON.parse(m[1]); } catch { return { __invalid: true }; }
});
const ldTypes = (blocks) => {
    const out = new Set();
    const walk = (node) => {
        if (Array.isArray(node)) return node.forEach(walk);
        if (node && typeof node === 'object') {
            [].concat(node['@type'] || []).forEach((t) => out.add(t));
            Object.values(node).forEach(walk);
        }
    };
    walk(blocks);
    return out;
};

// ---- 1. DNS: the failure Google's live test hit on Dec 25 ----------------------------
async function checkDns() {
    if (!IS_LIVE) return;
    const resolvers = { Google: '8.8.8.8', Cloudflare: '1.1.1.1', Quad9: '9.9.9.9' };
    // Ask the domain's own name servers directly too: they are the first link in the chain.
    const sys = new Resolver();
    for (const ns of await sys.resolveNs('spgti.com').catch(() => [])) {
        const [ip] = await sys.resolve4(ns).catch(() => []);
        if (ip) resolvers[`authoritative ${ns}`] = ip;
    }
    for (const [name, ip] of Object.entries(resolvers)) {
        const r = new Resolver({ timeout: 3000, tries: 1 });
        r.setServers([ip]);
        let ok = 0; let worst = 0; let lastErr = '';
        for (let i = 0; i < 5; i++) {
            const t = Date.now();
            try {
                // Authoritative servers answer the CNAME; recursive ones resolve it to an IP.
                if (name.startsWith('authoritative')) await r.resolveCname(HOST); else await r.resolve4(HOST);
                ok++;
            } catch (e) { lastErr = e.code; }
            worst = Math.max(worst, Date.now() - t);
        }
        const detail = `${ok}/5 answered, slowest ${worst} ms${lastErr ? `, error ${lastErr}` : ''}`;
        if (ok === 5 && worst < 1000) pass('DNS', `Resolves via ${name}`, detail);
        else if (ok >= 4) warn('DNS', `Resolves via ${name}`, detail);
        else fail('DNS', `Resolves via ${name}`, detail);
    }
}

// ---- 2. One canonical host --------------------------------------------------------
async function checkRedirects() {
    if (!IS_LIVE) return;
    for (const variant of ['http://spgti.com/', 'https://spgti.com/', 'http://www.spgti.com/', 'https://www.spgti.com/index.html']) {
        const r = await get(variant, { redirect: 'manual' });
        const raw = r.headers?.get('location') || '';
        let loc = raw; try { loc = new URL(raw, variant).href; } catch { /* keep raw */ }
        if (r.status === 301 && loc === 'https://www.spgti.com/') pass('Host', `${variant} → canonical`, '301');
        else if ([301, 302, 307, 308].includes(r.status) && loc.startsWith('https://www.spgti.com')) warn('Host', `${variant} → canonical`, `${r.status} to ${loc}; 301 is preferred`);
        else fail('Host', `${variant} → canonical`, `got ${r.status || r.error} ${loc}`);
    }
}

// ---- 3. robots.txt: every crawler that feeds an assistant is allowed ----------------
function robotsAllows(robots, agent, path) {
    const groups = []; let cur = null; let lastWasAgent = false;
    for (const raw of robots.split('\n')) {
        const line = raw.replace(/#.*/, '').trim();
        const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
        if (!m) continue;
        const [, key, value] = m; const k = key.toLowerCase();
        if (k === 'user-agent') {
            if (!lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
            cur.agents.push(value.toLowerCase()); lastWasAgent = true;
        } else {
            lastWasAgent = false;
            if (cur && (k === 'allow' || k === 'disallow')) cur.rules.push({ allow: k === 'allow', path: value });
        }
    }
    const a = agent.toLowerCase();
    const group = groups.find((g) => g.agents.some((x) => x !== '*' && a.includes(x))) || groups.find((g) => g.agents.includes('*'));
    if (!group) return true;
    let best = null;
    for (const r of group.rules) if (r.path && path.startsWith(r.path) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
    return best ? best.allow : true;
}
async function checkRobots() {
    const r = await get(`${BASE}/robots.txt`);
    if (r.status !== 200) return fail('robots.txt', 'Served', `status ${r.status || r.error}`);
    pass('robots.txt', 'Served', `${r.ms} ms`);
    if (/Sitemap:\s*https:\/\/www\.spgti\.com\/sitemap\.xml/i.test(r.body)) pass('robots.txt', 'Declares sitemap'); else fail('robots.txt', 'Declares sitemap');
    const blocked = [];
    for (const agent of [...Object.keys(AGENTS), 'Google-Extended', 'Perplexity-User', 'DuckAssistBot', 'Applebot-Extended']) {
        for (const p of KEY_PAGES) if (!robotsAllows(r.body, agent, p)) blocked.push(`${agent} ${p}`);
    }
    if (blocked.length) fail('robots.txt', 'AI and search crawlers allowed on key pages', blocked.join('; '));
    else pass('robots.txt', 'AI and search crawlers allowed on key pages', `${Object.keys(AGENTS).length + 4} agents × ${KEY_PAGES.length} pages`);
}

// ---- 4. Every agent gets the full, indexable page (catches bot blocking / JS-only) ---
async function checkAgents() {
    for (const page of KEY_PAGES) {
        const problems = []; let slowest = 0; let wc = 0; let h1 = '';
        for (const [name, ua] of Object.entries(AGENTS)) {
            const r = await get(BASE + page, { ua });
            slowest = Math.max(slowest, r.ms);
            if (r.status !== 200) { problems.push(`${name}: ${r.status || r.error}`); continue; }
            const w = words(r.body); const h = h1Of(r.body);
            if (!h) problems.push(`${name}: no <h1> in HTML`);
            if (w < 250) problems.push(`${name}: only ${w} words without JavaScript`);
            if (isNoindex(r.body, r.headers)) problems.push(`${name}: noindex`);
            if (/cf-challenge|captcha|access denied/i.test(r.body)) problems.push(`${name}: challenge page`);
            wc = w; h1 = h;
        }
        const label = `All ${Object.keys(AGENTS).length} agents get full page: ${page}`;
        if (problems.length) fail('Crawlers', label, problems.join('; '));
        else if (slowest > 3000) warn('Crawlers', label, `slow: ${slowest} ms; ${wc} words, h1 "${h1.slice(0, 50)}"`);
        else pass('Crawlers', label, `${wc} words, slowest ${slowest} ms, h1 "${h1.slice(0, 50)}"`);
    }
}

// ---- 5. Sitemap: every URL is live, self-canonical, indexable and linked internally ---
async function checkSitemap() {
    const r = await get(`${BASE}/sitemap.xml`);
    if (r.status !== 200) return fail('Sitemap', 'Served', `status ${r.status || r.error}`);
    const locs = [...r.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    pass('Sitemap', 'Served', `${locs.length} URLs`);
    const pages = {};
    for (const loc of locs) {
        const page = await get(IS_LIVE ? loc : loc.replace('https://www.spgti.com', BASE));
        pages[loc] = page;
        const issues = [];
        if (page.status !== 200) issues.push(`status ${page.status || page.error}`);
        else {
            const canon = canonicalOf(page.body);
            if (canon !== loc) issues.push(`canonical is ${canon || 'missing'}`);
            if (isNoindex(page.body, page.headers)) issues.push('noindex');
            if (!/<title>[^<]{10,}<\/title>/.test(page.body)) issues.push('no title');
            if (!/<meta name="description" content="[^"]{50,}"/.test(page.body)) issues.push('weak meta description');
        }
        if (issues.length) fail('Sitemap', `URL healthy: ${loc.replace('https://www.spgti.com', '')}`, issues.join('; '));
        else pass('Sitemap', `URL healthy: ${loc.replace('https://www.spgti.com', '')}`);
    }
    // Orphans: Google treats pages nothing links to as unimportant ("Crawled - not indexed").
    const linkedFrom = Object.fromEntries(locs.map((l) => [l, new Set()]));
    for (const [from, page] of Object.entries(pages)) {
        for (const m of page.body.matchAll(/href="([^"#?]+)/g)) {
            let to; try { to = new URL(m[1], from).href; } catch { continue; }
            if (linkedFrom[to] && to !== from) linkedFrom[to].add(from);
            const slashless = to.replace(/\/$/, '');
            if (linkedFrom[slashless] && slashless !== from) linkedFrom[slashless].add(from);
        }
    }
    for (const [loc, froms] of Object.entries(linkedFrom)) {
        const path = loc.replace('https://www.spgti.com', '') || '/';
        const fromHome = froms.has('https://www.spgti.com/') || froms.has('https://www.spgti.com/ar/');
        if (froms.size === 0) fail('Internal links', `Linked from other pages: ${path}`, 'orphan: only the sitemap points here');
        else if (!fromHome && loc !== 'https://www.spgti.com/' && loc !== 'https://www.spgti.com/ar/') warn('Internal links', `Linked from other pages: ${path}`, `${froms.size} pages link here, but not the homepage`);
        else pass('Internal links', `Linked from other pages: ${path}`, `${froms.size} pages`);
    }
    return pages;
}

// ---- 6. Structured data: what machines read to know who we are -----------------------
async function checkStructuredData(pages) {
    const home = pages['https://www.spgti.com/'] || await get(`${BASE}/`);
    const blocks = jsonLd(home.body);
    if (blocks.some((b) => b.__invalid)) fail('Structured data', 'Homepage JSON-LD parses'); else pass('Structured data', 'Homepage JSON-LD parses', `${blocks.length} blocks`);
    const flat = JSON.stringify(blocks);
    const types = ldTypes(blocks);
    if (types.has('Organization') || types.has('ProfessionalService')) pass('Structured data', 'Organization present'); else fail('Structured data', 'Organization present');
    const sameAs = [...new Set((flat.match(/"sameAs":\[([^\]]*)\]/g) || []).flatMap((s) => s.match(/https?:[^"]+/g) || []))];
    if (sameAs.length >= 5) pass('Structured data', 'sameAs profiles (entity links)', sameAs.join(', '));
    else warn('Structured data', 'sameAs profiles (entity links)', `only ${sameAs.length}: ${sameAs.join(', ') || 'none'}. Each profile listed here is a source that confirms who we are.`);
    if (/Generative engine optimi[sz]ation|GEO/i.test(flat)) pass('Structured data', 'GEO in Organization data'); else fail('Structured data', 'GEO in Organization data');
    if (/addressCountry":"US"|"addressCountry":\s*"US"/.test(flat)) pass('Structured data', 'Address is US only'); else warn('Structured data', 'Address is US only', 'no US address found');
    if (/Thessaloniki"\s*,?\s*"addressCountry|addressLocality":"(Thessaloniki|Athens|Riyadh|Dubai)/i.test(flat)) fail('Structured data', 'No non-US address claims', 'found a non-US addressLocality');
    else pass('Structured data', 'No non-US address claims');

    const geo = pages['https://www.spgti.com/services/generative-engine-optimization'] || await get(`${BASE}/services/generative-engine-optimization`);
    const geoTypes = ldTypes(jsonLd(geo.body));
    for (const t of ['Service', 'FAQPage', 'BreadcrumbList']) {
        if (geoTypes.has(t)) pass('Structured data', `GEO page has ${t}`); else fail('Structured data', `GEO page has ${t}`);
    }
    // sameAs targets must resolve, or they confirm nothing. LinkedIn returns 999 to scripts.
    for (const url of sameAs) {
        const r = await get(url, { ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36' });
        if (r.status === 200) pass('Entity', `Profile resolves: ${url}`);
        else if (r.status === 999 || r.status === 403) warn('Entity', `Profile resolves: ${url}`, `status ${r.status} (blocks scripts; check by hand)`);
        else fail('Entity', `Profile resolves: ${url}`, `status ${r.status || r.error}`);
    }
}

// ---- 7. Files AI tools and IndexNow read ---------------------------------------------
async function checkFiles() {
    const llms = await get(`${BASE}/llms.txt`);
    if (llms.status === 200 && /generative-engine-optimization/.test(llms.body)) pass('Files', 'llms.txt served and lists GEO page', `${words(llms.body)} words`);
    else fail('Files', 'llms.txt served and lists GEO page', `status ${llms.status}`);
    const key = await get(`${BASE}/${INDEXNOW_KEY}.txt`);
    if (key.status === 200 && key.body.trim() === INDEXNOW_KEY) pass('Files', 'IndexNow key file');
    else fail('Files', 'IndexNow key file', `status ${key.status}: Bing cannot verify IndexNow submissions`);
}

const started = Date.now();
await checkDns();
await checkRedirects();
await checkRobots();
await checkAgents();
const pages = await checkSitemap();
await checkStructuredData(pages || {});
await checkFiles();

const icon = { PASS: '✓', WARN: '!', FAIL: '✗' };
let area = '';
for (const r of results) {
    if (r.area !== area) { area = r.area; console.log(`\n${area}`); }
    console.log(`  ${icon[r.status]} ${r.status}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
}
const count = (s) => results.filter((r) => r.status === s).length;
console.log(`\n${BASE}: ${count('PASS')} pass, ${count('WARN')} warn, ${count('FAIL')} fail in ${((Date.now() - started) / 1000).toFixed(0)}s`);
process.exit(count('FAIL') ? 1 : 0);

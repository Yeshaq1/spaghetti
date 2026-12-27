// Honest sitemap <lastmod> dates. Crawlers use lastmod to decide what to re-fetch, and Google
// ignores it on sites where it is always "today". So each page's date only moves when the
// page's HTML actually changes: we keep a fingerprint (sha256) of every sitemap URL and the
// date it was last different.
//
// Storage: Postgres (table page_versions) when DATABASE_URL is set, else ./.data/lastmod.json.
// A page seen for the first time gets today's date.
const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');

const TABLE = 'page_versions';
const LOCAL = path.resolve(process.env.LASTMOD_FILE || path.join(__dirname, '..', '.data', 'lastmod.json'));
let pool = null; let ready = null;
if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
    pool.on('error', (e) => console.error('[lastmod] postgres pool error:', e.message));
}
const ensureTable = () => {
    ready = ready || pool.query(`
        CREATE TABLE IF NOT EXISTS ${TABLE} (
            url TEXT PRIMARY KEY,
            hash TEXT NOT NULL,
            lastmod DATE NOT NULL,
            checked_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
    `).catch((e) => { ready = null; throw e; });
    return ready;
};

async function readAll() {
    if (pool) {
        await ensureTable();
        const { rows } = await pool.query(`SELECT url, hash, lastmod FROM ${TABLE}`);
        return Object.fromEntries(rows.map((r) => [r.url, { hash: r.hash, lastmod: r.lastmod.toISOString().slice(0, 10) }]));
    }
    return JSON.parse(await fs.readFile(LOCAL, 'utf8').catch(() => '{}'));
}
async function writeChanged(changed, all) {
    if (!changed.length) return;
    if (pool) {
        for (const [url, v] of changed) {
            await pool.query(
                `INSERT INTO ${TABLE} (url, hash, lastmod, checked_at) VALUES ($1,$2,$3,now())
                 ON CONFLICT (url) DO UPDATE SET hash = EXCLUDED.hash, lastmod = EXCLUDED.lastmod, checked_at = now()`,
                [url, v.hash, v.lastmod]
            );
        }
    } else {
        await fs.mkdir(path.dirname(LOCAL), { recursive: true });
        await fs.writeFile(LOCAL, JSON.stringify(all, null, 2));
    }
}

const fingerprint = (html) => crypto.createHash('sha256').update(html.replace(/\s+/g, ' ').trim()).digest('hex');

// urls: absolute sitemap URLs. fetchHtml(url) returns the page's current HTML (or null if it
// could not be rendered, in which case the stored date is kept). Returns { url: 'YYYY-MM-DD' }.
async function lastmodFor(urls, fetchHtml) {
    const today = new Date().toISOString().slice(0, 10);
    const all = await readAll();
    const changed = [];
    const out = {};
    for (const url of urls) {
        const html = await fetchHtml(url).catch(() => null);
        const prev = all[url];
        if (!html) { out[url] = prev?.lastmod || today; continue; }
        const hash = fingerprint(html);
        if (!prev || prev.hash !== hash) {
            all[url] = { hash, lastmod: today };
            changed.push([url, all[url]]);
        }
        out[url] = all[url].lastmod;
    }
    await writeChanged(changed, all);
    if (changed.length) console.log(`[lastmod] ${changed.length} page(s) changed: ${changed.map(([u]) => u.replace(/^https?:\/\/[^/]+/, '') || '/').join(', ')}`);
    return out;
}

module.exports = { lastmodFor };

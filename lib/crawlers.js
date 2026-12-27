// Crawler log: which search engines and AI assistants actually fetch the site, which pages,
// and when. This answers "has OpenAI's search crawler ever been here?" with data.
//
// Every request whose user agent names a known bot is recorded with its IP. User agents can
// be faked, so the report checks each hit's IP where the operator gives a way to: OpenAI,
// Anthropic (claude.com/crawling/bots.json) and Perplexity publish IP lists; Google, Bing and
// Apple are checked by reverse DNS. A hit is "verified", "unverified" (no published list), or "fake".
//
// Storage: Postgres (table crawler_hits) when DATABASE_URL is set, else ./.data/crawlers.jsonl.
// Report: GET /api/crawlers (admin password, same as the careers bench).
const fs = require('fs/promises');
const path = require('path');
const dns = require('dns').promises;

const BOTS = [
    // name, user-agent pattern, how to verify
    ['OAI-SearchBot', /OAI-SearchBot/i, 'https://openai.com/searchbot.json'],
    ['ChatGPT-User', /ChatGPT-User/i, 'https://openai.com/chatgpt-user.json'],
    ['GPTBot', /GPTBot/i, 'https://openai.com/gptbot.json'],
    ['Claude-SearchBot', /Claude-SearchBot/i, 'https://claude.com/crawling/bots.json'],
    ['Claude-User', /Claude-User/i, 'https://claude.com/crawling/bots.json'],
    ['ClaudeBot', /ClaudeBot/i, 'https://claude.com/crawling/bots.json'],
    ['PerplexityBot', /PerplexityBot/i, 'https://www.perplexity.ai/perplexitybot.json'],
    ['Perplexity-User', /Perplexity-User/i, 'https://www.perplexity.ai/perplexity-user.json'],
    ['Google-InspectionTool', /Google-InspectionTool/i, 'rdns:googlebot.com,google.com'],
    ['GoogleOther', /GoogleOther/i, 'rdns:googlebot.com,google.com'],
    ['Google-Extended', /Google-Extended/i, 'rdns:googlebot.com,google.com'],
    ['Googlebot', /Googlebot/i, 'rdns:googlebot.com,google.com'],
    ['Bingbot', /bingbot/i, 'rdns:search.msn.com'],
    ['Applebot', /Applebot/i, 'rdns:applebot.apple.com'],
    ['DuckAssistBot', /DuckAssistBot/i, null],
    ['meta-externalagent', /meta-externalagent/i, null],
    ['Amazonbot', /Amazonbot/i, null],
    ['Bytespider', /Bytespider/i, null],
    ['CCBot', /CCBot/i, null],
    ['YandexBot', /YandexBot/i, null],
];
const SKIP = /\.(css|js|mjs|map|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|mp4|webm)$/i;

const identify = (ua = '') => BOTS.find(([, re]) => re.test(ua)) || null;

// ---------- storage ----------
const TABLE = 'crawler_hits';
const LOCAL = path.resolve(process.env.CRAWLER_LOG_FILE || path.join(__dirname, '..', '.data', 'crawlers.jsonl'));
let pool = null; let ready = null;
if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
    pool.on('error', (e) => console.error('[crawlers] postgres pool error:', e.message));
}
const ensureTable = () => {
    ready = ready || pool.query(`
        CREATE TABLE IF NOT EXISTS ${TABLE} (
            id BIGSERIAL PRIMARY KEY,
            at TIMESTAMPTZ NOT NULL DEFAULT now(),
            bot TEXT NOT NULL,
            path TEXT NOT NULL,
            status INT,
            ip TEXT,
            ua TEXT
        );
        CREATE INDEX IF NOT EXISTS ${TABLE}_bot_at_idx ON ${TABLE} (bot, at);
    `).catch((e) => { ready = null; throw e; });
    return ready;
};
async function save(hit) {
    if (pool) {
        await ensureTable();
        await pool.query(`INSERT INTO ${TABLE} (at, bot, path, status, ip, ua) VALUES ($1,$2,$3,$4,$5,$6)`, [hit.at, hit.bot, hit.path, hit.status, hit.ip, hit.ua]);
    } else {
        await fs.mkdir(path.dirname(LOCAL), { recursive: true });
        await fs.appendFile(LOCAL, JSON.stringify(hit) + '\n');
    }
}
async function load(days) {
    const since = new Date(Date.now() - days * 864e5);
    if (pool) {
        await ensureTable();
        const { rows } = await pool.query(`SELECT at, bot, path, status, ip, ua FROM ${TABLE} WHERE at >= $1 ORDER BY at DESC LIMIT 20000`, [since]);
        return rows.map((r) => ({ ...r, at: r.at.toISOString() }));
    }
    const text = await fs.readFile(LOCAL, 'utf8').catch(() => '');
    return text.split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((h) => new Date(h.at) >= since).reverse();
}

// ---------- middleware ----------
// Railway's edge adds more than one proxy hop, so req.ip is an edge server, not the visitor.
// X-Real-IP is set by the edge to the connecting client; otherwise take the first
// X-Forwarded-For entry.
const clientIp = (req) => String(req.get('x-real-ip') || (req.get('x-forwarded-for') || '').split(',')[0] || req.ip || '').trim();

function middleware(req, res, next) {
    const bot = identify(req.get('user-agent'));
    if (!bot || SKIP.test(req.path)) return next();
    if (req.query.diag === 'headers') console.log('[crawler] diag', JSON.stringify({ realIp: req.get('x-real-ip'), xff: req.get('x-forwarded-for'), reqIp: req.ip }));
    res.on('finish', () => {
        const hit = { at: new Date().toISOString(), bot: bot[0], path: req.originalUrl.slice(0, 500), status: res.statusCode, ip: clientIp(req), ua: String(req.get('user-agent')).slice(0, 300) };
        console.log(`[crawler] ${hit.bot} ${hit.status} ${hit.path} ${hit.ip}`);
        save(hit).catch((e) => console.error('[crawlers] save failed:', e.message));
    });
    next();
}

// ---------- verification ----------
const ipToBig = (ip) => {
    if (ip.includes(':')) {
        const [head, tail = ''] = ip.split('::');
        const h = head ? head.split(':') : []; const t = tail ? tail.split(':') : [];
        const parts = ip.includes('::') ? [...h, ...Array(8 - h.length - t.length).fill('0'), ...t] : h;
        return { v: 6, n: parts.reduce((acc, p) => (acc << 16n) + BigInt(parseInt(p || '0', 16)), 0n) };
    }
    return { v: 4, n: ip.split('.').reduce((acc, p) => (acc << 8n) + BigInt(Number(p)), 0n) };
};
const inCidr = (ip, cidr) => {
    const [range, bitsStr] = cidr.split('/');
    const a = ipToBig(ip.replace(/^::ffff:/, '')); const b = ipToBig(range);
    if (a.v !== b.v) return false;
    const size = a.v === 4 ? 32n : 128n; const bits = BigInt(bitsStr ?? size);
    const shift = size - bits;
    return (a.n >> shift) === (b.n >> shift);
};
const rangeCache = new Map();
async function ranges(url) {
    const cached = rangeCache.get(url);
    if (cached && Date.now() - cached.at < 6 * 3600e3) return cached.list;
    const json = await fetch(url, { signal: AbortSignal.timeout(8000) }).then((r) => r.json());
    const list = (json.prefixes || []).map((p) => p.ipv4Prefix || p.ipv6Prefix).filter(Boolean);
    rangeCache.set(url, { at: Date.now(), list });
    return list;
}
const rdnsCache = new Map();
async function verify(botName, ip) {
    const rule = (BOTS.find(([n]) => n === botName) || [])[2];
    if (!rule || !ip) return 'unverified';
    const key = `${botName}|${ip}`;
    if (rdnsCache.has(key)) return rdnsCache.get(key);
    let result = 'fake';
    try {
        if (rule.startsWith('rdns:')) {
            // Reverse lookup must end in the bot's domain AND resolve forward to the same IP.
            const suffixes = rule.slice(5).split(',');
            const names = await dns.reverse(ip.replace(/^::ffff:/, ''));
            for (const name of names) {
                if (!suffixes.some((s) => name.endsWith(`.${s}`))) continue;
                const fwd = [...await dns.resolve4(name).catch(() => []), ...await dns.resolve6(name).catch(() => [])];
                if (fwd.includes(ip.replace(/^::ffff:/, ''))) { result = 'verified'; break; }
            }
        } else if ((await ranges(rule)).some((c) => inCidr(ip, c))) result = 'verified';
    } catch { result = 'unverified'; }
    rdnsCache.set(key, result);
    return result;
}

// ---------- report ----------
// Every hit gets a verdict (verified / unverified / fake) from its bot + IP, so the report can
// count only real crawler activity. Verdicts are cached per bot+IP.
const isPageFetch = (path) => !/^\/(robots\.txt|sitemap\.xml|llms(-full)?\.txt)(\?|$)/.test(path) && !/^\/[0-9a-f]{32}\.txt$/.test(path);

async function report(req, res, next) {
    try {
        const days = Math.min(Number(req.query.days) || 30, 365);
        const hits = await load(days);
        const pairs = [...new Set(hits.map((h) => `${h.bot}|${h.ip}`))];
        const verdict = {};
        for (let i = 0; i < pairs.length; i += 10) {
            await Promise.all(pairs.slice(i, i + 10).map(async (key) => {
                const [bot, ip] = key.split('|');
                verdict[key] = await verify(bot, ip);
            }));
        }
        for (const h of hits) h.check = verdict[`${h.bot}|${h.ip}`];

        // Verified reads per bot and page over the whole window (not just the recent list),
        // so the dashboard can show exactly which engine has read which page, and when.
        const reads = {};
        for (const h of hits) {
            if (h.check !== 'verified') continue;
            const p = String(h.path).split('?')[0];
            const byPath = (reads[h.bot] = reads[h.bot] || {});
            const r = (byPath[p] = byPath[p] || { first: h.at, last: h.at, count: 0 });
            r.count++; r.first = h.at; // hits are newest first
        }

        const byBot = {};
        for (const h of hits) {
            const b = (byBot[h.bot] = byBot[h.bot] || { bot: h.bot, hits: 0, verified: 0, unverified: 0, fake: 0, lastVerified: null, firstVerifiedPage: null, lastVerifiedPage: null, pages: {} });
            b.hits++; b[h.check] = (b[h.check] || 0) + 1;
            if (h.check === 'fake') continue;
            if (h.check === 'verified' && !b.lastVerified) b.lastVerified = h.at;
            if (isPageFetch(h.path)) {
                b.pages[h.path] = (b.pages[h.path] || 0) + 1;
                if (h.check === 'verified') {
                    if (!b.lastVerifiedPage) b.lastVerifiedPage = h.at; // hits are newest first
                    b.firstVerifiedPage = h.at;
                }
            }
        }
        const bots = Object.values(byBot).map((b) => ({
            ...b,
            pages: Object.entries(b.pages).sort((x, y) => y[1] - x[1]).slice(0, 25).map(([p, n]) => ({ path: p, hits: n }))
        })).sort((x, y) => (y.verified + y.unverified) - (x.verified + x.unverified));

        res.json({ days, storage: pool ? 'postgres' : 'file', totalHits: hits.length, generatedAt: new Date().toISOString(), bots, reads, recent: hits.slice(0, 300) });
    } catch (error) { next(error); }
}

module.exports = { middleware, report, identify };

// IndexNow: tells Bing (which feeds ChatGPT search and Copilot), Yandex, Seznam and
// Naver the moment pages change, instead of waiting for them to recrawl.
// The key is public by design: it is served at /<KEY>.txt to prove we own the site.
// On a production start (i.e. after each Railway deploy) every sitemap URL is submitted
// once. Run it by hand with: npm run indexnow
const KEY = 'b8984a07a997c0fd6d13e679be5be398';
const HOST = 'www.spgti.com';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

async function sitemapUrls(seo) {
    const xml = await seo.sitemapXml();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function submit(urls) {
    const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls })
    });
    return res.status;
}

async function submitSitemap(seo) {
    try {
        const urls = await sitemapUrls(seo);
        const status = await submit(urls);
        // 200 = accepted, 202 = accepted pending key check; anything else is worth a look.
        console.log(`IndexNow: submitted ${urls.length} URLs, status ${status}`);
        return status;
    } catch (error) {
        console.warn('IndexNow: submission failed:', error.message);
        return null;
    }
}

module.exports = { KEY, submitSitemap };

if (require.main === module) {
    submitSitemap(require('./seo')).then((status) => process.exit(status === 200 || status === 202 ? 0 : 1));
}

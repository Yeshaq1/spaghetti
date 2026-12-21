// Typewriter for the GEO answer graphic (render.js geoAnswerHtml). The business type in
// the question is erased and retyped in a loop; while it types, the answer dims as if the
// assistant were thinking, then settles with your business first. Runs only while the
// graphic is on screen, and not at all for people who prefer reduced motion.

const TYPE_MS = 70;
const ERASE_MS = 34;
const HOLD_MS = 2400;
const THINK_MS = 650;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function animate(root) {
    const target = root.querySelector('[data-geo-type]');
    let types = [];
    try { types = JSON.parse(root.dataset.types || '[]'); } catch { types = []; }
    if (!target || types.length < 2) return;

    let visible = false;
    let running = false;
    let index = 0;

    const whenVisible = async () => { while (!visible) await wait(250); };

    async function loop() {
        running = true;
        for (;;) {
            await wait(HOLD_MS);
            await whenVisible();
            const current = [...target.textContent];
            root.classList.add('is-typing');
            for (let length = current.length; length > 0; length -= 1) {
                target.textContent = current.slice(0, length - 1).join('');
                await wait(ERASE_MS);
            }
            index = (index + 1) % types.length;
            const next = [...types[index]];
            for (let length = 1; length <= next.length; length += 1) {
                target.textContent = next.slice(0, length).join('');
                await wait(TYPE_MS);
            }
            await wait(THINK_MS);
            root.classList.remove('is-typing');
        }
    }

    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !running) loop();
    });
    observer.observe(root);
}

export function initGeoAnswers(scope = document) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    scope.querySelectorAll('[data-geo-answer]:not([data-geo-ready])').forEach((root) => {
        root.setAttribute('data-geo-ready', '');
        animate(root);
    });
}

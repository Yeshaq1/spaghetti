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

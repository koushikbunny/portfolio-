/* Entry point: wires every module, nav behaviour, scroll reveals, SEO helpers. */
(function () {
  const { $, $$, site } = window.KJ;

  function initNav() {
    const nav = $('#nav'), toggle = $('#nav-toggle'), menu = $('#menu');
    const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
    onScroll(); addEventListener('scroll', onScroll, { passive: true });

    const setMenu = (open) => {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('is-locked', open);
      nav.classList.toggle('is-solid', open || scrollY > 40);
    };
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });
    matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

    // active section highlight
    const links = $$('.nav__links a');
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-active', a === map.get(e.target.id)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  function initReveal() {
    const items = $$('.reveal');
    if (KJ.reduceMotion || !('IntersectionObserver' in window)) return items.forEach((i) => i.classList.add('is-in'));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((i) => io.observe(i));
  }

  function initSeo() {
    const base = (site.siteUrl || '').replace(/\/$/, '');
    if (!base) return;
    $('#canonical').href = base + '/';
    ['#og-image', 'meta[name="twitter:image"]'].forEach((sel) => { const m = $(sel); if (m) m.content = base + '/assets/og/og.jpg'; });
    document.head.insertAdjacentHTML('beforeend', `<meta property="og:url" content="${base}/">`);
  }

  KJ.ready(() => {
    $('#year').textContent = new Date().getFullYear();
    initSeo();
    initNav();
    KJ.initHero();
    KJ.initGallery();
    KJ.initSections();
    initReveal();
    KJ.initViewer();
  });
})();

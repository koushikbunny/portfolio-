/* Full-screen project view (native <dialog>) with hash routing: #/work/<id>. */
(function () {
  const { $, esc } = window.KJ;
  const dlg = () => $('#pv');
  let pushed = false, current = null, opener = null;

  const order = () => KJ.projects.filter((p) => !p.hideInGallery);

  function stageHTML(p) {
    const m = KJ.media(p.id);
    if (!m) {
      if (p.text) return `<div class="pv__text">${esc(p.text)}</div>`;
      return `<div class="placeholder" style="position:relative;aspect-ratio:16/9"><span class="mono">Media coming soon</span><small>Add it via tools/sources.json</small></div>`;
    }
    if (m.type === 'video') {
      const vertical = m.h > m.w;
      return `<video class="${vertical ? 'is-vertical' : ''}" src="${esc(m.src)}" poster="${esc(m.poster)}" controls playsinline autoplay muted loop preload="metadata" width="${m.w}" height="${m.h}" aria-label="${esc(p.title)}"></video>`;
    }
    if (m.type === 'audio') {
      return `<div class="pv__audio"><img src="${esc(m.poster)}" alt="Waveform of ${esc(p.title)}" width="1200" height="675"><audio src="${esc(m.src)}" controls preload="metadata"></audio></div>`;
    }
    const logo = p.categories[0] === 'branding';
    return m.items.map((i, n) => `<img class="${logo ? 'is-logo' : ''}" src="${esc(i.src)}" alt="${esc(p.title)} — ${n + 1} of ${m.items.length}" width="${i.w}" height="${i.h}" ${n ? 'loading="lazy"' : ''} decoding="async">`).join('');
  }

  const isRow = (p) => { const m = KJ.media(p.id); return !!m && m.type === 'images' && m.items.length > 1 && m.items.every((i) => i.h / i.w > 1.2); };

  function render(p) {
    const list = order(), i = list.findIndex((x) => x.id === p.id);
    const d = dlg();
    d.innerHTML = `
      <div class="pv__bar">
        <button class="btn btn--sm" type="button" data-close>← Close</button>
        <span class="mono">${String(i + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}</span>
        <div class="pv__nav"><button type="button" data-prev aria-label="Previous project">←<span> Prev</span></button><button type="button" data-next aria-label="Next project"><span>Next </span>→</button></div>
      </div>
      <div class="pv__body">
        <div class="pv__stage${isRow(p) ? ' is-row' : ''}">${stageHTML(p)}</div>
        <aside class="pv__side">
          <span class="pv__cat mono">${esc(p.categories.map(KJ.catLabel).join(' · '))}</span>
          <h2 class="pv__title">${esc(p.title)}</h2>
          ${p.placeholder ? '<span class="pv__tag mono">Placeholder — replace me</span>' : ''}
          ${p.description ? `<p class="case__desc">${esc(p.description)}</p>` : ''}
          ${KJ.factsHTML(p)}
          <a class="btn btn--accent" style="margin-top:1.75rem" href="#contact" data-close data-goto="contact">Start a project</a>
        </aside>
      </div>`;
    d.scrollTop = 0;
  }

  function show(id) {
    const p = KJ.project(id); if (!p) return;
    const d = dlg();
    current = id;
    render(p);
    if (!d.open) { d.showModal(); document.body.classList.add('is-locked'); }
    document.title = `${p.title} — Koushik Jamboju`;
  }

  function hide() {
    const d = dlg();
    if (d.open) { d.querySelectorAll('video,audio').forEach((m) => m.pause()); d.close(); }
    document.body.classList.remove('is-locked');
    document.title = KJ.baseTitle;
    current = null;
  }

  function step(dir) {
    const list = order(), i = list.findIndex((x) => x.id === current);
    const n = list[(i + dir + list.length) % list.length];
    if (n) { history.replaceState(null, '', '#/work/' + n.id); show(n.id); }
  }

  KJ.viewer = {
    open(id, from) {
      opener = from || null;
      if (location.hash !== '#/work/' + id) { history.pushState(null, '', '#/work/' + id); pushed = true; }
      show(id);
    },
    close(goto) {
      const wasPushed = pushed; pushed = false;
      hide();
      if (wasPushed) history.back();
      else if (location.hash.startsWith('#/work/')) history.replaceState(null, '', '#work');
      if (goto) setTimeout(() => document.getElementById(goto)?.scrollIntoView({ behavior: KJ.reduceMotion ? 'auto' : 'smooth' }), 60);
    },
    /** Called on load and hashchange. */
    sync() {
      const m = location.hash.match(/^#\/work\/([\w-]+)/);
      if (m && KJ.project(m[1])) { if (current !== m[1]) show(m[1]); }
      else if (current) hide();
    },
  };

  KJ.initViewer = function () {
    KJ.baseTitle = document.title;
    const d = dlg();
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { e.preventDefault(); KJ.viewer.close(e.target.closest('[data-goto]')?.dataset.goto); }
      else if (e.target.closest('[data-prev]')) step(-1);
      else if (e.target.closest('[data-next]')) step(1);
    });
    d.addEventListener('cancel', (e) => { e.preventDefault(); KJ.viewer.close(); });   // Esc
    d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' && e.target.tagName !== 'VIDEO' && e.target.tagName !== 'AUDIO') step(-1); if (e.key === 'ArrowRight' && e.target.tagName !== 'VIDEO' && e.target.tagName !== 'AUDIO') step(1); });
    window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/work/')) pushed = false; KJ.viewer.sync(); });
    KJ.viewer.sync();
  };
})();

/* Selected Work: filter chips + masonry cards with hover video preview. */
(function () {
  const { $, esc, icons } = window.KJ;

  const clampAR = (w, h) => Math.min(1.8, Math.max(0.66, w / h));

  function cardHTML(p, i) {
    const cov = KJ.cover(p), m = KJ.media(p.id);
    const cat = esc(KJ.primaryCat(p));
    const n = String(i + 1).padStart(2, '0');
    if (!cov) {
      // placeholder (e.g. Writing) or project whose media hasn't been added yet
      return `<button class="card card--placeholder" type="button" data-id="${esc(p.id)}" data-cats="${esc(p.categories.join(' '))}" aria-label="${esc(p.title)} — placeholder">
        <span class="card__media"><span class="card__q" aria-hidden="true">“ ”</span><span class="mono">${esc(p.title)}</span><small>Placeholder — replace in content/projects.js</small></span>
        <span class="card__info"><span class="card__cat mono">${cat}</span></span></button>`;
    }
    const contain = cov.kind === 'images' && p.categories[0] === 'branding';
    const badge = cov.kind === 'video' ? `<span class="card__badge mono">${icons.play}${KJ.fmtTime(m.duration)}</span>`
      : cov.kind === 'audio' ? `<span class="card__badge mono">${icons.note}${KJ.fmtTime(m.duration)}</span>`
      : m.items.length > 1 ? `<span class="card__badge mono">${icons.img}${m.items.length}</span>` : '';
    return `<button class="card" type="button" data-id="${esc(p.id)}" data-cats="${esc(p.categories.join(' '))}" data-kind="${cov.kind}" aria-label="Open project: ${esc(p.title)}">
      <span class="card__media" style="--ar:${clampAR(cov.w, cov.h).toFixed(3)}">
        <img src="${esc(cov.thumb)}" alt="${esc(p.title)} — ${cat}" width="${cov.w}" height="${cov.h}" loading="lazy" decoding="async"${contain ? ' class="is-contain"' : ''}>
        <span class="card__shade"></span>
        <span class="card__n mono">${n}</span>${badge}
        <span class="card__open" aria-hidden="true">${icons.play}</span>
      </span>
      <span class="card__info"><span class="card__cat mono">${cat}</span><span class="card__title">${esc(p.title)}</span></span>
    </button>`;
  }

  KJ.initGallery = function () {
    const grid = $('#grid'), filters = $('#filters'), count = $('#work-count');
    const list = KJ.projects.filter((p) => !p.hideInGallery);
    grid.innerHTML = list.map(cardHTML).join('');
    const cards = KJ.$$('.card', grid);
    const used = new Set(['all']); list.forEach((p) => p.categories.forEach((c) => used.add(c)));

    filters.innerHTML = KJ.categories.filter((c) => used.has(c.id)).map((c) =>
      `<button class="chip" type="button" data-filter="${c.id}" aria-pressed="${c.id === 'all'}">${esc(c.label)}</button>`).join('');

    function apply(cat) {
      let shown = 0;
      cards.forEach((card) => {
        const match = cat === 'all' || card.dataset.cats.split(' ').includes(cat);
        card.hidden = !match;
        card.classList.remove('is-entering');
        if (match) {
          if (!KJ.reduceMotion) { card.style.setProperty('--d', Math.min(shown, 14) * 0.045 + 's'); void card.offsetWidth; card.classList.add('is-entering'); }
          shown++;
        }
      });
      count.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}` + (cat === 'all' ? '' : ' — ' + KJ.catLabel(cat));
    }
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      KJ.$$('.chip', filters).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      apply(b.dataset.filter);
    });
    apply('all');

    grid.addEventListener('click', (e) => { const c = e.target.closest('.card'); if (c) KJ.viewer.open(c.dataset.id, c); });

    // Hover/focus preview for video cards (pointer devices only; loads lazily on first hover).
    if (KJ.canHover && !KJ.reduceMotion && !KJ.saveData) {
      grid.addEventListener('pointerover', (e) => {
        const card = e.target.closest('.card[data-kind="video"]'); if (!card || card.contains(e.relatedTarget)) return;
        let v = card.querySelector('video');
        if (!v) {
          v = document.createElement('video');
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden', 'true');
          v.src = KJ.media(card.dataset.id).src;
          card.querySelector('.card__media').insertBefore(v, card.querySelector('.card__shade'));
        }
        v.play().then(() => card.classList.add('is-previewing')).catch(() => {});
      });
      grid.addEventListener('pointerout', (e) => {
        const card = e.target.closest('.card[data-kind="video"]'); if (!card || card.contains(e.relatedTarget)) return;
        const v = card.querySelector('video'); if (v) { v.pause(); card.classList.remove('is-previewing'); }
      });
    }
  };
})();

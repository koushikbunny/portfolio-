/* Case studies, services, tools, contact, about photo, marquee. */
(function () {
  const { $, $$, esc, icons, site } = window.KJ;

  /* ───── Case studies ───── */
  function factsHTML(p) {
    const rows = [];
    if (p.role) rows.push(['Role', `<dd>${esc(p.role)}</dd>`]);
    const proc = Array.isArray(p.process) ? p.process.filter(Boolean) : (p.process ? [p.process] : []);
    if (proc.length) rows.push(['Process', `<dd><ol>${proc.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></dd>`]);
    if (p.software && p.software.length) rows.push(['Software', `<dd>${p.software.map(esc).join(' · ')}</dd>`]);
    if (p.output) rows.push(['Output', `<dd>${esc(p.output)}</dd>`]);
    return rows.length ? `<dl class="facts">${rows.map(([k, v]) => `<div><dt class="mono">${k}</dt>${v}</div>`).join('')}</dl>` : '';
  }
  KJ.factsHTML = factsHTML;

  function initCases() {
    const host = $('#cases');
    const list = KJ.projects.filter((p) => p.featured && KJ.cover(p));
    host.innerHTML = list.map((p, i) => {
      const cov = KJ.cover(p), tall = cov.h / cov.w > 1.1, contain = cov.kind === 'images' && p.categories[0] === 'branding';
      const kind = cov.kind === 'video' ? 'Watch' : cov.kind === 'images' ? 'View' : 'Listen';
      return `<article class="case reveal">
        <button class="case__media${tall ? ' is-tall' : ''}${contain ? ' is-contain' : ''}" type="button" data-id="${esc(p.id)}" aria-label="${kind}: ${esc(p.title)}">
          <img src="${esc(cov.full)}" alt="${esc(p.title)}" width="${cov.w}" height="${cov.h}" loading="lazy" decoding="async">
          ${cov.kind === 'video' ? `<span class="card__open" aria-hidden="true">${icons.play}</span>` : ''}
        </button>
        <div class="case__text">
          <span class="case__n mono">${String(i + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')} · ${esc(p.categories.map(KJ.catLabel).join(' · '))}</span>
          <h3 class="case__title">${esc(p.title)}</h3>
          ${p.description ? `<p class="case__desc">${esc(p.description)}</p>` : ''}
          ${factsHTML(p)}
          <button class="btn" type="button" data-id="${esc(p.id)}">${kind} project</button>
        </div></article>`;
    }).join('');
    host.addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) KJ.viewer.open(b.dataset.id, b); });
  }

  /* ───── Services ───── */
  function initServices() {
    $('#services-list').innerHTML = (window.KJ_SERVICES || []).map((s, i) => {
      const m = s.visual && KJ.media(s.visual);
      const thumb = m ? `<img src="${esc(m.type === 'images' ? m.items[0].thumb : m.thumb)}" alt="" loading="lazy" decoding="async">`
        : '<span class="service__thumb--text" aria-hidden="true">Aa</span>';
      return `<li class="service reveal" style="--d:${Math.min(i, 4) * .05}s">
        <h3 class="service__name">${esc(s.name)}</h3>
        <div class="service__copy"><p>${esc(s.blurb)}</p><p>${esc(s.value)}</p></div>
        <div class="service__thumb${m ? '' : ' service__thumb--text'}">${thumb}</div></li>`;
    }).join('');
  }

  /* ───── Tools ───── */
  function initTools() {
    $('#tools-list').innerHTML = (window.KJ_TOOLS || []).map((t, i) =>
      `<li class="tool reveal" style="--d:${i * .06}s"><span class="tool__mark" aria-hidden="true">${esc(t.mark)}</span>
       <span><span class="tool__name">${esc(t.name)}</span><span class="tool__role mono">${esc(t.role)}</span></span></li>`).join('');
  }

  /* ───── Marquee ───── */
  function initMarquee() {
    const words = (window.KJ_SERVICES || []).map((s) => s.name);
    const row = words.map((w) => `<span>${esc(w)}</span>`).join('');
    $('#marquee').innerHTML = row + row;
  }

  /* ───── About photo ───── */
  function initAbout() {
    const img = $('#profile-img'), ph = $('#profile-ph');
    if (!site.profileImage) return;
    img.addEventListener('load', () => { img.hidden = false; ph.hidden = true; });
    img.addEventListener('error', () => { img.hidden = true; ph.hidden = false; });
    img.src = site.profileImage;
  }

  /* ───── Contact ───── */
  function initContact() {
    const c = site.contact || {};
    const digits = (c.whatsapp || '').replace(/\D/g, '');
    const handle = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    const rows = [
      ['Email', c.email, c.email && 'mailto:' + c.email, c.email],
      ['Instagram', c.instagram, c.instagram, c.instagram && handle(c.instagram)],
      ['WhatsApp', digits, digits && 'https://wa.me/' + digits, digits && '+' + digits],
    ];
    $('#channels').innerHTML = rows.map(([label, val, href, shown]) => val
      ? `<li><a class="channel" href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><span class="channel__label mono">${label}</span><span class="channel__value">${esc(shown)}</span></a></li>`
      : `<li><div class="channel is-unset"><span class="channel__label mono">${label}</span><span class="channel__value">Set in site.config.js</span></div></li>`).join('');

    const form = $('#form'), note = $('#form-note');
    const say = (msg, bad) => { note.textContent = msg; note.style.color = bad ? '#ff8a7a' : 'var(--muted)'; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      let ok = true;
      $$('.field', form).forEach((f) => {
        const i = f.querySelector('input,textarea'); if (!i || !i.required) return;
        const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
        f.classList.toggle('is-invalid', bad); i.setAttribute('aria-invalid', String(bad)); if (bad) ok = false;
      });
      if (!ok) return say('Please fill in your name, a valid email and a short message.', true);

      if (c.formEndpoint) {
        say('Sending…');
        try {
          const r = await fetch(c.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
          if (!r.ok) throw new Error();
          form.reset(); say('Thanks — your message is on its way. I’ll reply soon.');
        } catch { say('Something went wrong sending that. Please try again or email me directly.', true); }
      } else if (c.email) {
        const body = `${d.message}\n\n— ${d.name} (${d.email})\nNeed: ${d.type}`;
        location.href = `mailto:${c.email}?subject=${encodeURIComponent('Project enquiry — ' + d.type)}&body=${encodeURIComponent(body)}`;
        say('Opening your email app…');
      } else {
        say('The contact email hasn’t been set yet — add it in content/site.config.js.', true);
      }
    });
  }

  KJ.initSections = function () { initCases(); initServices(); initTools(); initMarquee(); initAbout(); initContact(); };
})();

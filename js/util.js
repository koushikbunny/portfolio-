/* Shared helpers. Everything lives on window.KJ (classic scripts so the site also works from file://). */
(function () {
  const KJ = (window.KJ = window.KJ || {});
  const SITE = (KJ.site = window.KJ_SITE || {});
  KJ.projects = window.KJ_PROJECTS || [];
  KJ.categories = window.KJ_CATEGORIES || [];
  KJ.mediaMap = window.KJ_MEDIA || {};

  KJ.$ = (s, r = document) => r.querySelector(s);
  KJ.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  KJ.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  KJ.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  KJ.canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  KJ.saveData = !!(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')));

  KJ.media = (id) => KJ.mediaMap[id] || null;
  KJ.project = (id) => KJ.projects.find((p) => p.id === id) || null;
  KJ.catLabel = (id) => (KJ.categories.find((c) => c.id === id) || {}).label || id;
  KJ.primaryCat = (p) => KJ.catLabel(p.categories[0]);

  KJ.fmtTime = (s) => {
    if (!isFinite(s)) s = 0;
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  };

  /** The media shown on a card/case: { thumb, full, ar, kind, w, h } */
  KJ.cover = (p) => {
    const m = KJ.media(p.id);
    if (!m) return null;
    if (m.type === 'images') { const i = m.items[0]; return { kind: 'images', thumb: i.thumb, full: i.src, w: i.w, h: i.h }; }
    if (m.type === 'audio') return { kind: 'audio', thumb: m.thumb, full: m.poster, w: 1200, h: 675 };
    return { kind: 'video', thumb: m.thumb, full: m.poster, w: m.w, h: m.h };
  };

  KJ.icons = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3v11.3A3.5 3.5 0 1010.5 17V8h6V3z"/></svg>',
    img: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v16H3zm3 13h12l-4-5-3 4-2-2z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z"/></svg>',
  };

  /** Run fn when DOM is ready. */
  KJ.ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());
})();

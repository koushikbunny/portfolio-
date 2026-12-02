/**
 * SITE CONFIG — the one place for your personal details.
 * Leave a value as '' and the site shows it as "not set yet" instead of a broken link.
 */
window.KJ_SITE = {
  name: 'Koushik Jamboju',
  shortName: 'KJ',
  tagline: 'Freelance video editor, graphic designer & music producer',

  /* The live address of the site once deployed (no trailing slash).
     Used for social-preview and canonical links, e.g. 'https://koushik.github.io/portfolio' */
  siteUrl: 'https://koushikbunny.github.io/portfolio-',

  /* ── SHOWREEL ───────────────────────────────────────────────────────────
     Local file:   src: 'assets/video/showcase-03.mp4'
     Or any URL:   src: 'https://example.com/my-reel.mp4'
     Poster is shown while loading and if the video fails.                   */
  showreel: {
    src: 'assets/video/showcase-03.mp4',
    poster: 'assets/posters/showcase-03.webp',
    label: 'Showreel',
  },

  /* ── CONTACT ────────────────────────────────────────────────────────────
     email:     'you@example.com'
     instagram: 'https://instagram.com/yourhandle'
     whatsapp:  digits only with country code (91 = India)
     formEndpoint: optional Formspree URL (https://formspree.io/f/xxxx). If empty,
                   the form opens the visitor's email app addressed to `email`. */
  contact: {
    email: 'bunnykoushik60@gmail.com',
    instagram: 'https://www.instagram.com/__koushik.____',
    whatsapp: '918712297416',
    formEndpoint: '',
  },

  /* ── PROFILE PHOTO ──────────────────────────────────────────────────────
     Replace assets/profile/profile.jpg to change it (set '' to show a placeholder).                       */
  profileImage: 'assets/profile/profile.jpg',
};

/**
 * PROJECTS — central content file. To add a project:
 *   1. Add its source file to tools/sources.json and run `npm run optimize`
 *      (this creates the web-ready files + content/media.generated.js).
 *   2. Add an entry below with the same `id`.  That's it.
 *
 * Fields
 *   id          must match the id in tools/sources.json (media is looked up by it)
 *   title       shown on cards and in the project view
 *   categories  one or more of: video, motion, design, branding, music, writing  (first = primary)
 *   description short paragraph (optional)
 *   role        what you did (optional)
 *   process     array of short steps OR a string (optional)
 *   software    array of tool names (optional)
 *   output      deliverable, e.g. '9:16 vertical video' (optional)
 *   featured    true → also appears as a case study
 *   placeholder true → shows a clearly labelled "replace me" card
 *
 * Empty fields are simply hidden — nothing is invented. Fill them in when you're ready.
 */
window.KJ_CATEGORIES = [
  { id: 'all', label: 'All Work' },
  { id: 'video', label: 'Video Editing' },
  { id: 'motion', label: 'Motion Graphics' },
  { id: 'design', label: 'Graphic Design' },
  { id: 'branding', label: 'Branding & Logos' },
  { id: 'music', label: 'Music Production' },
  { id: 'writing', label: 'Writing' },
];

window.KJ_PROJECTS = [
  /* ───────────── CASE STUDIES (featured) ───────────── */
  {
    id: 'oryn-doc',
    title: 'Oryn Doc — Logo Design',
    categories: ['branding'],
    featured: true,
    description: 'Logo directions for Oryn Doc, an AI medical assistant: a chat-bubble mark with a medical cross, stethoscope-built lettering, a nurse-cap monogram and an “OY” stethoscope mark.',
    role: 'Logo design & branding',
    process: ['Explore several directions around one idea: healthcare meets conversation', 'Build the letterforms from stethoscope and pulse shapes', 'Refine a primary wordmark plus a compact mark for small sizes'],
    software: [],
    output: 'Logo set — wordmarks and short marks',
  },
  {
    id: 'mayuri-speech',
    title: 'Mayuri’s Speech',
    categories: ['video'],
    featured: true,
    description: 'The longest piece in the reel: a speech cut into a full anime edit with bold, kinetic captions that land on the words being spoken.',
    role: 'Video editing',
    process: ['Cut the scenes to the rhythm of the speech', 'Add high-contrast captions that emphasise key words'],
    software: [],
    output: '16:9 landscape video, 1:50',
  },
  {
    id: 'siloris-rate-card',
    title: 'Siloris Maison — Rate Cards',
    categories: ['design'],
    featured: true,
    description: 'Three colourways of a price-list card for a handmade flowers and gifting brand — soft floral artwork, script wordmark and a clean price column.',
    role: 'Graphic design',
    process: ['Set a quiet type hierarchy so prices read at a glance', 'Try three palettes on the same layout'],
    software: [],
    output: '1080 × 1920 story-format posters',
  },

  /* ───────────── VIDEO & MOTION ───────────── */
  { id: 'showcase-03', title: 'Cinematic Anime Edit', categories: ['video'], description: 'A dark, high-contrast cinematic anime edit.', role: 'Video editing', output: '16:9 landscape video' },
  { id: 'dental-explainer', title: 'Dental Care Explainer', categories: ['motion', 'video'], description: 'A vertical explainer animation: how cavities form and how to prevent them, with an illustrated tooth cross-section and animated captions.', role: 'Motion graphics & editing', output: '9:16 vertical video' },
  { id: 'showcase-reel', title: 'Showcase Reel', categories: ['video'], description: 'A quick tour of my editing style.', role: 'Video editing', output: '9:16 vertical video' },
  { id: 'megumi-gojo', title: 'Megumi & Gojo', categories: ['video'], role: 'Video editing', output: '16:9 landscape video' },
  { id: 'informational-02', title: 'Studio Talk', categories: ['video'], description: 'Studio-style talking-head edit with subtitles.', role: 'Video editing', output: '9:16 vertical video' },
  { id: 'informational-03', title: 'Explainer with Motion Graphics', categories: ['video', 'motion'], description: 'Talking-head edit with animated graphic overlays.', role: 'Video editing', output: '16:9 landscape video' },
  { id: 'promotional-01', title: 'City Lights Promo', categories: ['video'], description: 'A promotional short for social media.', role: 'Video editing', output: '9:16 vertical video' },
  { id: 'ramp-walk', title: 'The Runway', categories: ['video'], description: 'Fashion-show footage cut for social.', role: 'Video editing', output: '9:16 vertical video' },
  { id: 'stylecraft', title: 'Stylecraft', categories: ['video'], role: 'Video editing', output: '9:16 vertical video' },

  /* ───────────── GRAPHIC DESIGN ───────────── */
  { id: 'the-paradise', title: 'The Paradise — Poster', categories: ['design'], description: 'A moody poster built around a raven against a crimson sun and teal haze, in 9:16 and 4:5 versions.', role: 'Poster design', output: '9:16 and 4:5 posters' },
  { id: 'bgmi-chal-bombay', title: 'BGMI Thumbnail — Chal Bombay Cradles', categories: ['design'], role: 'Thumbnail design', output: '16:9 YouTube thumbnail' },
  { id: 'bgmi-kaam-25', title: 'BGMI Thumbnail — Kaam 25', categories: ['design'], role: 'Thumbnail design', output: '16:9 YouTube thumbnail' },
  { id: 'phase', title: 'Phase — Cover Art', categories: ['design'], description: 'Glitter-type title treatment on a deep blue field.', role: 'Graphic design', output: '1:1 cover' },
  { id: 'roll-the-dice', title: 'Roll the Dice — Offer Poster', categories: ['design'], description: 'A playful “roll to win” discount poster.', role: 'Graphic design', output: 'Print / social poster' },

  /* ───────────── MUSIC ───────────── */
  { id: 'charango', title: 'Charango — Beat Sketch', categories: ['music'], description: 'An instrumental beat sketch.', role: 'Music production', software: ['FL Studio'], output: 'Instrumental, MP3' },
  { id: 'flute', title: 'Flute — Beat Sketch', categories: ['music'], description: 'An instrumental beat sketch.', role: 'Music production', software: ['FL Studio'], output: 'Instrumental, MP3' },
  { id: 'ethnic', title: 'Ethnic — Beat Sketch', categories: ['music'], description: 'An instrumental beat sketch.', role: 'Music production', software: ['FL Studio'], output: 'Instrumental, MP3' },

  /* ───────────── WRITING (placeholder — replace me) ───────────── */
  {
    id: 'writing-placeholder',
    title: 'Scripts & Lyrics',
    categories: ['writing'],
    placeholder: true,
    description: 'Placeholder — add a script excerpt or lyric here. Set `text:` on this entry and remove `placeholder: true`.',
    text: '',
  },
];

/* Services — edit copy freely. `visual` is a project id whose artwork is used as the image. */
window.KJ_SERVICES = [
  { name: 'Professional Video Editing', visual: 'informational-02', blurb: 'Clean cuts, tight pacing and clear sound for creators, brands and campaigns.', value: 'Footage that holds attention from the first second to the last.' },
  { name: 'Motion Graphics', visual: 'dental-explainer', blurb: 'Animated titles, captions and explainers that make an idea easy to follow.', value: 'Complex ideas, made simple to watch.' },
  { name: 'Social Media Content', visual: 'promotional-01', blurb: 'Reels, shorts and stories shaped for each platform’s format.', value: 'Consistent, scroll-stopping content without the weekly scramble.' },
  { name: 'Graphic Design', visual: 'the-paradise', blurb: 'Posters, thumbnails, rate cards and social graphics with a considered hierarchy.', value: 'Design that looks intentional and reads instantly.' },
  { name: 'Logo Design & Branding', visual: 'oryn-doc', blurb: 'Logos and mark systems built from a simple idea about the brand.', value: 'An identity that is memorable and works at any size.' },
  { name: 'Music Production & Beat Making', visual: 'charango', blurb: 'Original instrumentals and beats produced in FL Studio.', value: 'Sound that’s made to fit your picture — not pulled off a shelf.' },
  { name: 'Scriptwriting & Lyrics', visual: null, blurb: 'Scripts, hooks and lyrics written for the screen and the ear.', value: 'Words that give the visuals a spine.' },
];

/* Tools — shown as typographic tiles (no logos, no fake percentages). */
window.KJ_TOOLS = [
  { name: 'DaVinci Resolve', mark: 'Dv', role: 'Edit · Colour' },
  { name: 'Adobe Premiere Pro', mark: 'Pr', role: 'Edit' },
  { name: 'Adobe After Effects', mark: 'Ae', role: 'Motion' },
  { name: 'Adobe Photoshop', mark: 'Ps', role: 'Image · Design' },
  { name: 'Canva', mark: 'Cv', role: 'Social design' },
  { name: 'FL Studio', mark: 'FL', role: 'Music' },
];

# Koushik Jamboju — Portfolio

A fast, dependency-free static site (HTML + CSS + vanilla JS). No framework, no bundler, nothing to install to run it.

```
portfolio/
├─ index.html              page structure + SEO/social meta
├─ css/                    base.css · sections.css · work.css
├─ js/                     util · hero · gallery · sections · viewer · main
├─ content/
│  ├─ site.config.js       ← YOUR details: showreel, email, socials, profile photo
│  ├─ projects.js          ← YOUR projects, services, tools
│  └─ media.generated.js   auto-written by the optimizer (don't edit)
├─ assets/                 web-ready media (generated) + profile/ + icons/
├─ tools/                  optimize.mjs · sources.json · build.mjs · serve.mjs
└─ .github/workflows/pages.yml   GitHub Pages deployment
```

Your **original files in `X:\editing` are never modified**. The optimizer reads them and writes small web versions into `assets/`.

## Run it

```powershell
cd X:\editing\portfolio
npm start            # → http://localhost:5173
```
(Opening `index.html` directly also works, but use `npm start` so video seeking works.)

## Where things go

| What | Where |
|---|---|
| **Showreel** | Set `showreel.src` / `poster` in `content/site.config.js`. Local file (`assets/video/…mp4`) **or** any URL. Currently uses `showcase-03`. To change it: add the file to `tools/sources.json`, run `npm run optimize`, point `src`/`poster` at the new `assets/video/<id>.mp4` / `assets/posters/<id>.webp`. |
| **Email, Instagram, WhatsApp** | `contact` block in `content/site.config.js`. Empty values show as “Set in site.config.js” instead of broken links. |
| **Contact form** | With `email` set, the form opens the visitor’s mail app. For direct delivery, create a free [Formspree](https://formspree.io) form and paste its URL into `formEndpoint`. |
| **Profile picture** | Save as `assets/profile/profile.jpg`, then set `profileImage: 'assets/profile/profile.jpg'`. |
| **Project text** (title, description, role, process, software, output) | `content/projects.js`. Empty fields are hidden — nothing is invented. |
| **Services / tools** | `KJ_SERVICES` / `KJ_TOOLS` at the bottom of `content/projects.js`. |
| **Colours / fonts** | CSS variables at the top of `css/base.css`. |

## Add a new project (2 steps)

1. Put the original file anywhere (e.g. `X:\editing\new-edit.mp4`) and add a line to `tools/sources.json`:
   ```json
   { "id": "new-edit", "type": "video", "src": "new-edit.mp4" }
   ```
   Types: `video`, `images` (`src` can be a list → gallery), `audio`. Then run:
   ```powershell
   npm run optimize
   ```
   This makes the web-sized MP4 (≤720×1280 or 1280×720), poster, thumbnail and updates `content/media.generated.js`. It skips anything already built; use `-- --force` to rebuild. Requires `ffmpeg` on PATH.
2. Add an entry to `content/projects.js`:
   ```js
   { id: 'new-edit', title: 'My New Edit', categories: ['video'], description: '…', role: 'Video editing' },
   ```
   Add `featured: true` to also show it as a case study. Categories: `video`, `motion`, `design`, `branding`, `music`, `writing`.

**Placeholders to replace:** the *Writing* card (`writing-placeholder`) and the profile photo are clearly labelled stand-ins. For the writing card, set `text: '…your excerpt…'` and delete `placeholder: true`.

**Details worth filling in:** the descriptions of the non-featured projects are deliberately short and based only on what is visible in the footage. Add real client names, software and process notes where you want them shown.

## Check & build

```powershell
npm run check    # validates every project ↔ media link, file existence, anchors, duplicate ids
npm run build    # check + packages the deployable site into ./dist
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push the `portfolio` folder as its root:
   ```powershell
   cd X:\editing\portfolio
   git init -b main
   git add .
   git commit -m "Portfolio"
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
   (`assets/` is ~80 MB — fine for GitHub; every file is far below the 100 MB limit.)
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/pages.yml` (validates, then publishes `dist/`). Your site goes live at `https://<you>.github.io/<repo>/`.
4. Set `siteUrl` in `content/site.config.js` to that address so social-share previews (WhatsApp, Instagram, X) use absolute links. For crawlers that don’t run JavaScript, also change the `og:image`/`twitter:image` paths in `index.html` to the full URL.

All paths are relative, so it works at a repo sub-path *or* a custom domain. Netlify / Cloudflare Pages / Vercel also work: publish the `dist` folder (build command `npm run build`).

## Notes

- Hero reel is muted-autoplay, looping, never plays with sound unless the visitor presses **Watch with sound** / unmute. It pauses when off-screen or the tab is hidden, and doesn’t autoplay for visitors who prefer reduced motion.
- Card video previews load only on first hover (desktop) — nothing heavy downloads on page load.
- Project views are shareable links: `/#/work/<project-id>`.
- Fonts load from Google Fonts (Archivo, Instrument Serif, JetBrains Mono) with system fallbacks.

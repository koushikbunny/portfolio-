#!/usr/bin/env node
/**
 * Validate + package.
 *   node tools/build.mjs --check   validate only
 *   node tools/build.mjs           validate, then copy the deployable site into ./dist
 * Fails (exit 1) on: missing media files, projects pointing at unknown media, broken local links in index.html.
 */
import vm from 'node:vm';
import { readFileSync, existsSync, rmSync, mkdirSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const errors = [], warnings = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);

// 1. evaluate content files the same way the browser does
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of ['content/site.config.js', 'content/projects.js', 'content/media.generated.js']) {
  if (!existsSync(join(ROOT, f))) { err(`Missing ${f}`); continue; }
  try { vm.runInContext(readFileSync(join(ROOT, f), 'utf8'), sandbox, { filename: f }); } catch (e) { err(`${f}: ${e.message}`); }
}
const W = sandbox.window, projects = W.KJ_PROJECTS || [], media = W.KJ_MEDIA || {}, cats = (W.KJ_CATEGORIES || []).map((c) => c.id);
const exists = (p) => p && existsSync(join(ROOT, p));

// 2. projects ↔ media
const seen = new Set();
for (const p of projects) {
  if (seen.has(p.id)) err(`Duplicate project id: ${p.id}`); seen.add(p.id);
  if (!p.title) err(`Project ${p.id}: missing title`);
  for (const c of p.categories || []) if (!cats.includes(c)) err(`Project ${p.id}: unknown category "${c}"`);
  if (!(p.categories || []).length) err(`Project ${p.id}: no categories`);
  if (!media[p.id] && !p.placeholder && !p.text) err(`Project ${p.id}: no media. Add it to tools/sources.json and run "npm run optimize"`);
}
for (const id of Object.keys(media)) if (!seen.has(id)) warn(`Media "${id}" is not used by any project`);

// 3. media files exist
for (const [id, m] of Object.entries(media)) {
  const files = m.type === 'images' ? m.items.flatMap((i) => [i.src, i.thumb]) : [m.src, m.poster, m.thumb];
  for (const f of files) if (!exists(f)) err(`Media ${id}: missing file ${f}`);
}
const sr = W.KJ_SITE?.showreel;
if (sr?.src && !/^https?:/.test(sr.src) && !exists(sr.src)) err(`Showreel file missing: ${sr.src}`);
if (sr?.poster && !/^https?:/.test(sr.poster) && !exists(sr.poster)) err(`Showreel poster missing: ${sr.poster}`);
for (const s of W.KJ_SERVICES || []) if (s.visual && !media[s.visual]) err(`Service "${s.name}": visual "${s.visual}" has no media`);

// 4. index.html local references + anchors
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const idList = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const ids = new Set(idList);
for (const i of ids) if (idList.filter((x) => x === i).length > 1) err(`index.html: duplicate id "${i}"`);
for (const m of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
  const u = m[1]; if (/^(https?:|mailto:|data:|\/\/)/.test(u) || u === '') continue;
  if (!exists(u.split('?')[0])) err(`index.html references missing file: ${u}`);
}
for (const m of html.matchAll(/href="#([^"/][^"]*)"/g)) if (!ids.has(m[1])) err(`index.html links to missing anchor #${m[1]}`);
for (const m of html.matchAll(/<img[^>]*>/g)) if (!/\salt=/.test(m[0])) err(`<img> without alt: ${m[0].slice(0, 60)}`);

// 5. contact placeholders (informational)
const c = W.KJ_SITE?.contact || {};
for (const k of ['email', 'instagram', 'whatsapp']) if (!c[k]) warn(`contact.${k} is empty in content/site.config.js (shown as "not set")`);
if (!W.KJ_SITE?.siteUrl) warn('siteUrl is empty — set it after deploying so social previews use absolute URLs');
if (!exists(W.KJ_SITE?.profileImage)) warn('No profile photo yet (assets/profile/profile.jpg) — placeholder is shown');

warnings.forEach((w) => console.log('  ⚠ ' + w));
if (errors.length) { errors.forEach((e) => console.error('  ✗ ' + e)); console.error(`\nBuild failed: ${errors.length} error(s).`); process.exit(1); }
console.log(`✓ ${projects.length} projects, ${Object.keys(media).length} media entries — all references resolve.`);
if (checkOnly) process.exit(0);

// 6. package
const dist = join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true }); mkdirSync(dist);
for (const f of ['index.html', '404.html', '.nojekyll', 'robots.txt', 'css', 'js', 'content', 'assets']) {
  if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(dist, f), { recursive: true });
}
const size = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(join(d, e.name)) : statSync(join(d, e.name)).size), 0);
console.log(`✓ dist/ ready (${(size(dist) / 1048576).toFixed(1)} MB)`);

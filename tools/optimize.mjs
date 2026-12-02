#!/usr/bin/env node
/**
 * Asset pipeline: turns ORIGINAL files into web-ready assets (needs ffmpeg + ffprobe on PATH).
 *
 *   node tools/optimize.mjs                 process everything in tools/sources.json
 *   node tools/optimize.mjs --only armin    process one id
 *   node tools/optimize.mjs --force         re-encode even if outputs exist
 *   node tools/optimize.mjs --source D:\raw override sourceRoot
 *
 * Outputs (never touches originals):
 *   assets/video/<id>.mp4      H.264, <=720x1280 / 1280x720, faststart
 *   assets/posters/<id>.webp   poster frame (video) or waveform (audio)
 *   assets/thumbs/<id>.webp    small grid thumbnail
 *   assets/images/<id>-N.webp  optimised stills
 *   assets/audio/<id>.mp3
 *   assets/og/og.jpg           social preview image
 *   content/media.generated.js metadata read by the site (sizes, durations, paths)
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : null; };

const manifest = JSON.parse(readFileSync(join(ROOT, 'tools/sources.json'), 'utf8'));
const SRC_ROOT = resolve(ROOT, opt('source') || manifest.sourceRoot || '.');
const ONLY = opt('only');
const FORCE = flag('force');

const out = (...p) => join(ROOT, 'assets', ...p);
for (const d of ['video', 'posters', 'thumbs', 'images', 'audio', 'og']) mkdirSync(out(d), { recursive: true });

function run(cmd, a, quiet = true) {
  const r = spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`${cmd} failed:\n${(r.stderr || '').split('\n').slice(-8).join('\n')}`);
  return r.stdout;
}
const ff = (a) => run('ffmpeg', ['-v', 'error', '-y', '-nostdin', ...a]);
function probe(file) {
  const j = JSON.parse(run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file]));
  const v = j.streams.find((s) => s.codec_type === 'video');
  const dur = parseFloat(j.format.duration || v?.duration || 0);
  let fps = 30;
  if (v?.r_frame_rate) { const [n, d] = v.r_frame_rate.split('/').map(Number); if (d) fps = n / d; }
  let w = v?.width, h = v?.height;
  const rot = Math.abs(parseInt(v?.side_data_list?.find((s) => 'rotation' in s)?.rotation ?? v?.tags?.rotate ?? 0, 10));
  if (rot === 90 || rot === 270) [w, h] = [h, w];
  return { w, h, duration: dur, fps };
}
const fresh = (f) => !FORCE && existsSync(f) && statSync(f).size > 0;
const mb = (f) => (statSync(f).size / 1048576).toFixed(1) + ' MB';

function doVideo(it) {
  const src = join(SRC_ROOT, it.src);
  if (!existsSync(src)) throw new Error(`Missing source: ${src}`);
  const mp4 = out('video', `${it.id}.mp4`);
  const info = probe(src);
  const portrait = info.h > info.w;
  const maxW = it.maxWidth || (portrait ? 720 : 1280);
  if (!fresh(mp4)) {
    const vf = [`scale='min(${maxW},iw)':-2:flags=lanczos`, info.fps > 31 ? 'fps=30' : null, 'format=yuv420p'].filter(Boolean).join(',');
    console.log(`  encoding ${it.id} (${info.w}x${info.h}, ${info.duration.toFixed(1)}s)…`);
    ff(['-i', src, '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', String(it.crf || 26), '-profile:v', 'high',
      '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-movflags', '+faststart', '-map_metadata', '-1', mp4]);
    console.log(`  → ${mb(mp4)}`);
  }
  const poster = out('posters', `${it.id}.webp`), thumb = out('thumbs', `${it.id}.webp`);
  if (!fresh(poster) || !fresh(thumb)) {
    const t = Math.max(0.2, info.duration * (it.posterAt ?? 0.3));
    const tmp = out('posters', `${it.id}.tmp.png`);
    ff(['-ss', String(t), '-i', mp4, '-frames:v', '1', tmp]);
    ff(['-i', tmp, '-vf', `scale='min(${maxW},iw)':-2`, '-quality', '80', poster]);
    ff(['-i', tmp, '-vf', `scale=${portrait ? '-2:720' : '720:-2'}`, '-quality', '76', thumb]);
    try { unlinkSync(tmp); } catch {}
  }
}

function doImages(it) {
  const list = Array.isArray(it.src) ? it.src : [it.src];
  list.forEach((s, i) => {
    const src = join(SRC_ROOT, s);
    if (!existsSync(src)) throw new Error(`Missing source: ${src}`);
    const full = out('images', `${it.id}-${i + 1}.webp`), th = out('thumbs', `${it.id}-${i + 1}.webp`);
    if (!fresh(full)) ff(['-i', src, '-vf', "scale='min(1400,iw)':-2:flags=lanczos", '-quality', '84', full]);
    if (!fresh(th)) ff(['-i', src, '-vf', "scale='min(640,iw)':-2:flags=lanczos", '-quality', '78', th]);
  });
}

function doAudio(it) {
  const src = join(SRC_ROOT, it.src);
  if (!existsSync(src)) throw new Error(`Missing source: ${src}`);
  const mp3 = out('audio', `${it.id}.mp3`);
  if (!fresh(mp3)) ff(['-i', src, '-vn', '-c:a', 'libmp3lame', '-b:a', '160k', '-map_metadata', '-1', mp3]);
  const poster = out('posters', `${it.id}.webp`), thumb = out('thumbs', `${it.id}.webp`);
  if (!fresh(poster)) {
    ff(['-i', src, '-filter_complex', 'aformat=channel_layouts=mono,showwavespic=s=1200x675:colors=0xff5a36:scale=sqrt,format=rgba', '-frames:v', '1', '-quality', '85', poster]);
  }
  if (!fresh(thumb)) ff(['-i', poster, '-vf', 'scale=640:-2', '-quality', '80', thumb]);
}

const rel = (f) => f.slice(ROOT.length + 1).replaceAll('\\', '/');
function describe(it) {
  const base = { type: it.type === 'images' ? 'images' : it.type };
  if (it.type === 'video') {
    const f = out('video', `${it.id}.mp4`); if (!existsSync(f)) return null;
    const i = probe(f);
    return { ...base, w: i.w, h: i.h, duration: Math.round(i.duration * 10) / 10, src: rel(f), poster: rel(out('posters', `${it.id}.webp`)), thumb: rel(out('thumbs', `${it.id}.webp`)) };
  }
  if (it.type === 'audio') {
    const f = out('audio', `${it.id}.mp3`); if (!existsSync(f)) return null;
    const i = probe(f);
    return { ...base, duration: Math.round(i.duration * 10) / 10, src: rel(f), poster: rel(out('posters', `${it.id}.webp`)), thumb: rel(out('thumbs', `${it.id}.webp`)) };
  }
  const list = Array.isArray(it.src) ? it.src : [it.src];
  const items = [];
  list.forEach((_, i) => {
    const f = out('images', `${it.id}-${i + 1}.webp`); if (!existsSync(f)) return;
    const d = probe(f);
    items.push({ w: d.w, h: d.h, src: rel(f), thumb: rel(out('thumbs', `${it.id}-${i + 1}.webp`)) });
  });
  return items.length ? { ...base, items } : null;
}

let failed = 0;
for (const it of manifest.items) {
  if (ONLY && it.id !== ONLY) continue;
  console.log(`• ${it.id} [${it.type}]`);
  try { ({ video: doVideo, images: doImages, audio: doAudio })[it.type](it); }
  catch (e) { failed++; console.error(`  ✗ ${e.message}`); }
}

if (manifest.og?.from) {
  const og = out('og', 'og.jpg'), poster = out('posters', `${manifest.og.from}.webp`);
  if (existsSync(poster) && (FORCE || !existsSync(og))) {
    ff(['-i', poster, '-vf', 'scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630', '-q:v', '3', og]);
  }
}

const media = {};
for (const it of manifest.items) { const d = describe(it); if (d) media[it.id] = d; }
writeFileSync(join(ROOT, 'content/media.generated.js'),
  `/* AUTO-GENERATED by tools/optimize.mjs — do not edit by hand. */\nwindow.KJ_MEDIA = ${JSON.stringify(media, null, 2)};\n`);
console.log(`\nDone. ${Object.keys(media).length}/${manifest.items.length} assets described → content/media.generated.js${failed ? `  (${failed} failed)` : ''}`);
process.exit(failed ? 1 : 0);

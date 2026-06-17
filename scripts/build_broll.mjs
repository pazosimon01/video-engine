// Orquestador del B-roll System.
//   node scripts/build_broll.mjs <video> [triggers.json]
// 1) copia el video a public/  2) transcribe word-level  3) detecta cortes
// 4) arma items (triggers -> word-sync; o captions auto)  5) escribe manifest
// 6) genera SFX si faltan  7) renderiza MainVideo + BRolls.
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const video = process.argv[2];
const triggersPath = process.argv[3];
if (!video) { console.error('uso: build_broll.mjs <video> [triggers.json]'); process.exit(1); }

const sh = (c) => execSync(c, {cwd: ROOT, stdio: 'inherit'});
const shq = (c) => execSync(c, {cwd: ROOT, encoding: 'utf8'});
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');

fs.mkdirSync(path.join(ROOT, 'public'), {recursive: true});
fs.mkdirSync(path.join(ROOT, 'manifests'), {recursive: true});

// 1) speaker -> public/ (transcode a H.264 por compatibilidad de render)
console.log('› preparando speaker…');
sh(`ffmpeg -v error -y -i "${video}" -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:a aac -b:a 192k public/speaker.mp4`);
const dur = parseFloat(shq(`ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 public/speaker.mp4`).trim());
const fps = 60;

// 2) transcribe word-level
console.log('› transcribiendo (WhisperX)…');
sh(`python3 scripts/transcribe_words.py public/speaker.mp4 manifests/words.json es medium`);
const words = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifests/words.json'))).words;

// 3) cortes de fuente
console.log('› detectando cortes…');
try { sh(`node scripts/detect_cuts.mjs public/speaker.mp4 manifests/cuts.json`); } catch {}
const cuts = fs.existsSync(path.join(ROOT, 'manifests/cuts.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'manifests/cuts.json'))) : [];

const W = words.map((w) => norm(w.text));
const findTrigger = (phrase, after = 0) => {
  const target = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i <= W.length - target.length; i++) {
    if (words[i].start < after) continue;
    if (target.every((t, j) => W[i + j] === t)) return words[i].start; // match EXACTO de la secuencia
  }
  return null;
};
const snap = (s) => { for (const c of cuts) if (c <= s && s - c <= 0.25) return c; return s; };

// 4) items
let items = [];
if (triggersPath && fs.existsSync(triggersPath)) {
  const triggers = JSON.parse(fs.readFileSync(triggersPath));
  let cursor = 0;
  items = triggers.map((t, i) => {
    const at = t.start ?? findTrigger(t.phrase ?? t.text ?? '', cursor);
    if (at == null) { console.warn(`  ⚠ trigger no encontrado: "${t.phrase ?? t.text}"`); return null; }
    cursor = at + 0.05; // siguiente trigger se busca después de éste (orden del guion)
    return {id: `it${i}`, kind: t.kind ?? 'overlay', start: +snap(at).toFixed(3), duration: t.duration ?? 2.2,
      text: t.text, sub: t.sub, src: t.src, to: t.to, from: t.from, prefix: t.prefix, suffix: t.suffix,
      position: t.position, sfx: t.sfx ?? (t.kind === 'slam' ? 'bass' : t.kind === 'fullscreen' ? 'whoosh' : 'none')};
  }).filter(Boolean);
} else {
  // sin triggers: captions palabra-por-palabra (3-4) en beat
  console.log('› sin triggers: generando captions automáticos…');
  let chunk = [];
  const flush = (i) => { if (!chunk.length) return; const start = chunk[0].start;
    items.push({id: `c${i}`, kind: 'caption', start: +start.toFixed(3),
      duration: +(chunk[chunk.length - 1].end - start + 0.25).toFixed(3), text: chunk.map((w) => w.text).join(' '), position: 'bottom', sfx: 'none'});
    chunk = []; };
  words.forEach((w, i) => { chunk.push(w); const nx = words[i + 1]; const gap = nx ? nx.start - w.end : 9;
    if (chunk.length >= 4 || gap > 0.28 || /[.,!?]$/.test(w.text)) flush(i); });
  flush(words.length);
}

const props = {speaker: 'speaker.mp4', fps, durationInFrames: Math.round(dur * fps), items, brollsOnly: false};
fs.writeFileSync(path.join(ROOT, 'manifests/broll.json'), JSON.stringify(props, null, 1));
console.log(`› ${items.length} B-rolls en manifest (dur ${dur.toFixed(1)}s)`);

// 6) SFX
if (!fs.existsSync(path.join(ROOT, 'public/sfx/whoosh.mp3'))) sh(`bash scripts/gen_sfx.sh`);

// 7) render
console.log('› render MainVideo…');
sh(`npx remotion render BRollVideo output/MainVideo.mp4 --props=manifests/broll.json`);
console.log('› render BRolls (handoff)…');
sh(`npx remotion render BRollsOnly output/BRolls.mp4 --props=manifests/broll.json`);
console.log('✅ output/MainVideo.mp4  +  output/BRolls.mp4');

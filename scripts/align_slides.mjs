// Alinea cada slide al momento exacto en que se narra (palabras de WhisperX).
//   node scripts/align_slides.mjs <slides.json> <words.json> <out_vsl.json> [voiceover_rel] [fps=30]
// Incluye recorte de dead-space (silencios > 1.5s se comprimen) y anclaje por límites de sección.
import fs from 'node:fs';

const slides = JSON.parse(fs.readFileSync(process.argv[2])).slides;
const words = JSON.parse(fs.readFileSync(process.argv[3])).words;
const out = process.argv[4] || 'manifests/vsl.json';
const voiceover = process.argv[5] || 'voiceover.mp3';
const fps = +(process.argv[6] || 30);

const norm = (s) => (s || '').replace(/\*\*/g, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, ' ').split(/\s+/).filter(Boolean);
const W = words.map((w) => norm(w.text)[0] || '');

// busca el índice de palabra donde empieza la secuencia de inicio de la slide (desde un cursor)
let cursor = 0;
const findFrom = (seq, from) => {
  if (!seq.length) return from;
  for (let i = from; i <= W.length - Math.min(seq.length, 4); i++) {
    let ok = true;
    for (let j = 0; j < Math.min(seq.length, 4); j++) if (W[i + j] !== seq[j]) { ok = false; break; }
    if (ok) return i;
  }
  return -1;
};

const timed = [];
for (const sl of slides) {
  const key = sl.type === 'verbatim' ? norm(sl.text).slice(0, 4)
    : sl.type === 'hero' ? norm(sl.headline).slice(0, 4) : [];
  const idx = findFrom(key, cursor);
  const start = idx >= 0 ? words[idx].start : (timed.length ? timed[timed.length - 1].start + 3 : 0);
  if (idx >= 0) cursor = idx + 1;
  timed.push({...sl, start: +start.toFixed(3)});
}

// duración = hasta el inicio de la siguiente slide; recorta dead-space > 1.5s
const lastEnd = words.length ? words[words.length - 1].end : timed[timed.length - 1].start + 4;
for (let i = 0; i < timed.length; i++) {
  const next = i + 1 < timed.length ? timed[i + 1].start : lastEnd + 0.4;
  let d = next - timed[i].start;
  if (d > 1.5 && i + 1 < timed.length) {
    // si hay silencio largo antes de la próxima, acerca la próxima (comprime dead-space)
    const gapStartWordEnd = nearestWordEndBefore(next);
    const dead = next - gapStartWordEnd;
    if (dead > 1.5) { timed[i + 1].start = +(gapStartWordEnd + 0.4).toFixed(3); d = timed[i + 1].start - timed[i].start; }
  }
  timed[i].duration = +Math.max(1.2, d).toFixed(3);
}
function nearestWordEndBefore(t) { let e = 0; for (const w of words) { if (w.end <= t) e = w.end; else break; } return e; }

const total = timed.length ? timed[timed.length - 1].start + timed[timed.length - 1].duration : 4;
const props = {voiceover, slides: timed, fps, durationInFrames: Math.round(total * fps)};
fs.writeFileSync(out, JSON.stringify(props, null, 1));
console.log(`${timed.length} slides alineadas, dur ${total.toFixed(1)}s -> ${out} (editable a mano y re-render)`);

// Corte basado en guion / detección de silencios — conserva la última toma buena y quita relleno.
//   node scripts/silence_cut.mjs <video> <out.mp4> [clean_script.txt]
// Con guion: alinea (WhisperX) y conserva solo el guion (la última toma buena), quitando silencios.
// Sin guion: solo elimina silencios > GAP en los bordes exactos de palabra.
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sh = (c) => execSync(c, {cwd: ROOT, stdio: 'inherit'});
const [video, out, scriptPath] = process.argv.slice(2);
if (!video || !out) { console.error('uso: silence_cut.mjs <video> <out.mp4> [clean_script.txt]'); process.exit(1); }

const tmp = path.join(ROOT, 'manifests/sc_words.json');
sh(`python3 scripts/transcribe_words.py "${video}" "${tmp}" es medium`);
const wh = JSON.parse(fs.readFileSync(tmp)).words;
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const T = wh.map((w) => norm(w.text));

let keptIdx;
if (scriptPath && fs.existsSync(scriptPath)) {
  const U = fs.readFileSync(scriptPath, 'utf8').trim().split(/\s+/).map(norm).filter(Boolean);
  const s = U.length, t = T.length, GT = 0.08, GS = 3.0;
  const sub = (i, j) => U[i] === T[j] ? 0 : (U[i].includes(T[j]) || T[j].includes(U[i]) ? 0.3 : 1.4);
  const dp = Array.from({length: s + 1}, () => new Float64Array(t + 1));
  const bt = Array.from({length: s + 1}, () => new Int8Array(t + 1));
  for (let j = 0; j <= t; j++) {dp[0][j] = j * GT; bt[0][j] = 2;}
  for (let i = 1; i <= s; i++) {dp[i][0] = i * GS; bt[i][0] = 1;}
  for (let i = 1; i <= s; i++) for (let j = 1; j <= t; j++) {
    const d = dp[i-1][j-1] + sub(i-1, j-1), u = dp[i-1][j] + GS, l = dp[i][j-1] + GT;
    let b = 0, x = d; if (u < x) {x = u; b = 1;} if (l < x) {x = l; b = 2;} dp[i][j] = x; bt[i][j] = b;
  }
  let i = s, j = t; const m = new Array(s).fill(-1);
  while (i > 0 && j > 0) {const b = bt[i][j]; if (b === 0) {m[i-1] = j-1; i--; j--;} else if (b === 1) i--; else j--;}
  keptIdx = m.filter((x) => x >= 0).sort((a, b) => a - b);
} else {
  keptIdx = wh.map((_, i) => i); // todas; los silencios se quitan por los huecos
}

const GAP = 0.20, HANDLE = 0.035, DUR = wh[wh.length - 1].end + 1;
const runs = [[keptIdx[0]]];
for (let k = 1; k < keptIdx.length; k++) {
  const p = keptIdx[k-1], idx = keptIdx[k];
  if (idx === p + 1 && wh[idx].start - wh[p].end < GAP) runs[runs.length-1].push(idx);
  else runs.push([idx]);
}
const segs = runs.map((r) => {
  const a = r[0], b = r[r.length-1];
  const prevEnd = a > 0 ? wh[a-1].end : 0, nextStart = b < wh.length-1 ? wh[b+1].start : wh[b].end + 1;
  return {s: Math.max(0, wh[a].start - Math.min(HANDLE, (wh[a].start - prevEnd)/2)),
          e: Math.min(DUR, wh[b].end + Math.min(HANDLE, (nextStart - wh[b].end)/2))};
});
let f = '';
segs.forEach((s, i) => {f += `[0:v]trim=start=${s.s.toFixed(3)}:end=${s.e.toFixed(3)},setpts=PTS-STARTPTS[v${i}];[0:a]atrim=start=${s.s.toFixed(3)}:end=${s.e.toFixed(3)},asetpts=PTS-STARTPTS[a${i}];`;});
segs.forEach((s, i) => {f += `[v${i}][a${i}]`;});
f += `concat=n=${segs.length}:v=1:a=1[v][araw];[araw]loudnorm=I=-15:TP=-1.5[a]`;
fs.writeFileSync('/tmp/sc_filter.txt', f);
sh(`ffmpeg -v error -y -i "${video}" -filter_complex_script /tmp/sc_filter.txt -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k "${out}"`);
console.log(`✂️ ${segs.length} segmentos -> ${out}`);

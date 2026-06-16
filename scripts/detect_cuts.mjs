// Detecta cortes duros en el material (scene detection) -> array de segundos.
import {execSync} from 'node:child_process';
import fs from 'node:fs';

const src = process.argv[2];
const out = process.argv[3] || 'manifests/cuts.json';
const thr = process.argv[4] || '0.35';

const raw = execSync(
  `ffmpeg -hide_banner -i "${src}" -filter_complex "select='gt(scene,${thr})',metadata=print" -an -f null - 2>&1 || true`,
  {encoding: 'utf8', maxBuffer: 1 << 26}
);
const cuts = [];
for (const m of raw.matchAll(/pts_time:([0-9.]+)/g)) cuts.push(+(+m[1]).toFixed(3));
fs.writeFileSync(out, JSON.stringify(cuts));
console.log(`${cuts.length} cortes detectados -> ${out}`);

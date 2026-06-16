// Pipeline VSL completo:
//   node scripts/build_vsl.mjs <script.pdf|.txt> <voiceover.(mp3|mp4|mov)> [--avatar clip.mp4] [--parts]
// extract -> generate -> proofread -> align -> render (full o 3 partes) -> stitch.
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sh = (c) => execSync(c, {cwd: ROOT, stdio: 'inherit'});
const shq = (c) => execSync(c, {cwd: ROOT, encoding: 'utf8'});

const [scriptIn, vo] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const avatarFlag = process.argv.indexOf('--avatar');
const avatar = avatarFlag > -1 ? process.argv[avatarFlag + 1] : null;
const parts = process.argv.includes('--parts');
if (!scriptIn || !vo) { console.error('uso: build_vsl.mjs <script.pdf|txt> <voiceover> [--avatar clip] [--parts]'); process.exit(1); }

fs.mkdirSync(path.join(ROOT, 'public'), {recursive: true});
fs.mkdirSync(path.join(ROOT, 'manifests'), {recursive: true});

// 1) extract
console.log('› extract');
if (scriptIn.endsWith('.pdf')) sh(`python3 scripts/extract_pdf.py "${scriptIn}" manifests/script.txt`);
else fs.copyFileSync(scriptIn, path.join(ROOT, 'manifests/script.txt'));

// 2) generate slides
console.log('› generate'); sh(`node scripts/generate_slides.mjs manifests/script.txt manifests/slides.json`);

// 3) proofread gate
console.log('› proofread'); sh(`node scripts/proofread_slides.mjs manifests/slides.json manifests/script.txt`);

// voiceover -> public/ (audio)
sh(`ffmpeg -v error -y -i "${vo}" -vn -c:a libmp3lame -q:a 2 public/voiceover.mp3`);
// 4) align (transcribe VO word-level + timing)
console.log('› transcribe VO'); sh(`python3 scripts/transcribe_words.py public/voiceover.mp3 manifests/vo_words.json es medium`);
console.log('› align');
let avatarRel = '';
if (avatar) { sh(`ffmpeg -v error -y -i "${avatar}" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -an public/avatar.mp4`); avatarRel = 'avatar.mp4'; }
sh(`node scripts/align_slides.mjs manifests/slides.json manifests/vo_words.json manifests/vsl.json voiceover.mp3 30`);
if (avatarRel) {
  const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifests/vsl.json')));
  p.avatar = avatarRel; fs.writeFileSync(path.join(ROOT, 'manifests/vsl.json'), JSON.stringify(p, null, 1));
}

// 5) render
const total = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifests/vsl.json'))).durationInFrames;
if (!parts) {
  console.log('› render full'); sh(`npx remotion render VSLSlideshow output/VSL.mp4 --props=manifests/vsl.json`);
} else {
  const third = Math.floor(total / 3);
  const ranges = [[0, third], [third, third * 2], [third * 2, total]];
  ranges.forEach(([a, b], i) => { console.log(`› parte ${i + 1}`);
    sh(`npx remotion render VSLSlideshow output/VSL_part${i + 1}.mp4 --props=manifests/vsl.json --frames=${a}-${b - 1}`); });
  // 6) stitch
  fs.writeFileSync(path.join(ROOT, 'output/parts.txt'), [1, 2, 3].map((i) => `file 'VSL_part${i}.mp4'`).join('\n'));
  sh(`ffmpeg -v error -y -f concat -safe 0 -i output/parts.txt -c copy output/VSL.mp4`);
}
console.log('✅ output/VSL.mp4');

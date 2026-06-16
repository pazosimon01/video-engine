// Proofread gate: cada slide verbatim debe coincidir palabra-por-palabra con el guion del PDF.
// Atrapa dígitos perdidos / números alterados antes de renderizar.
//   node scripts/proofread_slides.mjs <slides.json> <script.txt>   (exit 1 si falla)
import fs from 'node:fs';

const slides = JSON.parse(fs.readFileSync(process.argv[2])).slides;
const script = fs.readFileSync(process.argv[3], 'utf8');
const norm = (s) => s.replace(/\*\*/g, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ$%.,]/g, ' ').replace(/\s+/g, ' ').trim();
const S = norm(script);

let fails = 0;
for (const sl of slides) {
  if (sl.type !== 'verbatim' || !sl.text) continue;
  const t = norm(sl.text);
  if (!S.includes(t)) {
    fails++;
    console.error(`✗ no coincide verbatim [${sl.id}]: "${sl.text.slice(0, 70)}…"`);
    // chequeo de dígitos: lista los números de la slide que no estén en el guion
    const nums = (sl.text.match(/[\d.,]+/g) || []).filter((n) => !S.includes(n));
    if (nums.length) console.error(`   números sospechosos: ${nums.join(', ')}`);
  }
}
if (fails) { console.error(`\n${fails} slide(s) NO verbatim — corrige antes de render.`); process.exit(1); }
console.log(`✓ proofread OK: ${slides.filter((s) => s.type === 'verbatim').length} slides verbatim coinciden con el PDF.`);

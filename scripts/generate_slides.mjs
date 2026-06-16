// Convierte el guion en slides automáticamente.
//   node scripts/generate_slides.mjs <script.txt> <out_slides.json>
// - Slides verbatim = la narración en trozos tamaño párrafo.
// - Auto-negrita de frases clave (mayúsculas/keywords) y montos $ en verde (los marca el render).
// - Inserta un hero opener y, si detecta "para quién", una slide whofor.
import fs from 'node:fs';

const src = process.argv[2];
const out = process.argv[3] || 'manifests/slides.json';
const raw = fs.readFileSync(src, 'utf8').replace(/\r/g, '').trim();

// frases (corta por . ! ? ; respetando montos)
const sentences = raw.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+|\S[^.!?]*$/g)?.map((s) => s.trim()) ?? [];

// agrupa ~2 frases por slide (tamaño párrafo, <= ~240 chars)
const groups = [];
let cur = '';
for (const s of sentences) {
  if ((cur + ' ' + s).trim().length > 240 && cur) { groups.push(cur.trim()); cur = s; }
  else cur = (cur + ' ' + s).trim();
}
if (cur) groups.push(cur.trim());

const KEYWORDS = /\b(nunca|siempre|gratis|garant\w+|sistema|resultado|d[oó]lares?|mes|d[ií]a|hoy|ahora|inteligencia artificial|IA)\b/gi;
const autobold = (t) =>
  t.replace(/\b([A-ZÁÉÍÓÚÑ]{3,}(?:\s+[A-ZÁÉÍÓÚÑ]{3,})*)\b/g, '**$1**')   // MAYÚSCULAS
   .replace(KEYWORDS, (m) => (/\*\*/.test(m) ? m : `**${m}**`));

const slides = [];
slides.push({id: 'hero', type: 'hero', start: 0, duration: 3,
  callout: 'PRIVATE BRIEFING', headline: sentences[0] ?? '', subhead: ''});

groups.forEach((g, i) => {
  slides.push({id: `s${i}`, type: 'verbatim', start: 0, duration: 4, text: autobold(g)});
});

fs.writeFileSync(out, JSON.stringify({slides}, null, 1));
console.log(`${slides.length} slides -> ${out} (1 hero + ${groups.length} verbatim)`);

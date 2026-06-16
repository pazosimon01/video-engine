// Helpers de timing word-sync y detección de cortes.

export type Word = {text: string; start: number; end: number};

// frame exacto en el que se dispara un trigger word: word_seconds * fps
export const secToFrame = (sec: number, fps: number) => Math.round(sec * fps);

// edge-padding: un B-roll nunca debe sentirse clipado -> extiende un poco su entrada/salida
export const padFrames = (fps: number, ms = 80) => Math.round((ms / 1000) * fps);

// busca el inicio (en segundos) de la primera aparición de una frase trigger en la transcripción.
export function findTrigger(words: Word[], phrase: string): number | null {
  const norm = (s: string) =>
    s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
  const target = phrase.split(/\s+/).map(norm).filter(Boolean);
  const W = words.map((w) => norm(w.text));
  for (let i = 0; i <= W.length - target.length; i++) {
    if (target.every((t, j) => W[i + j].includes(t) || t.includes(W[i + j]))) return words[i].start;
  }
  return null;
}

// Source-cut detection: lista de tiempos (s) donde hay un corte duro en el material,
// para que un B-roll NO arranque unos frames DESPUÉS de un corte (lo adelantamos al corte).
// Recibe los tiempos de corte (de scripts/detect_cuts) y ajusta un start propuesto.
export function snapToCut(startSec: number, cuts: number[], windowSec = 0.25): number {
  for (const c of cuts) {
    if (c <= startSec && startSec - c <= windowSec) return c; // arranca justo en el corte
  }
  return startSec;
}

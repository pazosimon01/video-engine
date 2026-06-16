# Video Engine

Sistema de producción de video por código (SBI / CloutProfit) — Remotion + FFmpeg + Whisper(X).
Todo se genera desde código y archivos fuente, sin edición manual en Premiere/CapCut.
El mismo proyecto produce dos tipos de video: **shorts 9:16 con B-rolls motion-graphic** y **VSL 16:9 estilo briefing**.

## Requisitos
- Node 20+ (`npm install` ya hecho — Remotion 4.x)
- FFmpeg, Google Chrome (Remotion descarga su headless solo)
- Python 3 con `whisperx` y `pdfplumber` (instalados)

## Estructura
```
src/broll/   componentes y composición del sistema de B-rolls (9:16)
src/vsl/     componentes y composición del slideshow VSL (16:9)
src/lib/     marca (colores/fuentes/fps) + timing word-sync + snap a cortes
scripts/     toda la orquestación (transcribe, slides, align, render, utilidades)
public/      assets que ve Remotion (speaker, imágenes, screen-recordings, sfx)
manifests/   JSON editables (timings de B-rolls y slides) — ajusta y re-render
output/      MP4 finales
```

---

## 1) B-Roll System (9:16)
Convierte un talking-head en un short con B-rolls sincronizados a la palabra exacta.

```bash
npm run broll -- input/clip.mov input/triggers.json   # con triggers
npm run broll -- input/clip.mov                        # sin triggers = captions auto
```
- **Transcribe** word-level con WhisperX (~20-30 ms) → `manifests/words.json`.
- Coloca cada B-roll en el frame exacto (`word_seconds × 60fps`), con **edge-padding** y **snap a cortes de fuente** (`detect_cuts.mjs`) para que nunca arranque tarde tras un corte.
- Estilos: **fullscreen** (fondo cinematográfico grid+orbs+Ken Burns que reemplaza al hablante) y **overlay** (gráfico transparente sin tapar la cara).
- Elementos: captions palabra-por-palabra, **slam** de énfasis, tarjetas **strike**, **counter**, **badge**, **pill**, **phone mockup** (screen-recording en marco), **testimonial** prop-driven (batch).
- **SFX por elemento** (whoosh/bass/tick/lock) disparados en el frame de la animación (`scripts/gen_sfx.sh` los sintetiza con ffmpeg).
- Salidas: `output/MainVideo.mp4` (hablante + B-rolls + SFX) y `output/BRolls.mp4` (gráficos sobre negro a su timecode, para handoff).

**triggers.json** (ejemplo):
```json
[
 {"phrase":"te matas en el gym","kind":"fullscreen","text":"ESTANCADO","duration":2,"sfx":"whoosh"},
 {"phrase":"rebelde","kind":"slam","text":"REBELDE","sfx":"bass"},
 {"phrase":"200 mil","kind":"counter","from":0,"to":200000,"prefix":"+","text":"seguidores"}
]
```

## 2) VSL Slideshow (16:9)
Convierte guion + voiceover en un slideshow "private briefing" con slides auto-sincronizadas.

```bash
npm run vsl -- input/guion.pdf input/voz.mp3              # full
npm run vsl -- input/guion.pdf input/voz.mp3 --parts     # render en 3 partes + stitch
npm run vsl -- input/guion.pdf input/voz.mp3 --avatar input/presentador.mp4   # avatar en círculo
```
Pipeline reproducible: **extract** (pdfplumber) → **generate** (slides verbatim tamaño párrafo, negrita auto, montos $ en verde; + hero + whofor) → **proofread gate** (verifica verbatim palabra-por-palabra vs PDF, atrapa números alterados) → **align** (WhisperX cronometra cada slide, recorta dead-space >1.5s, ancla por secciones) → **render** → **stitch**.
- Estilo: negro, Inter bold blanco, verde (dinero) + azul (sistema), cortes duros.
- **Avatar mode**: recorta al presentador en círculo de esquina y usa el VO como audio maestro.
- Timings en `manifests/vsl.json` — editables a mano y re-render sin re-alinear.

## 3) Capacidades de soporte
```bash
python3 scripts/audio_sync.py cam.mov mic.wav        # offset por cross-correlación
bash   scripts/crop_916.sh in.mp4 out.mp4 [x]        # recorte 9:16
node   scripts/silence_cut.mjs in.mp4 out.mp4 [guion.txt]  # corte por silencios/guion (última toma buena)
bash   scripts/alpha_export.sh manifests/broll.json  # export transparente (ProRes 4444)
python3 scripts/transcribe_summary.py call.mp4 out/  # transcript + SRT (+ resumen IA)
```

## Studio (preview en vivo)
```bash
npm run studio
```

## Tech stack
Remotion v4 (React/TS, frame-driven) · FFmpeg · WhisperX (word-sync) · pdfplumber · salida 1080×1920 / 1920×1080 H.264.

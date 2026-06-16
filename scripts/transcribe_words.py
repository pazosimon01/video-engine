#!/usr/bin/env python3
"""Transcribe word-level timestamps con WhisperX (alineación forzada, ~20-30ms).
Uso: python3 transcribe_words.py <audio_o_video> <out.json> [lang=es] [model=medium]
"""
import sys, json, torch, whisperx

src = sys.argv[1]
out = sys.argv[2]
lang = sys.argv[3] if len(sys.argv) > 3 else "es"
model_name = sys.argv[4] if len(sys.argv) > 4 else "medium"

# torch 2.6+: weights_only=True rompe la carga del align model
_orig = torch.load
torch.load = lambda *a, **k: _orig(*a, **{**k, "weights_only": False})

device = "cpu"
model = whisperx.load_model(model_name, device, compute_type="int8", language=lang)
audio = whisperx.load_audio(src)
result = model.transcribe(audio, language=lang, batch_size=8)
amodel, meta = whisperx.load_align_model(language_code=lang, device=device)
aligned = whisperx.align(result["segments"], amodel, meta, audio, device, return_char_alignments=False)

words = [{"text": w["word"], "start": round(float(w["start"]), 3), "end": round(float(w["end"]), 3)}
         for w in aligned.get("word_segments", []) if "start" in w and "end" in w]
json.dump({"language": lang, "words": words}, open(out, "w"), ensure_ascii=False, indent=1)
print(f"{len(words)} palabras -> {out}")

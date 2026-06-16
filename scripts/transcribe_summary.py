#!/usr/bin/env python3
"""Transcribe una llamada larga -> transcript con timestamps + SRT (+ hook para resumen IA).
   Uso: transcribe_summary.py <video> <outdir> [model=medium] [lang=es]"""
import sys, os, json, subprocess
src, outdir = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "medium"
lang = sys.argv[4] if len(sys.argv) > 4 else "es"
os.makedirs(outdir, exist_ok=True)
wav = os.path.join(outdir, "audio.wav")
subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-ac","1","-ar","16000",wav], check=True)
# usa whisper.cpp (whisper-cli) para transcript + SRT con timestamps
subprocess.run(["whisper-cli","-m",os.path.expanduser(f"~/.cache/whisper/ggml-{model}.bin"),
                "-f",wav,"-l",lang,"-osrt","-otxt","-of",os.path.join(outdir,"transcript")], check=False)
print(f"transcript + SRT -> {outdir}/  (resumen IA: pasar transcript.txt a un LLM)")

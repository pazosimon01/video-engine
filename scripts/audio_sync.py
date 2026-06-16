#!/usr/bin/env python3
"""Sincroniza cámara + micro por cross-correlación. Devuelve el offset (s) del 2º vs el 1º.
   Uso: audio_sync.py <camara.mov> <micro.wav|mp4> [out_offset.txt]"""
import sys, subprocess, numpy as np
def load(p, sr=8000):
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(sr),"-f","f32le","-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
a, b = load(sys.argv[1]), load(sys.argv[2]); sr = 8000
n = 1 << int(np.ceil(np.log2(len(a)+len(b))))
A = np.fft.rfft(a, n); B = np.fft.rfft(b, n)
cc = np.fft.irfft(A*np.conj(B), n)
cc = np.concatenate((cc[-len(b):], cc[:len(a)]))
lag = np.argmax(cc) - len(b)
off = lag / sr
print(f"offset = {off:.3f}s (positivo = el 2º empieza después)")
if len(sys.argv) > 3: open(sys.argv[3],"w").write(f"{off:.3f}")

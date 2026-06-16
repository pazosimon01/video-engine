#!/usr/bin/env python3
"""Extrae el texto del guion desde el PDF fuente. Uso: extract_pdf.py <pdf> <out.txt>"""
import sys, pdfplumber
pdf, out = sys.argv[1], sys.argv[2]
parts = []
with pdfplumber.open(pdf) as p:
    for page in p.pages:
        t = page.extract_text() or ""
        parts.append(t)
text = "\n".join(parts)
open(out, "w").write(text)
print(f"{len(text)} chars -> {out}")

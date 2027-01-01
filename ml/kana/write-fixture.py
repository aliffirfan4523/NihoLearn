"""Saves what Python draws, so lib/recognise/render.test.ts can check the browser draws the same."""

import json
from pathlib import Path

import torch

from data import humanise, load_strokes, render

torch.manual_seed(7)
labels, points, real = load_strokes()
pick = [labels.index(kana) for kana in "あへぼシ"]
drawn = humanise(points[pick], real[pick])
pictures = render(drawn, real[pick])
cases = [
    {
        "kana": labels[i],
        "strokes": [[[round(v, 4) for v in p] for p in s] for s, there in zip(drawn[n].tolist(), real[i].tolist()) if there],
        "picture": [round(v, 3) for v in pictures[n].flatten().tolist()],
    }
    for n, i in enumerate(pick)
]
path = Path(__file__).parent.parent.parent / "lib" / "recognise" / "render.fixture.json"
path.write_text(json.dumps(cases, ensure_ascii=False), encoding="utf-8")

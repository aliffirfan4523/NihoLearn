"""Scores the exported model on real pen strokes that it was never trained on.

    python ml/kanji/evaluate.py --tomoe path/to/handwriting-ja.xml

Tomoe has one drawing of nearly every kanji. Half of them ("tune") are for choosing
between models, and the other half ("test") is for the one final number.
"""

import argparse
import collections
import json
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
import onnxruntime
import torch

from data import HERE, SIZE, kana, load_strokes


def tomoe(path, labels, half):
    for character in ET.parse(path).getroot().iter("character"):
        kanji = character.findtext("utf8")
        if kanji not in labels or (half != "all" and (ord(kanji) % 2 == 0) != (half == "tune")):
            continue
        strokes = [[(float(p.get("x")), float(p.get("y"))) for p in s.iter("point")] for s in character.iter("stroke")]
        most = max(map(len, strokes))
        points = torch.tensor([s + [s[-1]] * (most - len(s)) for s in strokes])[None]
        yield kanji, kana.render(points, torch.ones(1, len(strokes), dtype=torch.bool), size=SIZE)[0].numpy()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--tomoe", required=True)
    parser.add_argument("--half", choices=["all", "tune", "test"], default="tune")
    parser.add_argument("--models", type=Path, default=HERE.parent.parent / "public" / "models")
    args = parser.parse_args()
    labels = json.loads((args.models / "kanji.json").read_text(encoding="utf-8"))["labels"]
    session = onnxruntime.InferenceSession(str(args.models / "kanji.onnx"), providers=["CPUExecutionProvider"])
    everyone, levels, _, _ = load_strokes()
    level = dict(zip(everyone, levels))

    answers, pictures = zip(*tomoe(args.tomoe, set(labels), args.half))
    pictures = np.stack(pictures)
    scores = np.concatenate([session.run(None, {"pictures": pictures[i: i + 200]})[0] for i in range(0, len(pictures), 200)])
    ranked = np.argsort(-scores, axis=1)[:, :10]
    place = np.array([next((n for n, i in enumerate(row) if labels[i] == a), 99) for row, a in zip(ranked, answers)])
    groups = np.array([level[a] for a in answers])
    print(f"Tomoe pen strokes, {args.half}: {len(answers):,} kanji")
    for name in ["all", *sorted(set(groups), reverse=True)]:
        mine = place[(groups == name) | (name == "all")]
        print(f"  {name:4}{len(mine):6,}  first guess {np.mean(mine < 1):.1%}  top 3 {np.mean(mine < 3):.1%}  top 10 {np.mean(mine < 10):.1%}")
    wrong = [f"{a}→{labels[row[0]]}" for row, a, p in zip(ranked, answers, place) if p]
    print("  some mistakes ", "  ".join(wrong[:40]))


if __name__ == "__main__":
    main()

"""Scores the exported model on handwriting it was never trained on.

    python ml/kana/evaluate.py --kept-out          # what photos.py set aside
    python ml/kana/evaluate.py --photos path/to/hiragana_images
    python ml/kana/evaluate.py --tomoe path/to/handwriting-ja.xml
"""

import argparse
import collections
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import cv2
import numpy as np
import onnxruntime
import torch

from data import MARGIN, SIZE, render

PUBLIC = Path(__file__).parent.parent.parent / "public" / "models"
ROMAJI = dict(zip(
    "A I U E O KA KI KU KE KO SA SHI SU SE SO TA CHI TSU TE TO NA NI NU NE NO HA HI FU HE HO "
    "MA MI MU ME MO YA YU YO RA RI RU RE RO WA WO N DA BA JI PI".split(),
    "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんだばじぴ",
))
# The same shape in both scripts: nobody can tell these apart from the drawing alone.
TWINS = str.maketrans("ヘベペ", "へべぺ")


def photo(path):
    """Crops to the ink and fits it in the square like render() does."""
    grey = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
    _, parts, stats, _ = cv2.connectedComponentsWithStats((grey > 80).astype(np.uint8), connectivity=8)
    specks = [i for i in range(1, len(stats)) if stats[i, cv2.CC_STAT_AREA] < 12]
    grey[np.isin(parts, specks)] = 0
    rows, columns = np.where(grey > 80)
    ink = grey[rows.min(): rows.max() + 1, columns.min(): columns.max() + 1]
    scale = (SIZE - 2 * MARGIN + 2) / max(ink.shape)
    height, width = (max(1, round(side * scale)) for side in ink.shape)
    ink = cv2.resize(ink, (width, height), interpolation=cv2.INTER_AREA)
    picture = np.zeros((SIZE, SIZE), np.float32)
    top, left = (SIZE - height) // 2, (SIZE - width) // 2
    picture[top: top + height, left: left + width] = ink / 255
    return np.clip(picture * 1.4, 0, 1)


def photos(folder, half):
    for path in sorted(Path(folder).glob("kana*.jpg")):
        name, number = re.fullmatch(r"kana([A-Z]+)(\d+)", path.stem).groups()
        if half == "all" or (int(number) < 10) == (half == "tune"):
            yield ROMAJI[name], photo(path)


def tomoe(path, labels):
    for character in ET.parse(path).getroot().iter("character"):
        kana = character.findtext("utf8")
        if kana not in labels:
            continue
        strokes = [[(float(p.get("x")), float(p.get("y"))) for p in s.iter("point")] for s in character.iter("stroke")]
        most = max(map(len, strokes))
        points = torch.tensor([s + [s[-1]] * (most - len(s)) for s in strokes])[None]
        yield kana, render(points, torch.ones(1, len(strokes), dtype=torch.bool))[0, 0].numpy()


def kept_out(labels):
    """The writers and fonts that photos.py kept out of training, one list for each set."""
    saved = np.load(Path(__file__).with_name("photos.npz"))
    for number, name in enumerate(saved["names"]):
        for script, wanted in (("hiragana", True), ("katakana", False)):
            mine = [i for i in np.flatnonzero(saved["kept_out"] & (saved["sources"] == number))
                    if ("ぁ" <= labels[saved["answers"][i]] <= "ゖ") == wanted]
            if mine:
                pictures = saved["pictures"][mine].astype(np.float32) / 255
                yield f"{name}, {script}", [(labels[saved["answers"][i]], p) for i, p in zip(mine, pictures)]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--photos")
    parser.add_argument("--tomoe")
    parser.add_argument("--kept-out", action="store_true", help="also score what photos.py set aside")
    parser.add_argument("--half", choices=["all", "tune", "test"], default="all",
                        help="photos 0-9 of each kana are for tuning, 10-19 for the final score")
    args = parser.parse_args()
    labels = json.loads((PUBLIC / "kana.json").read_text(encoding="utf-8"))["labels"]
    session = onnxruntime.InferenceSession(str(PUBLIC / "kana.onnx"), providers=["CPUExecutionProvider"])

    sets = dict(kept_out(labels)) if args.kept_out else {}
    if args.photos:
        sets["Photos of hiragana"] = list(photos(args.photos, args.half))
    if args.tomoe:
        sets["Tomoe pen strokes"] = list(tomoe(args.tomoe, labels))
    for name, items in sets.items():
        answers = [kana for kana, _ in items]
        pictures = np.stack([p for _, p in items])[:, None].astype(np.float32)
        scores = np.concatenate([session.run(None, {"pictures": pictures[i: i + 500]})[0]
                                 for i in range(0, len(pictures), 500)])
        same = lambda i, answer: labels[i].translate(TWINS) == answer.translate(TWINS)
        ranked = np.argsort(-scores, axis=1)
        first = np.mean([same(row[0], a) for row, a in zip(ranked, answers)])
        third = np.mean([any(same(i, a) for i in row[:3]) for row, a in zip(ranked, answers)])
        script = np.array(["ぁ" <= label <= "ゖ" for label in labels])
        known = np.array([script if "ぁ" <= a <= "ゖ" else ~script for a in answers])
        within = np.where(known, scores, -np.inf).argmax(1)
        told = np.mean([labels[i] == a for i, a in zip(within, answers)])
        print(f"\n{name}: {len(items)} letters\n  first guess right      {first:.1%}\n"
              f"  right in top 3         {third:.1%}\n  first guess, script known  {told:.1%}")
        wrong = collections.Counter(f"{a}→{labels[row[0]]}" for row, a in zip(ranked, answers) if not same(row[0], a))
        print("  most common mistakes  ", "  ".join(f"{pair} x{n}" for pair, n in wrong.most_common(12)) or "none")


if __name__ == "__main__":
    main()

"""Draws every kanji in nine open handwriting fonts from Google Fonts (OFL) into fonts.npz.

    python ml/kanji/fonts.py
"""

import argparse
import urllib.request
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from data import HERE, KANA, SIZE, kana, load_strokes

GOOGLE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
FONTS = (
    "kleeone/KleeOne-Regular yomogi/Yomogi-Regular zenkurenaido/ZenKurenaido-Regular "
    "hachimarupop/HachiMaruPop-Regular yuseimagic/YuseiMagic-Regular yujisyuku/YujiSyuku-Regular "
    "yujiboku/YujiBoku-Regular yujimai/YujiMai-Regular newtegomin/NewTegomin-Regular"
).split()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--google", type=Path, default=KANA / "google-fonts", help="shared with the kana reader")
    args = parser.parse_args()
    args.google.mkdir(exist_ok=True)
    labels = load_strokes()[0]
    room = SIZE - 2 * kana.MARGIN + 2
    pictures, names = [], []
    for name in FONTS:
        path = args.google / f"{name.split('/')[1]}.ttf"
        if not path.exists():
            with urllib.request.urlopen(f"{GOOGLE}{name}.ttf") as answer:
                path.write_bytes(answer.read())
        font = ImageFont.truetype(str(path), 120)
        # What the font draws for a character that it does not have.
        missing = bytes(font.getmask("\uffff"))
        before = len(pictures)
        for kanji in labels:
            mask = font.getmask(kanji)
            if not mask.getbbox() or bytes(mask) == missing:
                continue
            sheet = Image.new("L", (220, 220))
            ImageDraw.Draw(sheet).text((110, 110), kanji, 255, font, anchor="mm")
            ink = np.array(sheet.crop(sheet.getbbox()))
            scale = room / max(ink.shape)
            height, width = (max(1, round(side * scale)) for side in ink.shape)
            picture = np.zeros((SIZE, SIZE), np.uint8)
            top, left = (SIZE - height) // 2, (SIZE - width) // 2
            picture[top: top + height, left: left + width] = cv2.resize(ink, (width, height), interpolation=cv2.INTER_AREA)
            pictures.append(picture)
            names.append(kanji)
        print(f"{path.stem}: {len(pictures) - before:,} kanji", flush=True)
    np.savez(HERE / "fonts.npz", pictures=np.stack(pictures), kanji=np.array(names))

    # Look at this before training: every row should show one kanji.
    names = np.array(names)
    some = np.random.default_rng(0).choice(labels, 14, replace=False)
    rows = [np.hstack([pictures[i] for i in np.flatnonzero(names == kanji)[:8]]) for kanji in some]
    cv2.imwrite(str(HERE / "fonts.png"), np.vstack(rows))


if __name__ == "__main__":
    main()

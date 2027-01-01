"""Collects real handwriting for training into photos.npz.

    python ml/kana/photos.py

1. Handwriting fonts (7,504 pictures, MIT) are downloaded for you:
   https://github.com/Orzelius/7500-unique-kana-images
2. Eleven open handwriting fonts from Google Fonts (OFL) are downloaded too. They
   have the kana that the first set lacks, such as あ, え, お, ん and ン.
3. Omniglot (MIT): 20 people drew each basic kana on a screen, the way learners do
   in the app. Downloaded too: https://github.com/brendenlake/omniglot
4. The ETL Character Database (scans of thousands of people writing kana) needs a
   free registration, and allows non-commercial use only:
   http://etlcdb.db.aist.go.jp/obtaining-etl-character-database
   Its site did not open in December 2026. If it comes back, unzip ETL1, ETL4, ETL5, ETL6, ETL7, ETL8G and ETL9G into ml/kana/etl/. Any
   of them is enough to start.

One font in ten, one ETL writer in ten and one Omniglot drawer in five are kept out
of training for evaluate.py.
"""

import argparse
import io
import json
import re
import unicodedata
import urllib.request
import zipfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from data import MARGIN, PEN, REAL, SIZE, load_strokes

HERE = Path(__file__).parent
FONTS = "https://github.com/Orzelius/7500-unique-kana-images/archive/refs/heads/master.zip"
GOOGLE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
GOOGLE_FONTS = (
    "kleeone/KleeOne-Regular yomogi/Yomogi-Regular zenkurenaido/ZenKurenaido-Regular "
    "hachimarupop/HachiMaruPop-Regular yuseimagic/YuseiMagic-Regular yujisyuku/YujiSyuku-Regular "
    "yujiboku/YujiBoku-Regular yujimai/YujiMai-Regular slacksideone/SlacksideOne-Regular "
    "darumadropone/DarumadropOne-Regular newtegomin/NewTegomin-Regular"
).split()
OMNIGLOT = "https://raw.githubusercontent.com/brendenlake/omniglot/master/python/strokes_background.zip"
# Its characters are only numbered. The dots are ones that the app does not teach, such as ゐ. It has no ケ.
OMNIGLOT_KANA = {
    "hiragana": "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ..をん....",
    "katakana": "アイウエオカキクコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワ..ヲン",
}
# This set spells kana its own way: hu is ふ, and う and い are called wu and yi.
FONT_KANA = dict(zip(
    "yi wu ka ki ku ke ko sa si su se so ta ti tu te to na ni nu ne no ha hi hu he ho ma mi mu me mo ya yu yo "
    "ra ri ru re ro wa wo ga gi gu ge go za zi zu ze zo da di du de do ba bi bu be bo pa pi pu pe po".split(),
    "いうかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよ"
    "らりるれろわをがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ",
))
VOICED = dict(zip("カキクケコサシスセソタチツテトハヒフヘホ", "ガギグゲゴザジズゼゾダヂヅデドバビブベボ"))
HALF_VOICED = dict(zip("ハヒフヘホ", "パピプペポ"))


def hiragana(kana):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in kana)


def katakana(kana):
    return "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in kana)


def crop(grey, scanned):
    """Cuts out the ink, white on black at full contrast. None when the picture is empty.

    Only a scan has dirt to remove. Anywhere else a small spot is a ゛ that must stay.
    """
    level, ink = cv2.threshold(grey, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
    height, width = grey.shape
    _, parts, stats, _ = cv2.connectedComponentsWithStats(ink, connectivity=8)
    keep = np.zeros(len(stats), bool)
    for i, (x, y, w, h, area) in enumerate(stats[1:], 1):
        edge = x == 0 or y == 0 or x + w == width or y + h == height
        keep[i] = not scanned or area >= height * width * (0.01 if edge else 0.0017)
    mask = keep[parts]
    if not mask.any():
        return None
    rows, columns = np.where(mask)
    # Keep the soft edge of the line, but nothing that belongs to dirt.
    near = cv2.dilate(mask.astype(np.uint8), np.ones((3, 3), np.uint8))
    paper, pen = float(np.median(grey[~mask])) if (~mask).any() else 0.0, float(np.median(grey[mask]))
    clean = np.clip((grey.astype(np.float32) - paper) / max(pen - paper, 1), 0, 1) * near
    return clean[rows.min(): rows.max() + 1, columns.min(): columns.max() + 1]


def fit(ink):
    """Fits cropped ink in the square like render() does."""
    scale = (SIZE - 2 * MARGIN + 2) / max(ink.shape)
    height, width = (max(1, round(side * scale)) for side in ink.shape)
    shrink = cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR
    picture = np.zeros((SIZE, SIZE), np.float32)
    top, left = (SIZE - height) // 2, (SIZE - width) // 2
    picture[top: top + height, left: left + width] = cv2.resize(ink, (width, height), interpolation=shrink)
    return np.round(picture.clip(0, 1) * 255).astype(np.uint8)


def add_marks(ink, circle, rng):
    """Writes ゛ or ゜ beside a real letter, because no set has a real ガ or パ."""
    side = max(ink.shape)
    inside = cv2.distanceTransform((ink > 0.5).astype(np.uint8), cv2.DIST_L2, 3)
    pen = max(1, round(2 * float(np.percentile(inside[inside > 0], 75)))) if inside.any() else 2
    room = round(side * 0.3)
    canvas = np.zeros((ink.shape[0] + room, ink.shape[1] + room), np.float32)
    canvas[room:, : ink.shape[1]] = ink
    size = side * rng.uniform(0.16, 0.24)
    x = ink.shape[1] - size * rng.uniform(0, 0.9)
    y = room - size * rng.uniform(0.2, 1.0)
    if circle:
        centre = (round(x + size / 2), round(y + size / 2))
        cv2.ellipse(canvas, centre, (max(2, round(size * rng.uniform(0.38, 0.55))), max(2, round(size * rng.uniform(0.38, 0.55)))),
                    0, 0, 360, 1.0, pen, cv2.LINE_AA)
    else:
        for shift in (0, size * rng.uniform(0.6, 0.95)):
            start = np.array([x + shift, y - shift * 0.25]) + rng.uniform(-1, 1, 2) * size * 0.1
            end = start + np.array([rng.uniform(0.2, 0.6), rng.uniform(0.7, 1.1)]) * size
            cv2.line(canvas, tuple(int(v) for v in start.round()), tuple(int(v) for v in end.round()), 1.0, pen, cv2.LINE_AA)
    rows, columns = np.where(canvas > 0.4)
    return canvas[rows.min(): rows.max() + 1, columns.min(): columns.max() + 1]


def etl_records(path):
    """(kana, writer, grey picture) for every kana in one ETL file, whichever ETL it is."""
    name = path.name.upper()
    if re.match(r"ETL(1|6|7)", name):
        length, wide, high, at = 2052, 64, 63, 32
        read = lambda r: (r[6:7], int.from_bytes(r[4:6], "big"))
    elif re.match(r"ETL(4|5)", name):
        length, wide, high, at = 2952, 72, 76, 216
        read = lambda r: (r[9:10], int.from_bytes(r[4:9], "big") & (1 << 36) - 1)
    elif re.match(r"ETL(8|9)G", name):
        length, wide, high, at = 8199, 128, 127, 60 if name.startswith("ETL8") else 64
        read = lambda r: (bytes(b | 0x80 for b in r[2:4]), int.from_bytes(r[0:2], "big"))
    else:
        return
    raw = path.read_bytes()
    if not raw or len(raw) % length:
        print(f"  skipped {path.name}: not a whole number of records")
        return
    two_bytes, soft = length == 8199, name[3] in "47"
    for start in range(0, len(raw), length):
        record = raw[start: start + length]
        code, writer = read(record)
        try:
            kana = unicodedata.normalize("NFKC", code.decode("euc_jp" if two_bytes else "shift_jis"))
        except UnicodeDecodeError:
            continue
        # ETL4 and ETL7 are hiragana, but are filed under katakana codes.
        kana = hiragana(kana) if soft else kana
        packed = np.frombuffer(record, np.uint8, wide * high // 2, at)
        grey = np.stack([packed >> 4, packed & 15], 1).reshape(high, wide) * 17
        yield kana, writer, grey


def font_pictures(archive):
    names = [n for n in archive.namelist() if re.search(r"/(hiragana|katakana)/[^/]+\.jpeg$", n)]
    fonts = sorted({n.split("/")[-1].split("_", 1)[1].rsplit("_daku", 1)[0] for n in names})
    for name in names:
        romaji, rest = name.split("/")[-1].split("_", 1)
        kana = FONT_KANA[romaji]
        kana = katakana(kana) if "/katakana/" in name else kana
        picture = cv2.imdecode(np.frombuffer(archive.read(name), np.uint8), cv2.IMREAD_GRAYSCALE)
        yield kana, fonts.index(rest.rsplit("_daku", 1)[0]), picture


def omniglot_strokes(archive):
    """(kana, drawer, strokes) for each drawing, with y pointing down."""
    for name in archive.namelist():
        found = re.fullmatch(r"strokes_background/Japanese_\((\w+)\)/character(\d+)/\d+_(\d+)\.txt", name)
        if not found:
            continue
        strokes = [[]]
        for row in archive.read(name).decode().split("\n"):
            if row.strip() == "BREAK":
                strokes.append([])
            elif "," in row:
                x, y, _ = row.split(",")
                strokes[-1].append((float(x), -float(y)))
        yield OMNIGLOT_KANA[found[1]][int(found[2]) - 1], int(found[3]), [np.array(s) for s in strokes if s]


def omniglot_pictures(archive):
    for kana, drawer, strokes in omniglot_strokes(archive):
        low = np.min([s.min(0) for s in strokes], 0)
        side = max(np.max([s.max(0) for s in strokes], 0) - low)
        picture = np.zeros((200, 200), np.uint8)
        # As thick, for its size, as the line that render() draws.
        for stroke in strokes:
            line = np.round((stroke - low) / side * 160 + 20).astype(np.int32)
            cv2.polylines(picture, [line], False, 255, round(160 * 2 * PEN / (SIZE - 2 * MARGIN)), cv2.LINE_AA)
        # Twice the number, so that drawers 5, 10, 15 and 20 are kept out.
        yield kana, drawer * 2, picture


def evenly(stroke, count):
    """The same line as `count` points at equal distances."""
    steps = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(stroke, axis=0), axis=1))])
    at = np.linspace(0, steps[-1], count)
    return np.stack([np.interp(at, steps, stroke[:, i]) for i in (0, 1)], 1)


def people(archive, path):
    """Saves the drawings as strokes too, so that training can bend each stroke by itself.

    Each is moved to where the app draws that kana. か also becomes が, with the app's
    own ゛, because almost nobody in the set wrote one.
    """
    labels, points, real = load_strokes()
    points, real = points.numpy(), real.numpy()
    most, count = points.shape[1:3]
    marked = {unicodedata.normalize("NFD", kana): kana for kana in labels}
    saved, used, answers, drawers = [], [], [], []
    for kana, drawer, strokes in omniglot_strokes(archive):
        if kana not in labels:
            continue
        for label in filter(None, (kana, marked.get(kana + "\u3099"), marked.get(kana + "\u309a"))):
            i = labels.index(label)
            marks = 0 if label == kana else 2 if label == marked.get(kana + "\u3099") else 1
            template = points[i][real[i]].reshape(-1, count, 2)
            base, extra = template[: len(template) - marks], template[len(template) - marks:]
            if len(strokes) + marks > most:
                continue
            low, high = base.min((0, 1)), base.max((0, 1))
            mine = np.concatenate(strokes)
            left, right = mine.min(0), mine.max(0)
            scale = max(high - low) / max(max(right - left), 1e-3)
            moved = [evenly((s - (left + right) / 2) * scale + (low + high) / 2, count) for s in strokes]
            drawing = np.zeros((most, count, 2), np.float32)
            drawing[: len(strokes) + marks] = np.stack([*moved, *extra])
            saved.append(drawing)
            used.append(np.arange(most) < len(strokes) + marks)
            answers.append(i)
            drawers.append(drawer)
    np.savez(path, points=np.stack(saved), real=np.stack(used), answers=np.array(answers), drawers=np.array(drawers))
    print(f"people: {len(saved):,} drawings as strokes")


def google_pictures(folder, labels):
    for number, name in enumerate(GOOGLE_FONTS, 1):
        path = folder / f"{name.split('/')[1]}.ttf"
        if not path.exists():
            with urllib.request.urlopen(f"{GOOGLE}{name}.ttf") as answer:
                path.write_bytes(answer.read())
        font = ImageFont.truetype(str(path), 100)
        blank = font.getmask("\uffff").getbbox()
        for kana in labels:
            if font.getmask(kana).getbbox() in (None, blank):
                continue
            picture = Image.new("L", (180, 180))
            ImageDraw.Draw(picture).text((90, 90), kana, 255, font, anchor="mm")
            yield kana, number, np.array(picture)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--etl", type=Path, default=HERE / "etl", help="folder with the unzipped ETL files")
    parser.add_argument("--fonts", type=Path, default=HERE / "fonts.zip")
    parser.add_argument("--google", type=Path, default=HERE / "google-fonts")
    parser.add_argument("--omniglot", type=Path, default=HERE / "omniglot.zip")
    args = parser.parse_args()
    labels = json.loads((HERE / "strokes.json").read_text(encoding="utf-8"))["labels"]
    place = {kana: i for i, kana in enumerate(labels)}
    rng = np.random.default_rng(0)
    pictures, answers, sources, kept_out, names = [], [], [], [], []

    def add(name, items):
        before = len(pictures)
        for kana, writer, grey in items:
            if kana not in place or (ink := crop(grey, name.startswith("ETL"))) is None:
                continue
            versions = [(kana, ink)]
            if name in REAL and rng.random() < 0.5:
                if kana in VOICED:
                    versions.append((VOICED[kana], add_marks(ink, False, rng)))
                if kana in HALF_VOICED:
                    versions.append((HALF_VOICED[kana], add_marks(ink, True, rng)))
            for number, (label, drawn) in enumerate(versions):
                pictures.append(fit(drawn))
                answers.append(place[label])
                # Letters with marks we drew ourselves never count as real in the score.
                sources.append(len(names) + (100 if number else 0))
                kept_out.append(writer % 10 == 0)
        names.append(name)
        print(f"{name}: {len(pictures) - before:,} pictures", flush=True)

    if not args.fonts.exists():
        print("Downloading the handwriting fonts (21 MB)")
        with urllib.request.urlopen(FONTS) as answer:
            args.fonts.write_bytes(answer.read())
    with zipfile.ZipFile(io.BytesIO(args.fonts.read_bytes())) as archive:
        add("fonts", font_pictures(archive))
    args.google.mkdir(exist_ok=True)
    add("google", google_pictures(args.google, labels))
    if not args.omniglot.exists():
        print("Downloading Omniglot (29 MB)")
        with urllib.request.urlopen(OMNIGLOT) as answer:
            args.omniglot.write_bytes(answer.read())
    with zipfile.ZipFile(args.omniglot) as archive:
        add("omniglot", omniglot_pictures(archive))
        people(archive, HERE / "people.npz")
    files = [p for p in sorted(args.etl.rglob("*")) if p.is_file() and re.match(r"ETL\d", p.name.upper())
             and not re.search(r"INFO|\.(ZIP|TXT|HTM|HTML|PDF)$", p.name.upper())]
    for group in sorted({re.match(r"ETL\d", p.name.upper()).group() for p in files}):
        add(group, (item for p in files if p.name.upper().startswith(group) for item in etl_records(p)))
    if not files:
        print(f"No ETL files in {args.etl}. Training goes on without them.")

    pictures, answers, kept_out = np.stack(pictures), np.array(answers, np.int64), np.array(kept_out)
    np.savez(HERE / "photos.npz", pictures=pictures, answers=answers, sources=np.array(sources, np.int64),
             kept_out=kept_out, names=np.array(names))
    print(f"Saved {len(pictures):,} pictures, {kept_out.sum():,} of them kept out of training")

    # Look at this before training: a wrong label or a dirty scan is easy to see.
    rows = []
    for i in rng.choice(len(labels), 16, replace=False):
        mine = np.flatnonzero(answers == i)
        row = [pictures[j] for j in rng.choice(mine, min(20, len(mine)), replace=False)] if len(mine) else []
        rows.append(np.hstack(row + [np.zeros((SIZE, SIZE), np.uint8)] * (20 - len(row))))
    cv2.imwrite(str(HERE / "photos.png"), np.vstack(rows))
    print("Check photos.png: every row should show one kana")


if __name__ == "__main__":
    main()

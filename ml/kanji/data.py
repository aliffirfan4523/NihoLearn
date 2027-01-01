"""Makes endless "handwritten" kanji, with the kana reader's own drawing code.

The kana folder's data.py does the drawing and bending. This file only decides how much
bending a kanji can take, and how large the picture is.
"""

import importlib.util
import json
import sys
from pathlib import Path

import numpy as np
import torch

HERE = Path(__file__).parent
KANA = HERE.parent / "kana"


def borrow(name):
    """A module from ml/kana. Both folders have a data.py, so each needs its own name."""
    spec = importlib.util.spec_from_file_location(f"kana_{name}", KANA / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


kana = borrow("data")
SIZE = 64  # kanji have up to 29 strokes, which run together in the kana reader's 48 x 48


def load_renderer():
    """The Rust renderer when it has been built, else the PyTorch one."""
    # rust.py says `from data import ...` and means the kana one.
    mine = sys.modules.get("data")
    sys.modules["data"] = kana
    try:
        fast = borrow("rust").load()
    finally:
        if mine is None:
            del sys.modules["data"]
        else:
            sys.modules["data"] = mine
    return fast or kana.render, bool(fast)


def load_strokes(levels=None, path=HERE / "strokes.json"):
    """labels, levels, points [kanji, stroke, point, xy] and which strokes are real."""
    data = json.loads(path.read_text(encoding="utf-8"))
    use = [i for i, level in enumerate(data["levels"]) if not levels or level in levels]
    strokes = [data["strokes"][i] for i in use]
    most, count = max(map(len, strokes)), len(strokes[0][0])
    points = torch.zeros(len(use), most, count, 2)
    real = torch.zeros(len(use), most, dtype=torch.bool)
    for i, mine in enumerate(strokes):
        points[i, : len(mine)] = torch.tensor(mine)
        real[i, : len(mine)] = True
    return [data["labels"][i] for i in use], [data["levels"][i] for i in use], points, real


def make_batch(points, real, answers, render, bend=1.0):
    """Pictures of the kanji in `answers`."""
    used = real[answers]
    # Strokes sit closer together in a busy kanji, so a slip has to be smaller to stay readable.
    strokes = used.sum(1).float()
    strength = bend * (6 / strokes).sqrt().clamp(0.45, 1)[:, None, None, None]
    # Nothing past the busiest kanji of this batch needs work.
    most = int(strokes.max())
    used = used[:, :most]
    letters = kana.humanise(points[answers][:, :most], used, strength)
    pen = kana.PEN * (0.7 + 0.8 * torch.rand(len(answers), device=points.device))
    return render(letters, used, pen, SIZE)


class Fonts:
    """Pictures from fonts.py, bent a little differently every time."""

    def __init__(self, path, labels, device):
        saved = np.load(path)
        place = {kanji: i for i, kanji in enumerate(labels)}
        answers = np.array([place.get(kanji, -1) for kanji in saved["kanji"]])
        use = answers >= 0
        self.pictures = torch.from_numpy(saved["pictures"][use]).to(device)
        self.answers = torch.from_numpy(answers[use]).to(device)

    def __len__(self):
        return len(self.answers)

    def batch(self, size):
        pick = torch.randint(len(self), (size,), device=self.answers.device)
        return kana.distort(self.pictures[pick, None].float() / 255), self.answers[pick]

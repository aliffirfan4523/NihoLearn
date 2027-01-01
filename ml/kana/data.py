"""Makes endless "handwritten" kana from the app's stroke data.

Every batch is new: nothing is stored on disk, and there are no worker processes
to trip over on Windows.
"""

import json
import math
from pathlib import Path

import torch
import torch.nn.functional as F

SIZE = 48  # the picture is SIZE x SIZE. Same number in lib/recognise/render.ts
MARGIN = 5  # empty pixels around the letter. Same number in lib/recognise/render.ts
PEN = 1.25  # half the line width, in pixels. Same number in lib/recognise/render.ts

# The sets in photos.npz that people wrote by hand. The others are fonts.
REAL = {"omniglot", "ETL1", "ETL4", "ETL5", "ETL6", "ETL7", "ETL8", "ETL9"}


def load_strokes(path=Path(__file__).with_name("strokes.json")):
    """labels, points [kana, stroke, point, xy] and which strokes are real [kana, stroke]."""
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    most = max(len(s) for s in data["strokes"])
    count = len(data["strokes"][0][0])
    points = torch.zeros(len(data["labels"]), most, count, 2)
    real = torch.zeros(len(data["labels"]), most, dtype=torch.bool)
    for i, strokes in enumerate(data["strokes"]):
        points[i, : len(strokes)] = torch.tensor(strokes)
        real[i, : len(strokes)] = True
    return data["labels"], points, real


def render(points, real, pen=PEN, size=SIZE):
    """Strokes to pictures [batch, 1, size, size], 1 where there is ink.

    lib/recognise/render.ts and render-rs do the same sum. Change all three or none:
    the model only understands pictures drawn the way it was trained on.
    """
    batch = len(points)
    far = ~real[:, :, None, None]
    low = points.masked_fill(far, math.inf).amin((1, 2))
    high = points.masked_fill(far, -math.inf).amax((1, 2))
    scale = (size - 2 * MARGIN) / (high - low).amax(1).clamp(min=1e-3)
    points = (points - ((low + high) / 2)[:, None, None]) * scale[:, None, None, None] + size / 2

    start = points[:, :, :-1].reshape(batch, -1, 1, 2)
    along = points[:, :, 1:].reshape(batch, -1, 1, 2) - start
    centres = torch.arange(size, device=points.device) + 0.5
    pixels = torch.stack(torch.meshgrid(centres, centres, indexing="xy"), -1).reshape(1, 1, -1, 2)
    offset = pixels - start
    t = ((offset * along).sum(-1) / (along * along).sum(-1).clamp(min=1e-9)).clamp(0, 1)
    gap = (offset - t[..., None] * along).square().sum(-1)
    hidden = (~real)[:, :, None].expand(-1, -1, points.shape[2] - 1).reshape(batch, -1, 1)
    nearest = gap.masked_fill(hidden, math.inf).amin(1).sqrt()
    pen = torch.as_tensor(pen, device=points.device, dtype=points.dtype).reshape(-1, 1)
    return (pen + 0.5 - nearest).clamp(0, 1).reshape(batch, 1, size, size)


def humanise(points, real, strength=1):
    """Turns neat model letters into hurried ones. Units are KanjiVG's 109 x 109 box."""
    batch, strokes, count, _ = points.shape
    device = points.device

    def rand(*shape):
        return torch.rand(*shape, device=device) * 2 - 1

    # Some people write neatly, others do not.
    level = (0.4 + 1.2 * torch.rand(batch, 1, 1, 1, device=device)) * strength

    # Start late or stop early, or run on a little past the end.
    begin = rand(batch, strokes, 1) * 0.07 * level[..., 0]
    end = 1 + rand(batch, strokes, 1) * 0.09 * level[..., 0]
    at = (begin + (end - begin) * torch.linspace(0, 1, count, device=device)) * (count - 1)
    left = at.floor().clamp(0, count - 2).long()
    part = (at - left)[..., None]
    pick = left[..., None].expand(-1, -1, -1, 2)
    points = points.gather(2, pick) * (1 - part) + points.gather(2, pick + 1) * part

    # Each stroke lands a bit off, a bit too big or small, a bit tilted.
    middle = points.mean(2, keepdim=True)
    size = 1 + rand(batch, strokes, 1, 2) * 0.16 * level
    turn = rand(batch, strokes, 1, 1) * 0.16 * level
    local = (points - middle) * size
    x, y = local[..., :1], local[..., 1:]
    local = torch.cat([x * turn.cos() - y * turn.sin(), x * turn.sin() + y * turn.cos()], -1)
    points = middle + local + rand(batch, strokes, 1, 2) * 4.5 * level

    # A slow wobble along the line: noise at 5 places, smoothed in between.
    wobble = torch.randn(batch * strokes, 2, 5, device=device)
    wobble = F.interpolate(wobble, size=count, mode="linear", align_corners=True)
    points = points + wobble.reshape(batch, strokes, 2, count).transpose(2, 3) * 1.5 * level

    # Quick hands round off corners.
    if torch.rand(()) < 0.6:
        inner = (points[:, :, :-2] + 2 * points[:, :, 1:-1] + points[:, :, 2:]) / 4
        points = torch.cat([points[:, :, :1], inner, points[:, :, -1:]], 2)

    # Bend the whole letter, so that its parts grow and shrink together.
    for _ in range(2):
        wave = rand(batch, 1, 1, 2) * 0.045
        phase = rand(batch, 1, 1, 2) * math.pi
        bend = torch.sin((points * wave).sum(-1, keepdim=True) + phase)
        points = points + bend * 5 * level

    # Some people start and end their lines with a small hook, which is not a ゛.
    hooked = torch.rand(batch, 1, 1, device=device) < 0.2
    for end in (0, -1):
        this = (hooked & (torch.rand(batch, strokes, 1, device=device) < 0.7)).float()
        away = rand(batch, strokes, 2)
        away = away / away.norm(dim=-1, keepdim=True).clamp(min=0.1)
        reach = 3 + 6 * torch.rand(batch, strokes, 1, device=device)
        points = points.clone()
        points[:, :, end] += this * away * reach

    # Slant, tilt and stretch the whole letter.
    centre = points - 54.5
    turn = rand(batch, 1, 1, 1) * 0.17
    slant = rand(batch, 1, 1, 1) * 0.28
    x = centre[..., :1] * (1 + rand(batch, 1, 1, 1) * 0.22)
    y = centre[..., 1:] * (1 + rand(batch, 1, 1, 1) * 0.22)
    x = x + slant * y
    points = torch.cat([x * turn.cos() - y * turn.sin(), x * turn.sin() + y * turn.cos()], -1)

    # Sometimes the pen does not leave the paper between two strokes that nearly meet.
    if strokes > 1:
        hop = (points[:, 1:, :1] - points[:, :-1, -1:]).norm(dim=-1, keepdim=True)
        drag = (torch.rand(batch, strokes - 1, 1, 1, device=device) < 0.12) & (hop < 45)
        drag = drag & real[:, 1:, None, None]
        joined = torch.cat([points[:, :-1, -1:], points[:, 1:, 1:]], 2)
        points = torch.cat([points[:, :1], torch.where(drag, joined, points[:, 1:])], 1)
    return points


class People:
    """Strokes that real people drew, from photos.py."""

    def __init__(self, path, device, kept_out=(5, 10, 15, 20)):
        import numpy as np

        saved = np.load(path)
        use = np.flatnonzero(~np.isin(saved["drawers"], kept_out))
        use = use[np.argsort(saved["answers"][use], kind="stable")]
        self.points = torch.from_numpy(saved["points"][use]).to(device)
        self.real = torch.from_numpy(saved["real"][use]).to(device)
        answers = torch.from_numpy(saved["answers"][use]).to(device)
        classes = int(answers.max()) + 1
        self.count = torch.bincount(answers, minlength=classes)
        self.first = self.count.cumsum(0) - self.count

    def draw(self, answers):
        """A drawing of each kana, and which of them have one at all."""
        have = answers < len(self.count)
        kana = answers.clamp(max=len(self.count) - 1)
        have = have & (self.count[kana] > 0)

        def anyone():
            spin = (torch.rand(len(kana), device=kana.device) * self.count[kana]).long()
            return (self.first[kana] + spin).clamp(max=len(self.points) - 1)

        # One person's letter, with some strokes swapped for another's where the two
        # wrote that stroke in about the same place.
        one, two = anyone(), anyone()
        mine, theirs = self.points[one], self.points[two]
        apart = (mine - theirs).norm(dim=-1).mean(-1)
        swap = (apart < 18) & self.real[one] & self.real[two] & (torch.rand_like(apart) < 0.5)
        return torch.where(swap[..., None, None], theirs, mine), self.real[one], have


def make_batch(points, real, size, render=render, people=None, share=0.5):
    """Pictures and their answers. `points` and `real` decide the device."""
    answers = torch.randint(len(points), (size,), device=points.device)
    letters, used, strength = points[answers], real[answers], 1
    if people:
        drawn, theirs, have = people.draw(answers)
        have = have & (torch.rand(size, device=points.device) < share)
        letters = torch.where(have[:, None, None, None], drawn, letters)
        used = torch.where(have[:, None], theirs, used)
        # People's letters are untidy already.
        strength = torch.where(have, 0.5, 1.0)[:, None, None, None]
    pen = PEN * (0.7 + 0.8 * torch.rand(size, device=points.device))
    return render(humanise(letters, used, strength), used, pen), answers


class Photos:
    """Real handwriting from photos.py, bent and thickened a little differently every time."""

    def __init__(self, path, device):
        import numpy as np

        saved = np.load(path)
        use = ~saved["kept_out"]
        self.pictures = torch.from_numpy(saved["pictures"][use]).to(device)
        self.answers = torch.from_numpy(saved["answers"][use]).to(device)
        # Every kana comes up equally often. Within one, a big set counts more than a
        # small one, but only by its square root, or 1,400 scans would drown 50 fonts.
        # People's own writing counts three times as much as a font.
        group = saved["answers"][use] * 1000 + saved["sources"][use]
        groups, where, count = np.unique(group, return_inverse=True, return_counts=True)
        people = np.isin(saved["names"][groups % 100], list(REAL))
        share = np.sqrt(count) * np.where(people, 3, 1)
        total = np.bincount(groups // 1000, weights=share)
        chance = (share / total[groups // 1000] / count)[where]
        self.reach = torch.from_numpy(np.cumsum(chance) / chance.sum()).to(device)

    def __len__(self):
        return len(self.answers)

    def batch(self, size):
        spin = torch.rand(size, device=self.reach.device, dtype=self.reach.dtype)
        pick = torch.searchsorted(self.reach, spin).clamp(max=len(self) - 1)
        return distort(self.pictures[pick, None].float() / 255), self.answers[pick]


def distort(pictures):
    """Tilts, stretches, bends and thickens pictures, then fits the ink in the square again."""
    batch, size, device = len(pictures), pictures.shape[-1], pictures.device

    def rand(*shape):
        return torch.rand(*shape, device=device) * 2 - 1

    # Thicker or thinner lines.
    wide = F.max_pool2d(pictures, 3, 1, 1)
    thin = -F.max_pool2d(-pictures, 3, 1, 1)
    much = rand(batch, 1, 1, 1)
    pictures = pictures + much.clamp(min=0) * 0.8 * (wide - pictures) + (-much).clamp(min=0) * 0.3 * (thin - pictures)

    # Where each new pixel looks in the old picture, from -1 to 1.
    line = (torch.arange(size, device=device) + 0.5) * 2 / size - 1
    grid = torch.stack(torch.meshgrid(line, line, indexing="xy"), -1)[None].expand(batch, -1, -1, -1)
    turn, slant = rand(batch, 1, 1) * 0.14, rand(batch, 1, 1) * 0.2
    x = grid[..., 0] * (1 + rand(batch, 1, 1) * 0.15) + slant * grid[..., 1]
    y = grid[..., 1] * (1 + rand(batch, 1, 1) * 0.15)
    grid = torch.stack([x * turn.cos() - y * turn.sin(), x * turn.sin() + y * turn.cos()], -1) * 1.25
    bend = F.interpolate(rand(batch, 2, 4, 4) * 0.13, size=size, mode="bicubic", align_corners=True)
    grid = grid + bend.permute(0, 2, 3, 1)
    moved = F.grid_sample(pictures, grid, align_corners=False)

    # Fit the ink like render() does.
    ink = moved[:, 0] > 0.4
    ends = []
    for side in (ink.any(1), ink.any(2)):
        first = side.float().argmax(1)
        last = size - side.flip(1).float().argmax(1)
        ends.append((first, last))
    low = torch.stack([first for first, _ in ends], -1) * 2 / size - 1
    high = torch.stack([last for _, last in ends], -1) * 2 / size - 1
    room = (size - 2 * MARGIN + 2) / size
    zoom = ((high - low).amax(1) / 2 / room).clamp(min=0.2)
    again = torch.stack(torch.meshgrid(line, line, indexing="xy"), -1)[None] * zoom[:, None, None, None]
    fitted = F.grid_sample(moved, again + ((low + high) / 2)[:, None, None], align_corners=False)
    # Sampling twice blurs the line, so bring back its edge.
    return ((fitted - 0.5) * 1.6 + 0.5).clamp(0, 1)

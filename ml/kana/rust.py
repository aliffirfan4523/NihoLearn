"""Uses the Rust renderer in render-rs when it has been built:

    cargo build --release --manifest-path ml/kana/render-rs/Cargo.toml
"""

import ctypes
import sys
from pathlib import Path

import numpy as np
import torch

from data import MARGIN, PEN, SIZE

NAME = {"win32": "kana_render.dll", "darwin": "libkana_render.dylib"}.get(sys.platform, "libkana_render.so")
PATH = Path(__file__).parent / "render-rs" / "target" / "release" / NAME


def load():
    """A drop-in for data.render that works on CPU tensors, or None when it is not built."""
    if not PATH.exists():
        return None
    draw = ctypes.CDLL(str(PATH)).render_batch
    pointer, size_t = ctypes.c_void_p, ctypes.c_size_t
    draw.argtypes = [pointer, pointer, pointer, size_t, size_t, size_t, ctypes.c_float, size_t, pointer]
    draw.restype = None

    def render(points, real, pen=PEN, size=SIZE):
        batch, strokes, count, _ = points.shape
        points = np.ascontiguousarray(points.numpy(), np.float32)
        real = np.ascontiguousarray(real.numpy(), np.uint8)
        pens = np.ascontiguousarray(np.broadcast_to(np.asarray(pen, np.float32), (batch,)))
        pictures = np.empty((batch, 1, size, size), np.float32)
        draw(points.ctypes.data, real.ctypes.data, pens.ctypes.data, batch, strokes, count,
             MARGIN, size, pictures.ctypes.data)
        return torch.from_numpy(pictures)

    return render


if __name__ == "__main__":
    import time

    from data import humanise, load_strokes, render as slow

    fast = load()
    if fast is None:
        raise SystemExit(f"Not built yet: {PATH}")
    _, points, real = load_strokes()
    points = humanise(points, real)
    pens = PEN * (0.7 + 0.8 * torch.rand(len(points)))
    gap = (slow(points, real, pens) - fast(points, real, pens)).abs().max().item()
    assert gap < 1e-3, f"The Rust and Python pictures differ by {gap}"
    began = time.perf_counter()
    for _ in range(20):
        fast(points, real, pens)
    print(f"Same pictures as Python (largest gap {gap:.1e}), "
          f"{(time.perf_counter() - began) / 20 * 1000:.1f} ms for {len(points)} letters")

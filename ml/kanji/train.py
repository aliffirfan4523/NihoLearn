"""Trains the kanji recogniser and exports it for the browser.

    npx tsx ml/kanji/export-strokes.ts   # once
    python ml/kanji/fonts.py             # once
    python ml/kanji/train.py

Writes public/models/kanji.onnx, public/models/kanji.json and ml/kanji/kanji.pt.
"""

import argparse
import json
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

from data import HERE, SIZE, Fonts, load_renderer, load_strokes, make_batch
from model import KanjiNet

PUBLIC = HERE.parent.parent / "public" / "models"


def export(model, labels, pictures, folder):
    import onnxruntime

    folder.mkdir(parents=True, exist_ok=True)
    path = folder / "kanji.onnx"
    model, pictures = model.cpu().eval(), pictures.cpu()
    torch.onnx.export(
        model, (pictures[:1],), path, input_names=["pictures"], output_names=["scores"],
        dynamic_axes={"pictures": {0: "batch"}, "scores": {0: "batch"}},
        opset_version=17, dynamo=False,
    )
    (folder / "kanji.json").write_text(json.dumps({"labels": labels}, ensure_ascii=False), encoding="utf-8")

    # The exported file must answer exactly like the model it came from.
    with torch.no_grad():
        expected = model(pictures).numpy()
    session = onnxruntime.InferenceSession(str(path), providers=["CPUExecutionProvider"])
    got = session.run(None, {"pictures": pictures.numpy()})[0]
    assert np.allclose(got, expected, atol=1e-3), "The ONNX file does not match the PyTorch model"
    print(f"Exported {path} ({path.stat().st_size / 1e6:.2f} MB), and it matches PyTorch")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--steps", type=int, default=20000)
    parser.add_argument("--batch", type=int, default=512)
    parser.add_argument("--lr", type=float, default=3e-3)
    parser.add_argument("--width", type=int, default=32)
    parser.add_argument("--fonts", type=float, default=0.3, help="share of each batch that comes from fonts")
    parser.add_argument("--bend", type=float, default=1.0, help="how untidy the drawn kanji are")
    parser.add_argument("--levels", nargs="*", help="only these levels, such as n5 n4")
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--out", type=Path, default=PUBLIC, help="folder for the exported model")
    args = parser.parse_args()

    torch.manual_seed(args.seed)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Training on {torch.cuda.get_device_name() if device == 'cuda' else 'the CPU (slow)'}")
    labels, _, points, real = load_strokes(args.levels)
    render, fast = load_renderer()
    if not fast:
        points, real = points.to(device), real.to(device)
    print(f"Drawing kanji with {'Rust' if fast else 'PyTorch'}")
    fonts = Fonts(HERE / "fonts.npz", labels, device) if args.fonts else None
    from_fonts = round(args.batch * args.fonts)
    model = KanjiNet(len(labels), args.width).to(device)
    print(f"{len(labels):,} kanji, {len(fonts) if fonts else 0:,} font pictures, "
          f"{sum(p.numel() for p in model.parameters()):,} parameters")
    optimiser = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.02)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, args.lr, total_steps=args.steps, pct_start=0.15)

    began, right, seen = time.time(), 0, 0
    for step in range(1, args.steps + 1):
        answers = torch.randint(len(labels), (args.batch - from_fonts,), device=points.device)
        pictures = make_batch(points, real, answers, render, args.bend)
        pictures, answers = pictures.to(device), answers.to(device)
        if from_fonts:
            more, theirs = fonts.batch(from_fonts)
            pictures, answers = torch.cat([pictures, more]), torch.cat([answers, theirs])
        with torch.autocast(device, torch.bfloat16, enabled=device == "cuda"):
            scores = model(pictures)
        loss = F.cross_entropy(scores.float(), answers, label_smoothing=0.05)
        optimiser.zero_grad(set_to_none=True)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 5)
        optimiser.step()
        schedule.step()
        right += (scores.argmax(1) == answers).sum()
        seen += args.batch
        if step % 100 == 0 or step == args.steps:
            spent = time.time() - began
            print(f"step {step}/{args.steps}  loss {loss.item():.3f}  right {right.item() / seen:.1%}  "
                  f"{spent / step * (args.steps - step) / 60:.1f} min left", flush=True)
            right, seen = 0, 0

    torch.save({"labels": labels, "width": args.width, "model": model.state_dict()}, HERE / "kanji.pt")
    neat = render(points[:64], real[:64], size=SIZE)
    export(model, labels, neat, args.out)


if __name__ == "__main__":
    main()

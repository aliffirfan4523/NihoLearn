"""Trains the kana recogniser and exports it for the browser.

    python ml/kana/photos.py   # once, to collect real handwriting
    python ml/kana/train.py

Writes public/models/kana.onnx, public/models/kana.json and ml/kana/kana.pt.
"""

import argparse
import json
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

import rust
from data import People, Photos, load_strokes, make_batch, render
from model import KanaNet

HERE = Path(__file__).parent
PUBLIC = HERE.parent.parent / "public" / "models"


def export(model, labels, points, real):
    import onnxruntime

    PUBLIC.mkdir(parents=True, exist_ok=True)
    path = PUBLIC / "kana.onnx"
    model = model.cpu().eval()
    pictures = render(points.cpu(), real.cpu())
    torch.onnx.export(
        model, (pictures[:1],), path, input_names=["pictures"], output_names=["scores"],
        dynamic_axes={"pictures": {0: "batch"}, "scores": {0: "batch"}},
        opset_version=17, dynamo=False,
    )
    (PUBLIC / "kana.json").write_text(json.dumps({"labels": labels}, ensure_ascii=False), encoding="utf-8")

    # The exported file must answer exactly like the model it came from.
    with torch.no_grad():
        expected = model(pictures).numpy()
    session = onnxruntime.InferenceSession(str(path), providers=["CPUExecutionProvider"])
    got = session.run(None, {"pictures": pictures.numpy()})[0]
    assert np.allclose(got, expected, atol=1e-3), "The ONNX file does not match the PyTorch model"
    print(f"Exported {path} ({path.stat().st_size / 1e6:.2f} MB), and it matches PyTorch")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--steps", type=int, default=6000)
    parser.add_argument("--batch", type=int, default=256)
    parser.add_argument("--lr", type=float, default=3e-3)
    parser.add_argument("--width", type=int, default=24, help="24 is about 1.2 MB, 32 about 2 MB")
    parser.add_argument("--photos", type=float, default=0.5, help="share of each batch that is real handwriting")
    parser.add_argument("--people", type=float, default=0.6, help="share of the drawn letters that start from a real person's strokes")
    parser.add_argument("--seed", type=int, default=0)
    args = parser.parse_args()

    torch.manual_seed(args.seed)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Training on {torch.cuda.get_device_name() if device == 'cuda' else 'the CPU (slow)'}")

    labels, points, real = load_strokes()
    fast = rust.load()
    if fast is None:
        points, real = points.to(device), real.to(device)
    print(f"Drawing letters with {'Rust' if fast else 'PyTorch'}")
    photos = Photos(HERE / "photos.npz", device) if args.photos and (HERE / "photos.npz").exists() else None
    from_photos = round(args.batch * args.photos) if photos else 0
    print(f"{len(photos):,} real pictures" if photos else "No real pictures: run photos.py first to use them")
    # Strokes are drawn where the letters are: on the CPU for Rust, else on the GPU.
    people = People(HERE / "people.npz", points.device) if args.people and (HERE / "people.npz").exists() else None
    print(f"{len(people.points):,} real drawings as strokes" if people else "No real strokes: run photos.py first to use them")
    model = KanaNet(len(labels), args.width).to(device)
    print(f"{len(labels)} kana, {sum(p.numel() for p in model.parameters()):,} parameters")
    optimiser = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.02)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, args.lr, total_steps=args.steps, pct_start=0.15)

    began, right, seen = time.time(), 0, 0
    for step in range(1, args.steps + 1):
        pictures, answers = make_batch(points, real, args.batch - from_photos, fast or render, people, args.people)
        pictures, answers = pictures.to(device), answers.to(device)
        if from_photos:
            more, theirs = photos.batch(from_photos)
            pictures, answers = torch.cat([pictures, more]), torch.cat([answers, theirs])
        scores = model(pictures)
        loss = F.cross_entropy(scores, answers, label_smoothing=0.05)
        optimiser.zero_grad(set_to_none=True)
        loss.backward()
        optimiser.step()
        schedule.step()
        right += (scores.argmax(1) == answers).sum()
        seen += args.batch
        if step % 100 == 0 or step == args.steps:
            spent = time.time() - began
            left = spent / step * (args.steps - step)
            print(f"step {step}/{args.steps}  loss {loss.item():.3f}  right {right.item() / seen:.1%}  "
                  f"{left / 60:.1f} min left", flush=True)
            right, seen = 0, 0

    torch.save({"labels": labels, "model": model.state_dict()}, HERE / "kana.pt")
    export(model, labels, points, real)


if __name__ == "__main__":
    main()

"""Makes the exported models four times smaller, by keeping each weight in 8 bits instead of 32.

    python ml/kana/shrink.py

Changes public/models/kana.onnx and public/models/kanji.onnx in place. Run evaluate.py
again afterwards: the scores should stay within a letter or two.
"""

from pathlib import Path

import onnx
from onnxruntime.quantization import QuantType, quantize_dynamic

PUBLIC = Path(__file__).parent.parent.parent / "public" / "models"

for name in ("kana", "kanji"):
    path = PUBLIC / f"{name}.onnx"
    if not path.exists():
        continue
    if any(node.op_type == "ConvInteger" for node in onnx.load(path).graph.node):
        print(f"{name}: small already")
        continue
    before = path.stat().st_size
    small = path.with_suffix(".small")
    quantize_dynamic(path, small, weight_type=QuantType.QUInt8)
    small.replace(path)
    print(f"{name}: {before / 1e6:.2f} MB to {path.stat().st_size / 1e6:.2f} MB")

"""Records the listening questions to public/exam/<id>.mp3 with the Kokoro voices.

Needs: pip install kokoro-onnx "misaki[ja]" pyopenjtalk-plus soundfile, ffmpeg, and the two model files from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

  npx tsx scripts/exam-scripts.ts > /tmp/scripts.json
  python scripts/make-exam-audio.py /tmp/scripts.json <model folder> [--readings]

--readings only prints how each line will be read, to check before recording.
"""
import json
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pyopenjtalk

VOICES = {"n": "jf_nezumi", "f": "jf_alpha", "m": "jm_kumo"}
# Words the reader gets wrong, written so that it reads them right.
SPOKEN = {
    "通ってから": "とおってから",
    "移住する方が": "移住するかたが",
    "挙げる方が": "挙げるかたが",
    "お急ぎの方": "お急ぎのかた",
    "拭いたら": "ふいたら",
    "何時まで開いて": "何時まであいて",
    "初めての方は": "初めてのかたは",
    "思っている方が多い": "思っているかたが多い",
    "お持ちの方は": "お持ちのかたは",
    "下の階の方が": "下の階のかたが",
    "言う方もいますが": "言うかたもいますが",
    "がっかりする方が": "がっかりするかたが",
    "いらっしゃった方の": "いらっしゃったかたの",
    "一度来た方に": "一度来たかたに",
    "値段の札": "値段のふだ",
}
OUT = Path(__file__).parent.parent / "public" / "exam"


def spoken(text: str) -> str:
    for word, reading in SPOKEN.items():
        text = text.replace(word, reading)
    return text


class Words:
    """Splits text into words for misaki with Open JTalk, so the recording says what --readings printed."""

    def __call__(self, text: str) -> list[SimpleNamespace]:
        return [
            SimpleNamespace(surface=word["string"], feature=SimpleNamespace(pron=word["string"] if word["pron"] in "、？！" else word["pron"].replace("’", ""), kana=None), is_unk=False, char_type=6)
            for word in pyopenjtalk.run_frontend(text)
        ]


def main() -> None:
    items = json.loads(Path(sys.argv[1]).read_text())
    if "--readings" in sys.argv:
        for item in items:
            print(item["id"])
            for line in item["lines"]:
                print(f'  {line["who"]} {line["text"]}\n    {pyopenjtalk.g2p(spoken(line["text"]), kana=True)}')
        return

    from kokoro_onnx import Kokoro
    from misaki import ja

    models = Path(sys.argv[2])
    kokoro = Kokoro(str(models / "kokoro-v1.0.int8.onnx"), str(models / "voices-v1.0.bin"))
    to_phonemes = ja.JAG2P()
    to_phonemes.tagger = Words()
    OUT.mkdir(parents=True, exist_ok=True)
    for item in items:
        pieces = []
        for line in item["lines"]:
            audio, rate = kokoro.create(to_phonemes(spoken(line["text"])), voice=VOICES[line["who"]], speed=0.9, is_phonemes=True)
            pieces += [audio, np.zeros(int(rate * 0.6), dtype=np.float32)]
        sound = np.concatenate(pieces).astype(np.float32)
        command = ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "48k", str(OUT / f'{item["id"]}.mp3')]
        subprocess.run(command, input=sound.tobytes(), check=True)
        print(item["id"], round(len(sound) / rate, 1), "s", flush=True)


if __name__ == "__main__":
    main()

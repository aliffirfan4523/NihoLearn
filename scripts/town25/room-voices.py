"""Records the lines of rooms, shops, stations and streets that had only the device's voice.

  python scripts/town25/room-voices.py                  records what is missing
  python scripts/town25/room-voices.py check some.json  listens to those (a list like ["voices/town/r/…mp3"]) and redoes bad ones

Reads room-lines.json (who says what, in whose voice, first-visited places first) and writes
public/voices/town/r/<voice>/<name>.mp3, then lib/town25/room-voices.json, which main.ts reads.
The lines were gathered by playing every room in the built town. Recordings that exist are kept.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "voices"))
from act import GOOD, HERE as VOICES, PUBLIC, RATE, Ear, Program, cast, script, write  # noqa: E402
from moods import mood  # noqa: E402

ROOT = HERE.parents[1]
MANIFEST = ROOT / "lib" / "town25" / "room-voices.json"
# Those with no voice yet.
NEW = {"tama": {"voice": "8歳くらいの明るい子猫のような女の子。高くてかわいい、元気な声", "mood": "cheerful, curious", "pitch": [240, 400]}}


def name(text: str) -> str:
    """The same short name as nameOfLine(spokenLine(text)) in lib/voices/recording.ts."""
    import unicodedata

    text = "".join(unicodedata.normalize("NFC", text).split())
    units = text.encode("utf-16-le")
    h1, h2 = 0xDEADBEEF, 0x41C6CE57
    mul = lambda a, b: (a * b) & 0xFFFFFFFF
    for i in range(0, len(units), 2):
        code = units[i] | units[i + 1] << 8
        h1, h2 = mul(h1 ^ code, 2654435761), mul(h2 ^ code, 1597334677)
    h1 = mul(h1 ^ h1 >> 16, 2246822507) ^ mul(h2 ^ h2 >> 13, 3266489909)
    h2 = mul(h2 ^ h2 >> 16, 2246822507) ^ mul(h1 ^ h1 >> 13, 3266489909)
    n, out = 4294967296 * (2097151 & h2) + h1, ""
    while True:
        n, d = divmod(n, 36)
        out = "0123456789abcdefghijklmnopqrstuvwxyz"[d] + out
        if not n:
            return out


def file_of(line: dict) -> Path:
    return PUBLIC / "voices" / "town" / "r" / line["voice"] / f"{name(line['ja'])}.mp3"


def manifest(lines: list[dict]) -> None:
    """Who and what → whose voice, for every line that has its recording."""
    out: dict[str, set[str]] = {}
    for line in lines:
        if file_of(line).exists():
            out.setdefault(line["voice"], set()).add(name(f"{line['who']}|{line['ja']}") + ":" + name(line["ja"]))
    MANIFEST.write_text(json.dumps({voice: " ".join(sorted(keys)) for voice, keys in sorted(out.items())}, indent=0) + "\n")


def record(program: Program, people: dict, line: dict, seed: int):
    before, after = mood(line["voice"], line["ja"], people[line["voice"]]["mood"])
    return program.say(before + script(line["ja"]) + after, line["voice"], seed=seed, steps=16)


def people_of(lines: list[dict]) -> dict:
    street = json.loads((VOICES / "people.json").read_text())
    return {l["voice"]: NEW.get(l["voice"]) or street.get(l["voice"]) or {"mood": "friendly, natural"} for l in lines}


def check(wanted: set[str]) -> None:
    """Listens to recordings with a speech recogniser and makes again what it hears as something else."""
    lines = list({file_of(l): l for l in json.loads((HERE / "room-lines.json").read_text())}.values())
    lines = [l for l in lines if str(file_of(l).relative_to(PUBLIC)) in wanted and file_of(l).exists()]
    people, ear = people_of(lines), Ear()
    program = Program("irodori-tts-v5", sorted({l["voice"] for l in lines}))
    doubtful = 0
    for at in range(0, len(lines), 7):
        group = lines[at : at + 7]
        sounds = [np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(file_of(l)), "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-"], capture_output=True, check=True).stdout, np.float32) for l in group]
        for line, sound, ok in zip(group, sounds, ear.hears_all(sounds, [{"say": l["ja"], "reading": l["ja"]} for l in group])):
            if ok:
                continue
            best = (ear.hears(sound, line["ja"], line["ja"])[0], None)
            for seed in (2, 3):
                if best[0] >= GOOD:
                    break
                again = record(program, people, line, seed)
                close = ear.hears(again, line["ja"], line["ja"])[0]
                if close > best[0]:
                    best = (close, again)
            if best[1] is not None:
                write(best[1], file_of(line))
            if best[0] < 0.6:
                doubtful += 1
                print("?", line["voice"], line["ja"], f"{best[0]:.2f}", flush=True)
        print(min(at + 7, len(lines)), "of", len(lines), "checked,", doubtful, "doubtful", flush=True)
    program.process.kill()


def main() -> None:
    if sys.argv[1:2] == ["check"]:
        return check(set(json.loads(Path(sys.argv[2]).read_text())))
    lines = json.loads((HERE / "room-lines.json").read_text())
    todo, seen = [], set()
    for line in lines:
        file = file_of(line)
        if file in seen:
            continue
        seen.add(file)
        if not file.exists():
            todo.append(line)
    print(len(todo), "to record", flush=True)
    if todo:
        people = people_of(lines)
        cast(people, {l["voice"] for l in todo})
        program = Program("irodori-tts-v5", sorted({l["voice"] for l in todo}))
        for done, line in enumerate(todo):
            try:
                write(record(program, people, line, 1), file_of(line))
            except Exception as error:  # one bad line must not end a night's work
                print("!", line["ja"], error, flush=True)
            if done % 25 == 0:
                print(done, "of", len(todo), flush=True)
                manifest(lines)
        program.process.kill()
    manifest(lines)


if __name__ == "__main__":
    main()

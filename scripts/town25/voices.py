"""Records what the town's new characters say, with the same voice program as the street (see scripts/voices/act.py).

  npm run build:town && node scripts/town25/folk.mjs /tmp/folk.json
  python scripts/town25/voices.py /tmp/folk.json

Each voice is made from the character's description once and kept in scripts/voices/people/. Recordings that exist are
kept: delete one to have it made again. They are written to public/voices/town/<id>/<line number>.mp3.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "voices"))
from act import GOOD, PUBLIC, TRIES, Ear, Program, cast, script, write  # noqa: E402
from moods import mood  # noqa: E402


def pitch(voice: str) -> list[int]:
    """Roughly how high the voice should be, from its description."""
    age = re.search(r"(\d+)(歳|代)", voice)
    if age and int(age[1]) <= 12 and ("男の子" in voice or "女の子" in voice):
        return [230, 420]
    return [170, 300] if re.search("女性|舞妓|おばさん|おばちゃん|女の子", voice) else [85, 180]


def main() -> None:
    folk = json.loads(Path(sys.argv[1]).read_text())
    people = {f["id"]: {"voice": f["voice"], "mood": "friendly, cheerful", "pitch": pitch(f["voice"])} for f in folk}
    todo = [(f["id"], i, say) for f in folk for i, say in enumerate(f["lines"]) if not (PUBLIC / "voices" / "town" / f["id"] / f"{i}.mp3").exists()]
    print(len(todo), "to record", flush=True)
    if not todo:
        return
    cast(people, {who for who, _, _ in todo})
    ear = Ear()
    program = Program("irodori-tts-v5", sorted({who for who, _, _ in todo}))
    doubtful = []
    for done, (who, i, say) in enumerate(todo):
        before, after = mood(who, say, people[who]["mood"])
        best = (-1.0, "", None)
        for seed in range(1, TRIES + 1):
            sound = program.say(before + script(say) + after, who, seed=seed, steps=24)
            close, heard = ear.hears(sound, say, say)
            if close > best[0]:
                best = (close, heard, sound)
            if close >= GOOD:
                break
        write(best[2], PUBLIC / "voices" / "town" / who / f"{i}.mp3")
        if best[0] < GOOD:
            doubtful.append(f"{who}\t{say}\t{best[1]}\t{best[0]:.2f}")
        print(done + 1, "of", len(todo), who, i, f"{best[0]:.2f}", flush=True)
    program.process.kill()
    print("heard differently:", *doubtful or ["none"], sep="\n")


if __name__ == "__main__":
    main()

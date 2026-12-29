"""Records the letters, words and sentences of lines.ts with VOICEVOX, in every voice a learner can pick, to public/voices/<who>/<name>.mp3.

Needs: ffmpeg, pip install numpy requests, and the free VOICEVOX engine (https://voicevox.hiroshiba.jp), which runs on this machine:
  docker run -d --network host voicevox/voicevox_engine:cpu-latest --host 127.0.0.1 --port 50021

  npx tsx scripts/voices/lines.ts > /tmp/lines.json
  python scripts/voices/record.py /tmp/lines.json --readings       lists lines that would be read wrong, records nothing
  python scripts/voices/record.py /tmp/lines.json [--ports 50021,50022] [--only sora,cul]

The people on the street are recorded by act.py.
Recordings that exist are kept. Delete one, or change its line, to make it again; files no line uses any more are listed.
Every speaker has to be named on the sources page. Read a speaker's own terms before adding one: some do not allow games.
"""
import argparse
import json
import queue
import re
import subprocess
import threading
from pathlib import Path

import numpy as np
import requests

PUBLIC = Path(__file__).parents[2] / "public"

# Lines VOICEVOX reads wrong, with what it should be given instead. In its own notation (katakana with ' after the
# stressed sound and / between phrases) when it starts with "kana:".
FIXES: dict[str, str] = json.loads((Path(__file__).parent / "fixes.json").read_text())

VOWEL = {vowel: set(row) for vowel, row in {
    "ア": "アカガサザタダナハバパマヤラワャァ", "イ": "イキギシジチヂニヒビピミリィ", "ウ": "ウクグスズツヅヌフブプムユルュゥヴ",
    "エ": "エケゲセゼテデネヘベペメレェ", "オ": "オコゴソゾトドノホボポモヨロヲョォ"}.items()}


def sounds(kana: str) -> str:
    """Kana as it is heard, so that two spellings of one sound compare equal."""
    text = re.sub(r"[^ァ-ヴー]", "", "".join(chr(ord(c) + 96) if "ぁ" <= c <= "ゖ" else c for c in kana))
    # Particles: は, へ and を. Which は is a particle is not looked at, so ハ and ワ count as one.
    text = text.translate(str.maketrans("ヲヅヂハヘ", "オズジワエ"))
    out = ""
    for char in text:
        last = next((vowel for vowel, row in VOWEL.items() if out and out[-1] in row), None)
        if char == "ー" and last:
            char = last
        elif char == "ウ" and last == "オ":
            char = "オ"
        elif char == "イ" and last == "エ":
            char = "エ"
        out += char
    return out


def said(text: str, letters: str) -> int:
    return sum(text.count(letter) for letter in letters)


def particles(line: dict, letter: str) -> int:
    """は in the usual spelling is nearly always the particle. A word in kana, such as はい, starts a sentence or follows a comma."""
    return len(re.findall(rf"(?<=[^、。！？]){letter}", line["say"]))


class Engine:
    def __init__(self, port: int):
        self.base = f"http://127.0.0.1:{port}"
        self.session = requests.Session()
        self.session.trust_env = False

    def post(self, path: str, body=None, **params):
        answer = self.session.post(self.base + path, params=params, json=body, timeout=120)
        answer.raise_for_status()
        return answer

    def query(self, line: dict, style: int) -> dict:
        given = FIXES.get(line["text"], line["say"])
        if given.startswith("letter:"):
            given = "kana:" + "".join(chr(ord(c) + 96) if "ぁ" <= c <= "ゖ" else c for c in given[7:]).replace("ヲ", "オ").replace("ヅ", "ズ").replace("ヂ", "ジ") + "'"
        if given.startswith("kana:"):
            result = self.post("/audio_query", text="あ", speaker=style).json()
            result["accent_phrases"] = self.post("/accent_phrases", text=given[5:], speaker=style, is_kana="true").json()
            result["kana"] = given[5:]
            return result
        result = self.post("/audio_query", text=given, speaker=style).json()
        # The usual spelling was read another way than the app shows it: go by the kana.
        if line["text"] not in FIXES and sounds(result["kana"]) != sounds(line["reading"]):
            by_kana = self.post("/audio_query", text=line["reading"], speaker=style).json()
            if sounds(by_kana["kana"]) == sounds(line["reading"]):
                return by_kana | {"byKana": result["kana"]}
        return result


# A letter or a very short word, said at the usual speed, lasts about a tenth of a second: a phone plays that as a click.
SHORT = 3  # moras
SHORT_SPEED, LEAD = 0.95, 0.2
LEAST = 18  # hundredths of a second of sound, at least
RATE = 24000


def moras(query: dict) -> list[dict]:
    return [mora for phrase in query["accent_phrases"] for mora in phrase["moras"]]


def lengthen(query: dict) -> dict:
    """Says a short line clearly enough to tell its sounds apart, with a moment of quiet before it for the phone to wake.

    A letter on its own gets hardly any consonant from VOICEVOX, so that な is heard as ば: each one gets a least length."""
    said_moras = moras(query)
    for mora in said_moras:
        if mora["consonant_length"]:
            mora["consonant_length"] = 0.09 if mora["consonant"] in ("n", "m", "ny", "my") else max(mora["consonant_length"], 0.055)
        if mora["vowel"] != "cl":  # っ is a silence already.
            mora["vowel_length"] = 0.22 if len(said_moras) == 1 else max(mora["vowel_length"], 0.14)
    return query | {"speedScale": SHORT_SPEED, "prePhonemeLength": LEAD, "postPhonemeLength": 0.2}


def finish(sound: bytes, query: dict, target: float = 0.15) -> bytes:
    """Fades out the faint tail after the last vowel, which is heard as a moan, and gives a short line the same
    loudness as the others: loudnorm needs three seconds of sound to measure it. Returns 32-bit samples."""
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"], input=sound, capture_output=True, check=True).stdout
    samples = np.frombuffer(pcm, np.float32).copy()
    frame, fade = RATE // 100, RATE // 25
    loudness = np.array([np.sqrt(np.mean(samples[at : at + frame] ** 2)) for at in range(0, len(samples) - frame + 1, frame)])
    # The tail is looked for only from the last vowel on, so that a quiet second mora is never cut off.
    said_moras = moras(query)
    pauses = sum(phrase["pause_mora"]["vowel_length"] for phrase in query["accent_phrases"] if phrase.get("pause_mora"))
    before = LEAD + pauses + sum((mora["consonant_length"] or 0) + mora["vowel_length"] for mora in said_moras) - said_moras[-1]["vowel_length"]
    vowel = loudness[int(before / SHORT_SPEED * 100) :]
    top = int(vowel.argmax())
    low = np.flatnonzero(vowel[top:] < vowel[top] * 0.35)
    end = (len(loudness) - len(vowel) + top + (low[0] if len(low) else len(vowel) - top)) * frame
    # A voice that dies away quickly would be cut to a click again.
    onset = int(np.argmax(loudness > loudness.max() * 0.05))
    end = max(end, (onset + LEAST) * frame)
    samples = samples[: end + fade]
    samples[-fade:] *= np.linspace(1, 0, len(samples[-fade:]))
    voiced = np.sqrt(np.mean(loudness[loudness > loudness.max() * 0.1] ** 2))
    samples *= min(target / voiced, 0.79 / np.abs(samples).max())
    return np.concatenate([samples, np.zeros(RATE // 10, np.float32)]).astype(np.float32).tobytes()


def record(engine: Engine, line: dict, voice: dict, only_short: bool = False) -> None:
    query = engine.query(line, voice["style"])
    query.pop("byKana", None)
    query |= {"pitchScale": voice["pitch"], "speedScale": voice["speed"], "prePhonemeLength": 0.05, "postPhonemeLength": 0.1}
    short = len(moras(query)) <= SHORT
    if only_short and not short:
        return
    if short:
        query = lengthen(query)
    sound = engine.post("/synthesis", query, speaker=voice["style"]).content
    file = PUBLIC / line["file"].lstrip("/")
    file.parent.mkdir(parents=True, exist_ok=True)
    # All voices equally loud.
    if short:
        source, sound, filters, rate = ["-f", "f32le", "-ar", str(RATE), "-ac", "1"], finish(sound, query), [], "48k"
    else:
        source, filters, rate = [], ["-af", "loudnorm=I=-18:TP=-2:LRA=11"], "32k"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *source, "-i", "-", *filters, "-ar", str(RATE), "-ac", "1", "-b:a", rate, "-map_metadata", "-1", str(file)], input=sound, check=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("lines", type=Path)
    parser.add_argument("--ports", default="50021")
    parser.add_argument("--only")
    parser.add_argument("--readings", action="store_true")
    parser.add_argument("--short", action="store_true", help="make the short lines again, over what is there")
    options = parser.parse_args()
    everyone = json.loads(options.lines.read_text())
    cast = {name: who for name, who in everyone.items() if who["voice"]}
    ports = [int(port) for port in options.ports.split(",")]

    if options.readings:
        engine = Engine(ports[0])
        seen: dict[str, dict] = {}
        for who in cast.values():
            for line in who["lines"]:
                seen.setdefault(line["text"], line)
        for line in seen.values():
            query = engine.query(line, 13)
            if sounds(query["kana"]) != sounds(line["reading"]):
                print("WRONG ", line["text"], "|", line["say"], "|", line["reading"], "|", query["kana"])
            elif query["kana"].replace("ー", "").count("ワ") > said(line["reading"], "わワ") + particles(line, "は") or query["kana"][:1] in "ワエ" and line["reading"][0] in "はへハヘ":
                print("は/へ   ", line["text"], "|", line["say"], "|", query["kana"])
            elif "byKana" in query:
                print("BY KANA", line["text"], "|", line["say"], "|", query["byKana"], "|", query["kana"])
        return

    work: queue.Queue = queue.Queue()
    for name, who in cast.items():
        if options.only and name not in options.only.split(","):
            continue
        for line in who["lines"]:
            there = (PUBLIC / line["file"].lstrip("/")).exists()
            if (there and len(line["reading"]) <= 2 * SHORT) if options.short else not there:
                work.put((line, who["voice"]))
    print(work.qsize(), "to record", flush=True)

    failed: list[str] = []

    def run(port: int) -> None:
        engine = Engine(port)
        while True:
            try:
                line, voice = work.get_nowait()
            except queue.Empty:
                return
            try:
                record(engine, line, voice, options.short)
            except Exception as error:  # Carry on, and say at the end what is missing.
                failed.append(f"{line['text']}: {error}")

    threads = [threading.Thread(target=run, args=(port,)) for port in ports]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    used = {line["file"] for who in everyone.values() for line in who["lines"]}
    left = [str(file) for file in (PUBLIC / "voices").rglob("*.mp3") if "/" + str(file.relative_to(PUBLIC)) not in used]
    print("failed:", *failed or ["none"], sep="\n")
    print("no longer used:", *left or ["none"], sep="\n")


if __name__ == "__main__":
    main()

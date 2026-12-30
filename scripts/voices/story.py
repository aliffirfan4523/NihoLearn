"""Records every line of every story in the narrator's voice, to public/voices/story/<name>.mp3, with Irodori-TTS.

Needs what act.py needs.

  npx tsx scripts/voices/story-lines.ts > /tmp/story.json
  python scripts/voices/story.py /tmp/story.json [--report /tmp/story.jsonl]

Two at once are about twice as fast on four cores: give each half the lines and two threads, --part 0/2 --threads 2.

The voice is people/narrator.voice.gguf: keep it, or the narrator sounds different. A line is made again with another
seed when the speech recogniser hears something else, or the sound is muffled, too high or low, or of an odd length.
What never came out right is listed at the end: listen to those yourself. Recordings that exist are kept.
"""
import argparse
import difflib
import json
import re
import subprocess
from pathlib import Path

import numpy as np

from act import RATE, Ear, Program, full

PUBLIC = Path(__file__).parents[2] / "public"
STYLE = "[calm, gentle]"
# Words the program is given in kana, because their kanji could be read another way (a dictionary often does).
IN_KANA = {
    "何", "何か", "何も", "何もかも", "何もしない", "何一つ", "明日", "昨日", "今日", "市場", "他", "角", "家", "日", "空", "間", "分", "方", "札",
    "年", "年月", "米", "一日", "一晩で", "一晩中", "一袋", "三階", "三十階", "十分", "十分も", "下足札", "日の光", "最中に", "開いた",
    "開いてた", "開いてる", "開きます", "入れない", "出そうにも", "描いて", "知らぬが仏", "来た",
}
# The recogniser writes these in kanji, which the dictionary that turns it back into kana reads another way.
AS_SAID = {"私": "わたし", "明日": "あした", "昨日": "きのう", "今日": "きょう", "日本": "にほん"}
# How close what is heard has to be: less is tried again, and what stays under DOUBT is listed.
SURE, DOUBT = 0.94, 0.88
# Seconds of silence between lines that are listened to together.
GAP = 0.4


def said(line: dict) -> str:
    text = "".join(reading if written in IN_KANA else written for written, reading in line["tokens"])
    return re.sub(r"[「」『』\s]", "", text)


def reading(line: dict) -> str:
    return "".join(read for _, read in line["tokens"])


def pitch(sound: np.ndarray) -> float:
    """Middle pitch in Hz of the voiced parts, by autocorrelation."""
    found = []
    for at in range(0, len(sound) - 2048, 1024):
        piece = sound[at : at + 2048]
        if np.sqrt(np.mean(piece**2)) < 0.02:
            continue
        piece = piece - piece.mean()
        spectrum = np.fft.rfft(piece, 4096)
        same = np.fft.irfft(np.abs(spectrum) ** 2)[:1024]
        low, high = RATE // 450, RATE // 60
        lag = low + int(np.argmax(same[low:high]))
        if same[lag] > 0.45 * same[0]:
            found.append(RATE / lag)
    return float(np.median(found)) if found else 0.0


def voiced_seconds(sound: np.ndarray) -> float:
    """From the first sound to the last."""
    loud = np.flatnonzero(np.abs(sound) > 0.01)
    return float(loud[-1] - loud[0]) / RATE if len(loud) else 0.0


def odd(ear: Ear, sound: np.ndarray, line: dict) -> list[str]:
    """What is wrong with the sound itself. The narrator's own pitch is about 220 Hz."""
    faults = []
    if len(sound) < 4096 or not full(sound):
        faults.append("muffled")
    hertz = pitch(sound)
    if hertz and not 170 <= hertz <= 320:
        faults.append(f"pitch {hertz:.0f}")
    sounds = max(len(kana(ear, reading(line))), 1)
    seconds = voiced_seconds(sound)
    if seconds > 1.6 + 0.3 * sounds or seconds < 0.085 * sounds:
        faults.append(f"{seconds:.1f}s for {sounds} sounds")
    return faults


def kana(ear: Ear, text: str) -> str:
    for kanji, word in AS_SAID.items():
        text = text.replace(kanji, word)
    return ear.kana(text).replace("ワタクシ", "ワタシ")


def closeness(ear: Ear, heard: str, line: dict) -> float:
    got = kana(ear, heard)
    wanted = [kana(ear, text) for text in (line["text"], said(line), reading(line))]
    return max(difflib.SequenceMatcher(None, got, text, autojunk=False).ratio() for text in wanted)


def inside(ear: Ear, heard: str, line: dict) -> float:
    """How close the best stretch of what was heard comes to the line, when several lines were heard at once."""
    got = kana(ear, heard)
    best = 0.0
    for text in (line["text"], said(line), reading(line)):
        wanted = kana(ear, text)
        # A sound more or less than was wanted should cost that sound, not move everything after it.
        for length in range(max(1, len(wanted) - 2), len(wanted) + 3):
            for at in range(max(1, len(got) - length + 1)):
                match = difflib.SequenceMatcher(None, got[at : at + length], wanted, autojunk=False)
                if match.real_quick_ratio() > best:
                    best = max(best, match.ratio())
    return best


def listen(ear: Ear, sounds: list[np.ndarray]) -> str:
    """Writes down several lines at once. With timestamps and short gaps it does not stop partway, as it does otherwise."""
    between = np.zeros(int(RATE * GAP), np.float32)
    audio = np.concatenate([np.zeros(RATE // 2, np.float32)] + [piece for sound in sounds for piece in (sound, between)])
    audio = audio[: len(audio) // 3 * 3].reshape(-1, 3).mean(axis=1)
    parts, _ = ear.model.transcribe(audio, language="ja", beam_size=1, condition_on_previous_text=False)
    return "".join(part.text for part in parts)


def loudness(sound: np.ndarray) -> float:
    """In LUFS. A short line is repeated until there is enough of it to measure."""
    again = np.tile(sound, max(1, int(np.ceil(4 * RATE / max(len(sound), 1)))))
    said_back = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", "ebur128", "-f", "null", "-"],
                               input=again.astype("<f4").tobytes(), capture_output=True, check=True).stderr.decode()
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", said_back)[-1])


def write(sound: np.ndarray, file: Path) -> None:
    """Cuts the silence at both ends, makes every line equally loud without squeezing it, and saves it."""
    trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.1,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.25,areverse"
    trimmed = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", trim, "-f", "f32le", "-"],
                                           input=sound.astype("<f4").tobytes(), capture_output=True, check=True).stdout, "<f4")
    gain = min(-18 - loudness(trimmed), 20)
    file.parent.mkdir(parents=True, exist_ok=True)
    part = file.with_suffix(".part.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.79:level=false",
                    "-ar", "24000", "-ac", "1", "-b:a", "48k", "-map_metadata", "-1", str(part)], input=trimmed.tobytes(), check=True)
    part.rename(file)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("lines", type=Path)
    parser.add_argument("--report", type=Path, default=Path("/tmp/story.jsonl"))
    parser.add_argument("--part", default="0/1", help="K/N records every Nth line, starting at the Kth")
    parser.add_argument("--threads", type=int, default=0)
    options = parser.parse_args()
    lines = json.loads(options.lines.read_text())
    first, of = map(int, options.part.split("/"))
    todo = [line for line in lines[first::of] if not (PUBLIC / line["file"].lstrip("/")).exists()]
    print(len(todo), "of", len(lines), "to record", flush=True)
    ear = Ear(options.threads or 4)
    program = Program("irodori-tts-v5", ["narrator"], options.threads)
    doubtful = []
    done = 0

    def record(text: str, seed: int) -> np.ndarray:
        return program.say(STYLE + text, "narrator", seed=seed, steps=32)

    def keep(line: dict, sound: np.ndarray, close: float, faults: list[str], heard: str, seed: str) -> None:
        nonlocal done
        write(sound, PUBLIC / line["file"].lstrip("/"))
        done += 1
        with options.report.open("a") as report:
            report.write(json.dumps({"file": line["file"], "story": line["story"], "text": line["text"], "said": said(line), "close": round(close, 2), "faults": faults,
                                     "heard": heard, "seed": seed, "pitch": round(pitch(sound)), "seconds": round(voiced_seconds(sound), 2)}, ensure_ascii=False) + "\n")
        if close < DOUBT or faults:
            doubtful.append(line["file"])
            print("?", line["text"], "| heard", heard, f"| {close:.2f}", *faults, flush=True)

    def alone(line: dict, first: np.ndarray) -> None:
        """One line by itself: the first try, then another seed, then all in kana. A sound still at fault gets more seeds."""
        best = None
        tries = [("1", said(line), first), ("2", said(line), None), ("kana 1", reading(line), None), ("3", said(line), None)]
        tries += [(str(seed), said(line), None) for seed in range(4, 12)]
        for at, (seed, text, sound) in enumerate(tries):
            if at >= 4 and best[0][0]:
                break
            if sound is None:
                sound = record(re.sub(r"[「」『』\s]", "", text), int(seed.split()[-1]))
            faults, heard = odd(ear, sound, line), ear.write_down([sound])
            close = closeness(ear, heard, line)
            rank = (not faults, close)
            if best is None or rank > best[0]:
                best = (rank, sound, close, faults, heard, seed)
            if not faults and close >= SURE:
                break
        keep(line, *best[1:])

    def together(group: list[tuple[dict, np.ndarray]]) -> None:
        """Several lines heard at once: one listen takes as long for seven short lines as for one."""
        heard = listen(ear, [sound for _, sound in group])
        for line, sound in group:
            faults, close = odd(ear, sound, line), inside(ear, heard, line)
            if not faults and close >= SURE:
                keep(line, sound, close, faults, "(with others)", "1")
            else:
                alone(line, sound)
        print(f"{done} of {len(todo)} done, {len(doubtful)} doubtful", flush=True)

    group: list[tuple[dict, np.ndarray]] = []
    room = 0.0
    for line in todo:
        sound = record(said(line), 1)
        # The recogniser listens to 30 seconds at a time.
        length = len(sound) / RATE + GAP
        if group and room + length > 28:
            together(group)
            group, room = [], 0.0
        group.append((line, sound))
        room += length
    if group:
        together(group)
    program.process.kill()
    print("finished:", done, "recorded,", len(doubtful), "doubtful", flush=True)


if __name__ == "__main__":
    main()

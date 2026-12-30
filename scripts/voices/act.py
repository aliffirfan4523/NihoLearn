"""Records what everyone on the street says, acted, with Irodori-TTS, to public/voices/people/<who>/<name>.mp3.

Needs ffmpeg, irodori-cpu (https://github.com/nyosegawa/irodori-cpu) on the PATH, about 4 GB for its two models, and
  pip install numpy faster-whisper sudachipy sudachidict_core

  npx tsx scripts/voices/lines.ts > /tmp/lines.json
  python scripts/voices/act.py /tmp/lines.json [--only ken,granny]

people.json says who sounds how. The first time, a voice is made from that description and kept in people/, so that
new lines sound like the old ones. Delete someone's file there, and their recordings, to cast them again.
moods.py says how a line is acted. Each recording is listened to by a speech recogniser and made again with another
seed when it hears something else. What it never heard right is listed at the end: listen to those yourself.
Recordings that exist are kept.
"""
import argparse
import base64
import difflib
import json
import re
import subprocess
from pathlib import Path

import numpy as np

from moods import mood

HERE = Path(__file__).parent
PUBLIC = HERE.parents[1] / "public"
RATE = 48000
TRIES = 6
GOOD = 0.86

# Written in kana, because the kanji have another reading that would fit too.
IN_KANA = {"明日": "あした", "昨日": "きのう", "今日": "きょう", "市場": "いちば", "空は": "そらは", "空、": "そら、", "他": "ほか", "角": "かど", "一日": "いちにち", "何で": "なんで", "生で": "なまで", "通です": "つうです", "辛い": "からい", "上手": "じょうず", "下手": "へた", "大人": "おとな", "描": "か", "家": "いえ", "鮭": "さけ", "日によって": "ひによって", "二十キロ": "にじゅっキロ", "十分": "じゅっぷん", "お腹": "おなか", "後は": "あとは", "麺": "めん", "一人": "ひとり"}
# The other way round: a word of one or two kana is said better as the word it is.
IN_KANJI = {"きを": "木を", "みずを": "水を", "ほんを": "本を", "やまを": "山を", "やまは": "山は", "つきは": "月は", "つきを": "月を", "つちを": "土を", "でんきは": "電気は", "くるまは": "車は", "でんしゃは": "電車は"}
DIGITS = "〇一二三四五六七八九"


def kanji_number(n: int) -> str:
    out = ""
    for unit, name in ((1000, "千"), (100, "百"), (10, "十"), (1, "")):
        digit, n = divmod(n, unit)
        if digit:
            out += (DIGITS[digit] if digit > 1 or unit == 1 else "") + name
    return out


def kana_number(n: int) -> str:
    hundreds = ["", "ひゃく", "にひゃく", "さんびゃく", "よんひゃく", "ごひゃく", "ろっぴゃく", "ななひゃく", "はっぴゃく", "きゅうひゃく"]
    tens = ["", "じゅう", "にじゅう", "さんじゅう", "よんじゅう", "ごじゅう", "ろくじゅう", "ななじゅう", "はちじゅう", "きゅうじゅう"]
    return hundreds[n // 100 % 10] + tens[n // 10 % 10] if n < 1000 else "せん"


PRICES = {kana_number(n) + "えん": n for n in range(10, 1001, 10)}


def price_in(say: str) -> int | None:
    return PRICES.get(re.sub(r"(です)?。?$", "", say))


def script(say: str) -> str:
    """The line as the program should read it."""
    say = re.sub("[「」]", "", say)
    price = price_in(say)
    if price:
        return kanji_number(price) + "円" + ("です。" if "です" in say else "。")
    if re.search("ちょうだい|ください|どこ", say):
        for kana, kanji in IN_KANJI.items():
            say = re.sub(f"^{kana}", kanji, say)
    for kanji, kana in IN_KANA.items():
        say = say.replace(kanji, kana)
    return say


class Program:
    def __init__(self, model: str, voices: list[str], threads: int = 0):
        command = ["irodori-cpu", "worker", model] + (["--threads", str(threads)] if threads else [])
        for who in voices:
            command += ["--add-voice", f"{who}={voice_file(who)}"]
        self.process = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        ready = json.loads(self.process.stdout.readline())
        if ready["type"] != "ready":
            raise SystemExit(ready)

    def say(self, text: str, voice: str = "none", **options) -> np.ndarray:
        self.process.stdin.write(json.dumps({"type": "synthesize", "id": "1", "text": text, "voice": voice} | options, ensure_ascii=False) + "\n")
        self.process.stdin.flush()
        sound = b""
        while True:
            answer = json.loads(self.process.stdout.readline())
            if answer["type"] == "chunk":
                sound += base64.b64decode(answer["pcm"])
            elif answer["type"] == "end":
                return np.frombuffer(sound, "<i2").astype(np.float32) / 32768
            else:
                raise RuntimeError(answer)


def inside(line: str, heard: str) -> bool:
    """Whether the line is somewhere in what was heard, but for a sound or so."""
    spots = range(max(1, len(heard) - len(line) + 1))
    return bool(line) and (line in heard or max(difflib.SequenceMatcher(None, heard[at : at + len(line)], line, autojunk=False).ratio() for at in spots) >= GOOD)


class Ear:
    """Writes down what it hears, and says how close that is to the line."""

    def __init__(self, threads: int = 4):
        from faster_whisper import WhisperModel
        from sudachipy import Dictionary

        self.model = WhisperModel("kotoba-tech/kotoba-whisper-v2.0-faster", device="cpu", compute_type="int8", cpu_threads=threads)
        self.words = Dictionary().tokenizer()

    def kana(self, text: str) -> str:
        text = re.sub(r"\d+", lambda m: kanji_number(int(m[0])) if 0 < int(m[0]) < 10000 else m[0], text)
        read = "".join(word.reading_form() if word.part_of_speech()[0] != "補助記号" else "" for word in self.words.tokenize(text))
        return re.sub(r"[^ァ-ヴ]", "", read.translate(str.maketrans("ヲヅヂハヘ", "オズジワエ")))

    def write_down(self, sounds: list[np.ndarray]) -> str:
        # Very short clips are only understood with some silence around them.
        quiet = np.zeros(RATE // 2, np.float32)
        padded = np.concatenate([quiet] + [piece for sound in sounds for piece in (sound, quiet, quiet)])
        padded = padded[: len(padded) // 3 * 3].reshape(-1, 3).mean(axis=1)
        parts, _ = self.model.transcribe(padded, language="ja", beam_size=1, condition_on_previous_text=False, without_timestamps=True)
        return "".join(part.text for part in parts)

    def hears_all(self, sounds: list[np.ndarray], lines: list[dict]) -> list[bool]:
        """Which of these lines are surely right, listening only once. One time takes as long as one line alone."""
        heard = self.write_down(sounds)
        numbers = set(re.findall(r"\d+", heard.replace(",", "")))
        kana = self.kana(heard)
        return [str(price_in(line["say"])) in numbers if price_in(line["say"]) else any(inside(self.kana(text), kana) for text in (line["say"], script(line["say"]), line["reading"])) for line in lines]

    def hears(self, sound: np.ndarray, say: str, reading: str) -> tuple[float, str]:
        heard = self.write_down([sound])
        price = price_in(say)
        if price:
            number = re.search(r"\d+", heard.replace(",", ""))
            return (1.0 if number and int(number[0]) == price or kanji_number(price) + "円" in heard else 0.0), heard
        # The recogniser writes kanji, whose reading is a guess: any of the three spellings may match.
        return max(difflib.SequenceMatcher(None, self.kana(heard), self.kana(text), autojunk=False).ratio() for text in (say, script(say), reading)), heard


def voice_file(who: str) -> Path:
    return HERE / "people" / f"{who}.voice.gguf"


def write(sound: np.ndarray, file: Path) -> None:
    file.parent.mkdir(parents=True, exist_ok=True)
    # All voices equally loud, without the silence at both ends.
    trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", f"{trim},loudnorm=I=-18:TP=-2:LRA=11", "-ar", "24000", "-ac", "1", "-b:a", "40k", "-map_metadata", "-1", str(file)], input=sound.astype("<f4").tobytes(), check=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("lines", type=Path)
    parser.add_argument("--only")
    options = parser.parse_args()
    people = json.loads((HERE / "people.json").read_text())
    lines = {who: entry["lines"] for who, entry in json.loads(options.lines.read_text()).items() if who in people}
    wanted = {line["file"] for all in lines.values() for line in all}
    todo = [(who, line) for who, all in lines.items() for line in all
            if (not options.only or who in options.only.split(",")) and not (PUBLIC / line["file"].lstrip("/")).exists()]
    print(len(todo), "to record", flush=True)

    cast(people, {who for who, _ in todo})
    ear = Ear()
    doubtful = []
    # Prices are said plainly, so the fast model is good enough for them.
    for model, prices in (("irodori-tts-v5", False), ("irodori-tts-v5-mf", True)):
        part = [(who, line) for who, line in todo if bool(price_in(line["say"])) == prices]
        if not part:
            continue
        program = Program(model, sorted({who for who, _ in part}))
        def record(who: str, line: dict, seed: int) -> np.ndarray:
            before, after = ("[polite, friendly]", "") if prices else mood(who, line["say"], people[who]["mood"])
            return program.say(before + script(line["say"]) + after, who, seed=seed, **({} if prices else {"steps": 24}))

        unsure = []
        for at in range(0, len(part), 7):
            group = part[at : at + 7]
            sounds = [record(who, line, 1) for who, line in group]
            for (who, line), sound, sure in zip(group, sounds, ear.hears_all(sounds, [line for _, line in group])):
                if sure:
                    write(sound, PUBLIC / line["file"].lstrip("/"))
                else:
                    unsure.append((who, line, sound))
            if at % 70 == 0:
                print(model, at, "of", len(part), "unsure", len(unsure), flush=True)
        for who, line, sound in unsure:
            best = (-1.0, "", None)
            for seed in range(1, TRIES + 1):
                if seed > 1:
                    sound = record(who, line, seed)
                close, heard = ear.hears(sound, line["say"], line["reading"])
                if close > best[0]:
                    best = (close, heard, sound)
                if close >= GOOD:
                    break
            write(best[2], PUBLIC / line["file"].lstrip("/"))
            if best[0] < GOOD:
                doubtful.append(f"{who}\t{line['say']}\t{best[1]}\t{best[0]:.2f}\t{line['file']}")
                print("?", doubtful[-1], flush=True)
        program.process.kill()
    print("heard differently:", *doubtful or ["none"], sep="\n")
    left = [str(file) for file in (PUBLIC / "voices" / "people").rglob("*.mp3") if "/" + str(file.relative_to(PUBLIC)) not in wanted]
    print("no longer used:", *left or ["none"], sep="\n")


def full(sound: np.ndarray) -> bool:
    """Whether a voice has its low and high sounds. Some tries come out like a telephone, with nothing above 6,000 Hz or below 300.

    A description that says an actor plays them (俳優が演じる, 息づかいまで聞こえる自然な声) comes out full more often."""
    pieces = sound[: len(sound) // 2048 * 2048].reshape(-1, 2048) * np.hanning(2048)
    power = (np.abs(np.fft.rfft(pieces)) ** 2).sum(axis=0)
    hertz = np.fft.rfftfreq(2048, 1 / RATE)
    share = lambda low, high: power[(hertz >= low) & (hertz < high)].sum() / power.sum()
    return share(6000, 12000) > 0.0005 and share(0, 300) > 0.01


def cast(people: dict, whom: set[str]) -> None:
    """Makes a voice from its description for everyone who has none yet."""
    new = [who for who in people if who in whom and not voice_file(who).exists()]
    if not new:
        return
    import pyworld

    words = "こんにちは。今日は本当にいいお天気ですね。[soft breathy chuckle]さっき、駅の前で小さな猫を見ましたよ。とてもかわいかったなあ。……え、もうこんな時間？そろそろ行かなくちゃ。"
    program = Program("irodori-tts-v5", [])
    for who in new:
        low, high = people[who]["pitch"]
        best = None
        for seed in range(1, 9):
            sound = program.say(f"[{people[who]['mood']}]{words}", voice_caption=people[who]["voice"], seed=seed)
            pitch, _ = pyworld.harvest(sound[::3].astype(np.float64), RATE / 3, f0_floor=60, f0_ceil=600, frame_period=10)
            middle = float(np.median(pitch[pitch > 0]))
            off = abs(np.log2(middle / (low * high) ** 0.5)) + (0 if full(sound) else 10)
            if best is None or off < best[0]:
                best = (off, sound)
            if low <= middle <= high and full(sound):
                break
        sample = HERE / "people" / f"{who}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", str(sample)], input=best[1].astype("<f4").tobytes(), check=True)
        subprocess.run(["irodori-cpu", "voice", str(sample), str(voice_file(who))], check=True, capture_output=True)
        sample.unlink()
    program.process.kill()


if __name__ == "__main__":
    main()

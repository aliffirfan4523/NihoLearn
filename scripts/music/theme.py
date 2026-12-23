"""NihoLearn's theme, "Tama's Walk". Every note and instrument is made here, so nothing is borrowed or licensed.

    python3 scripts/music/theme.py [preview.mp3]

Needs numpy and ffmpeg. Writes public/music/theme.mp3. The song is a circle: notes and echoes that run past the
end are added to the start. The file repeats one second on each side, and the player loops the part between.
"""

import subprocess
import sys
from pathlib import Path

import numpy as np

RATE = 44100
BEAT = 60 / 72
BARS = 24
LENGTH = int(round(BARS * 4 * BEAT * RATE))
PAD = RATE  # lib/music.ts loops from here
rng = np.random.default_rng(7)

NAMES = {"C": 0, "D": 2, "E": 4, "F#": 6, "G": 7, "A": 9, "B": 11}


def freq(note):
    midi = 12 * (int(note[-1]) + 1) + NAMES[note[:-1]]
    return 440 * 2 ** ((midi - 69) / 12)


def times(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def edges(wave, rise=0.005, fall=0.03):
    a, b = int(rise * RATE), int(fall * RATE)
    wave[:a] *= np.linspace(0, 1, a)
    wave[-b:] *= np.linspace(1, 0, b)
    return wave


def koto(f, held):
    """A gently plucked string: few overtones, and no click at the start."""
    t = times(held + 1.4)
    wave = sum(np.sin(2 * np.pi * f * n * t) * np.exp(-t * (1.1 + 1.5 * n)) / n**2.2 for n in range(1, 6))
    return edges(wave, 0.022, 0.4)


def piano(f, held):
    t = times(held + 1.0)
    # Stiff strings, so the overtones run a little sharp. Two strings a hair apart give the shimmer.
    wave = sum(
        np.sin(2 * np.pi * f * d * n * np.sqrt(1 + 0.0003 * n * n) * t) * np.exp(-t * (0.9 + 0.8 * n)) / n**1.9
        for n in range(1, 7)
        for d in (0.9992, 1.0008)
    )
    return edges(wave, 0.012, 0.35)


def violin(f, held):
    t = times(held + 0.2)
    vibrato = 0.005 * np.clip((t - 0.3) * 2, 0, 1) * np.sin(2 * np.pi * 5.4 * t)
    phase = 2 * np.pi * np.cumsum(f * (1 + vibrato)) / RATE
    # A bowed string has every overtone. The wooden body lifts some, and the high ones are turned well down.
    wave = sum(
        np.sin(n * phase) / n**1.3 * (1 + 0.8 * np.exp(-(((f * n - 1000) / 500) ** 2))) / (1 + (f * n / 2800) ** 4)
        for n in range(1, 13)
    )
    swell = 0.8 + 0.2 * np.sin(np.pi * np.clip(t / held, 0, 1))
    return edges(wave * swell, 0.16, 0.22)


def flute(f, held):
    t = times(held + 0.12)
    vibrato = 0.004 * np.clip((t - 0.25) * 3, 0, 1) * np.sin(2 * np.pi * 5.2 * t)
    phase = 2 * np.pi * np.cumsum(f * (1 + vibrato)) / RATE
    wave = np.sin(phase) + 0.12 * np.sin(2 * phase)
    return edges(wave, 0.18, 0.2)


def bass(f, held):
    t = times(held)
    wave = (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 0.9)
    return edges(wave, 0.04, 0.2)


def pad(f, held):
    t = times(held + 0.5)
    wave = sum(np.sin(2 * np.pi * f * d * t) for d in (0.997, 1.0, 1.003)) / 3
    return edges(wave, 0.6, 0.7)


mix = np.zeros((LENGTH, 2))


def place(wave, beat, volume, pan=0.0):
    """pan runs from -1 (left) to 1 (right)."""
    at = (int(round(beat * BEAT * RATE)) + np.arange(len(wave))) % LENGTH
    angle = (pan + 1) * np.pi / 4
    np.add.at(mix[:, 0], at, wave * volume * np.cos(angle))
    np.add.at(mix[:, 1], at, wave * volume * np.sin(angle))


def melody(instrument, start_bar, bars, volume, pan):
    for i, bar in enumerate(bars):
        beat = 0.0
        for part in bar.split(","):
            note, length = part.split()
            length = float(length)
            if note != "-":
                place(instrument(freq(note), length * BEAT), (start_bar + i) * 4 + beat, volume, pan)
            beat += length
        assert beat == 4, f"bar {start_bar + i + 1} has {beat} beats"


# Left hand, then the notes of the chord from low to high.
CHORDS = {
    "G": ("G2", ["G3", "B3", "D4"]),
    "D": ("F#2", ["A3", "D4", "F#4"]),
    "Em": ("E2", ["G3", "B3", "E4"]),
    "C": ("C3", ["G3", "C4", "E4"]),
    "Bm": ("B2", ["B3", "D4", "F#4"]),
    "Am": ("A2", ["A3", "C4", "E4"]),
}
HOME = ["G", "D", "Em", "C", "G", "Am", "C D", "G"]
AWAY = ["C", "D", "Bm", "Em", "C", "Am", "D", "D"]

# Mostly stepping from note to note, in long phrases that rise and settle.
TUNE = [
    "B4 1.5, C5 .5, D5 2",
    "A4 1, D5 1, F#5 1.5, E5 .5",
    "E5 1.5, D5 .5, B4 1, G4 1",
    "C5 1, E5 1, D5 2",
    "B4 1.5, C5 .5, D5 1, G5 1",
    "G5 1, E5 1, C5 1, E5 1",
    "E5 1.5, D5 .5, C5 1, A4 1",
    "B4 1, G4 3",
]
SONG = [
    "E5 1.5, F#5 .5, G5 2",
    "A5 2, F#5 1, D5 1",
    "D5 1.5, E5 .5, F#5 1, B5 1",
    "B5 1.5, A5 .5, G5 2",
    "G5 1, E5 1, G5 1, C6 1",
    "B5 1, A5 1, E5 2",
    "F#5 1, G5 1, A5 1.5, G5 .5",
    "A5 3, D5 .5, A4 .5",
]
UNDER = ["D5 4", "D5 2, A4 2", "B4 4", "G4 2, C5 2", "D5 4", "C5 4", "G4 2, A4 2", "G4 4"]

melody(koto, 0, TUNE, 0.34, -0.2)
melody(violin, 8, SONG, 0.105, 0.2)
melody(koto, 16, TUNE, 0.31, -0.25)
melody(violin, 16, UNDER, 0.055, 0.35)
melody(flute, 20, ["B5 4", "A5 4", "G5 2, F#5 2", "G5 3, - 1"], 0.028, 0.1)

for bar, chord in enumerate(HOME + AWAY + HOME):
    beats = 4 / len(chord.split())
    for half, name in enumerate(chord.split()):
        low, notes = CHORDS[name]
        start = bar * 4 + half * beats
        for note in notes:
            place(pad(freq(note), beats * BEAT), start, 0.012)
        place(bass(freq(low), beats * BEAT), start, 0.11)
        place(piano(freq(low), beats * BEAT), start, 0.09, -0.05)
        # The right hand rolls up and down the chord in even eighths, the first of each beat a little stronger.
        for step in range(int(beats * 2)):
            note = notes[[0, 1, 2, 1][step % 4]]
            place(piano(freq(note), BEAT), start + step / 2, 0.075 if step % 2 == 0 else 0.055, 0.15)

# A small room. Multiplying the spectra wraps the echo round the end of the song.
for side in range(2):
    t = times(1.4)
    room = rng.standard_normal(len(t)) * np.exp(-t * 5)
    room[: int(0.02 * RATE)] = 0
    room = np.convolve(room, np.ones(8) / 8, "same")
    room *= 0.22 / np.sqrt(np.sum(room**2))
    room[0] = 1
    mix[:, side] = np.fft.irfft(np.fft.rfft(mix[:, side]) * np.fft.rfft(room, LENGTH), LENGTH)

mix *= 0.11 / np.sqrt(np.mean(mix**2))
mix = np.tanh(mix / 0.85) * 0.85


def save(path, sound):
    pcm = (sound * 32767).astype("<i2").tobytes()
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "2", "-i", "-", "-b:a", "112k", str(path)],
        input=pcm,
        check=True,
    )


out = Path(__file__).resolve().parents[2] / "public" / "music" / "theme.mp3"
save(out, np.concatenate([mix[-PAD:], mix, mix[:PAD]]))
if len(sys.argv) > 1:
    # Once through and on into the second time, to hear the join.
    tail = mix[: 16 * RATE] * np.clip(np.linspace(3, 0, 16 * RATE), 0, 1)[:, None]
    save(sys.argv[1], np.concatenate([mix, tail]))
print(f"{LENGTH / RATE:.3f} s, peak {np.abs(mix).max():.2f}")

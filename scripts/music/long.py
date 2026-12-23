"""The long version of "Tama's Walk", for listening and for working on in a music program.

    python3 scripts/music/long.py <folder>

Writes to the folder: the whole song as MP3, the notes as a MIDI file with a named track per instrument, and
stems/ with the sound of each instrument alone, all starting at bar 1. The website does not use any of these.
"""

import struct
import subprocess
import sys
from pathlib import Path

import numpy as np

from theme import AWAY, BEAT, HOME, INSTRUMENTS, RATE, SONG, TUNE, UNDER, backing, echoed, freq, notes_of, put, room, save

TEMPO = round(60 / BEAT)

# Two passages that the short loop does not have: the piano sings, then the violin turns to the minor.
PIANO_SONG = [
    "D5 2, B4 1, D5 1",
    "A5 3, F#5 1",
    "G5 2, E5 1, B4 1",
    "E5 3, D5 .5, C5 .5",
    "B4 1, D5 1, G5 2",
    "E5 1.5, D5 .5, C5 2",
    "E5 2, F#5 2",
    "G5 3, - 1",
]
EVENING_CHORDS = ["Em", "C", "G", "D", "Em", "C", "Am", "D"]
EVENING = [
    "B4 2, E5 2",
    "E5 1, D5 1, C5 2",
    "D5 1.5, E5 .5, D5 1, B4 1",
    "A4 3, - 1",
    "B4 1, E5 1, G5 2",
    "G5 1.5, F#5 .5, E5 2",
    "C5 1, E5 1, A5 2",
    "F#5 3, - 1",
]
DESCANT = ["B5 4", "A5 4", "G5 2, F#5 2", "G5 4", "D5 4", "E5 4", "G5 2, F#5 2", "G5 4"]
ENDING = ["B4 1.5, C5 .5, D5 2", "E5 2, C5 2", "A4 1, C5 1, D5 2", "G4 4"]

melody, under = [], []  # (part, note, beat, beats, volume, pan)
bar = 0


def section(chords, *parts, piano_hand=True):
    """Each part is (instrument, bars, volume, pan)."""
    global bar
    under.extend(n for n in backing(chords, bar) if piano_hand or n[0] != "piano right hand")
    for part, bars, volume, pan in parts:
        assert len(bars) == len(chords)
        melody.extend((part, note, beat, beats, volume, pan) for note, beat, beats in notes_of(bars, bar))
    bar += len(chords)


section(["G", "Em", "C", "D"])
section(HOME, ("koto", TUNE, 0.34, -0.2))
section(AWAY, ("violin", SONG, 0.105, 0.2))
section(HOME, ("koto", TUNE, 0.31, -0.25), ("violin", UNDER, 0.055, 0.35))
section(HOME, ("piano right hand", PIANO_SONG, 0.17, 0.0), piano_hand=False)
section(EVENING_CHORDS, ("violin", EVENING, 0.1, 0.2))
section(AWAY, ("violin", SONG, 0.11, 0.25), ("koto", ["G4 2, E4 2", "A4 4", "F#4 4", "G4 4", "E4 4", "C5 4", "A4 4", "D5 4"], 0.2, -0.3))
section(HOME, ("koto", TUNE, 0.33, -0.25), ("violin", UNDER, 0.06, 0.35), ("flute", DESCANT, 0.03, 0.1))
section(["G", "C", "D", "G"], ("koto", ENDING, 0.32, -0.2))

notes = melody + under
length = int(round((bar * 4 * BEAT + 4) * RATE))  # four seconds for the last notes to die away

echoes = list(room())
stems = {}
for part, instrument in INSTRUMENTS.items():
    track = np.zeros((length, 2))
    for p, note, beat, beats, volume, pan in notes:
        if p == part:
            put(track, instrument(freq(note), beats * BEAT), beat, volume, pan)
    stems[part] = echoed(track, echoes)

mix = sum(stems.values())
# One gain for everything, so that the stems together are the mix.
gain = min(0.11 / np.sqrt(np.mean(mix**2)), 0.9 / np.abs(mix).max())

folder = Path(sys.argv[1])
(folder / "stems").mkdir(parents=True, exist_ok=True)
save(folder / "Tama's Walk - long.mp3", mix * gain)
for number, (part, track) in enumerate(stems.items(), 1):
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "2", "-i", "-", str(folder / "stems" / f"{number} {part}.flac")],
        input=(track * gain * 32767).astype("<i2").tobytes(),
        check=True,
    )

# The MIDI file. General MIDI instrument numbers, so that it sounds roughly right before any sounds are chosen.
PROGRAMS = {"koto": 107, "violin": 40, "flute": 73, "pad": 89, "bass": 32, "piano left hand": 0, "piano right hand": 0}
TICKS = 480
NAMES = {"C": 0, "D": 2, "E": 4, "F#": 6, "G": 7, "A": 9, "B": 11}


def number(value):
    """MIDI's way of writing a number of any size."""
    out = [value & 0x7F]
    while value := value >> 7:
        out.append(value & 0x7F | 0x80)
    return bytes(reversed(out))


def chunk(events):
    """events: (tick, order, bytes)."""
    data, last = b"", 0
    for tick, _, message in sorted(events):
        data += number(tick - last) + message
        last = tick
    data += b"\x00\xff\x2f\x00"
    return b"MTrk" + struct.pack(">I", len(data)) + data


def text(kind, words):
    return bytes([0xFF, kind]) + number(len(words)) + words.encode()


tracks = [chunk([(0, 0, text(3, "Tama's Walk")), (0, 1, b"\xff\x51\x03" + (60_000_000 // TEMPO).to_bytes(3, "big")), (0, 2, b"\xff\x58\x04\x04\x02\x18\x08")])]
for channel, (part, program) in enumerate(PROGRAMS.items()):
    events = [(0, 0, text(3, part.capitalize())), (0, 1, bytes([0xC0 | channel, program]))]
    loudest = max(volume for p, *_, volume, _ in notes if p == part)
    for p, note, beat, beats, volume, _ in notes:
        if p != part:
            continue
        pitch = 12 * (int(note[-1]) + 1) + NAMES[note[:-1]]
        start, end = round(beat * TICKS), round((beat + beats) * TICKS)
        events.append((start, 3, bytes([0x90 | channel, pitch, round(92 * volume / loudest)])))
        events.append((end, 2, bytes([0x80 | channel, pitch, 0])))
    tracks.append(chunk(events))
(folder / "Tama's Walk.mid").write_bytes(b"MThd" + struct.pack(">IHHH", 6, 1, len(tracks), TICKS) + b"".join(tracks))

seconds = length / RATE
print(f"{bar} bars at {TEMPO} BPM, {int(seconds // 60)}:{int(seconds % 60):02d}, peak {np.abs(mix * gain).max():.2f}, {len(notes)} notes")

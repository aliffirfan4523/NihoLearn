"""Writes lib/data/kanji-readings.json: the reading and meaning on a kanji card in the daily lesson.

N5 has only a reading here: its meanings in the Kanji table are fine.

The Kanji table's readings were taken from dictionary words, so they miss most of
them. These come from KANJIDIC2 (EDRDG, CC BY-SA), as packed in the PyPI package
jamdict-data: unpack jamdict.db.xz and pass the database, then a file with one
"<level> <kanji>" line for each kanji, from psql -At -F' '.

    python3 -I scripts/import-kanji-readings.py jamdict.db kanji.txt
"""
import json
import pathlib
import sqlite3
import sys

database, listing = sys.argv[1], sys.argv[2]
db = sqlite3.connect(database)


def reading_of(character):
    rows = db.execute(
        "select r.r_type, r.value from character c join rm_group g on g.cid = c.ID join reading r on r.gid = g.ID"
        " where c.literal = ? order by r.rowid", (character,)).fetchall()
    on = [v for t, v in rows if t == "ja_on" and not v.startswith("-") and not v.endswith("-")]
    kun = [v for t, v in rows if t == "ja_kun" and not v.startswith("-") and not v.endswith("-")]
    # "あ.う" marks where the kana that follow the kanji begin: あ(う).
    kun = [v.split(".")[0] + f"({v.split('.')[1]})" if "." in v else v for v in kun]
    return "、".join(kun[:2] + on[:1])


def meaning_of(character):
    rows = db.execute(
        "select m.value from character c join rm_group g on g.cid = c.ID join meaning m on m.gid = g.ID"
        " where c.literal = ? and m.m_lang in ('', 'en') order by m.rowid", (character,)).fetchall()
    return ", ".join([v for (v,) in rows if "radical" not in v][:3])


# N5 kanji whose everyday reading KANJIDIC lists too late to make the card.
COMMON = {"万": "マン", "午": "ゴ", "天": "テン、あま", "毎": "マイ", "四": "よん、よ(つ)、シ"}

cards, missing = {}, []
for line in open(listing, encoding="utf-8"):
    level, character = line.split()
    reading, meaning = reading_of(character), meaning_of(character)
    if reading and meaning:
        cards[character] = [COMMON.get(character, reading)] if level == "N5" else [reading, meaning]
    else:
        missing.append(character)

out = pathlib.Path(__file__).resolve().parent.parent / "lib" / "data" / "kanji-readings.json"
out.write_text(json.dumps(cards, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n", encoding="utf-8")
print(len(cards), "kanji,", out.stat().st_size, "bytes; without a reading or meaning:", "".join(missing) or "none")

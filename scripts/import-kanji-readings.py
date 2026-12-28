"""Writes lib/data/kanji-readings.json, the reading and meaning on a kanji card in the daily lesson,
and lib/data/n5-exam-readings.json for the mock exam, and lib/data/kanji-onkun.json, the on and kun readings scripts/import-kanji.mjs puts in the table.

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

def onkun_of(character):
    """The readings for the Kanji table: on in katakana, kun as the whole word, six of each at most."""
    rows = db.execute(
        "select r.r_type, r.value from character c join rm_group g on g.cid = c.ID join reading r on r.gid = g.ID"
        " where c.literal = ? order by r.rowid", (character,)).fetchall()
    found = []
    for wanted in ("ja_on", "ja_kun"):
        values = [v for t, v in rows if t == wanted]
        whole = [v for v in values if not v.startswith("-") and not v.endswith("-")] or [v.strip("-") for v in values]
        if wanted == "ja_kun":
            # Old units written in katakana (志 as シリング) only confuse a learner.
            whole = [v for v in whole if not all("ァ" <= ch <= "ヶ" or ch in "ー." for ch in v)] or whole
        found.append(list(dict.fromkeys(v.replace(".", "") for v in whole))[:6])
    return found


data = pathlib.Path(__file__).resolve().parent.parent / "lib" / "data"
onkun = {character: onkun_of(character) for level, character in (line.split() for line in open(listing, encoding="utf-8"))}
(data / "kanji-onkun.json").write_text(json.dumps(onkun, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n", encoding="utf-8")

def hiragana(value):
    return "".join(chr(ord(ch) - 0x60) if "ァ" <= ch <= "ヶ" else ch for ch in value if ch not in ".-")


def every_reading(character):
    """Every way the kanji can be read, in hiragana, so the mock exam never marks a true one wrong."""
    values = [v for (v,) in db.execute(
        "select r.value from character c join rm_group g on g.cid = c.ID join reading r on r.gid = g.ID"
        " where c.literal = ? and r.r_type in ('ja_on', 'ja_kun')", (character,))]
    words = db.execute("select k2.text from Kanji k join Kana k2 on k.idseq = k2.idseq where k.text = ?", (character,))
    stems = [v.split(".")[0] for v in values]
    return sorted({hiragana(v) for v in values + stems + [w for (w,) in words]})


# KANJIDIC lists kun first, so these would otherwise ask a rare reading (百 as もも).
ASKED = {"二": "ニ", "三": "サン", "五": "ゴ", "六": "ロク", "八": "ハチ", "九": "キュウ", "百": "ヒャク", "千": "セン",
         "円": "エン", "半": "ハン", "後": "あと", "語": "ゴ"}

# The mock exam's N5 reading questions: the one reading to pick, then every reading that is not wrong.
exam = {c: [ASKED.get(c) or v[0].split("、")[0].replace("(", "").replace(")", ""), every_reading(c)] for c, v in cards.items() if len(v) == 1}
(data / "n5-exam-readings.json").write_text(json.dumps(exam, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n", encoding="utf-8")

out = data / "kanji-readings.json"
out.write_text(json.dumps(cards, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n", encoding="utf-8")
print(len(cards), "kanji,", out.stat().st_size, "bytes; without a reading or meaning:", "".join(missing) or "none")

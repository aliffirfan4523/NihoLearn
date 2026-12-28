# Writes lib/data/other-readings.json: every dictionary reading of the JLPT words that have more than
# one, so a reading quiz never marks a true reading wrong. Needs jamdict-data (JMdict):
#   python3 scripts/import-other-readings.py path/to/jamdict.db path/to/words.txt
# words.txt holds one written word a line, as the Vocabulary table has it.
import json, re, sqlite3, sys

db = sqlite3.connect(sys.argv[1])
query = "select k2.text from Kanji k join Kana k2 on k.idseq = k2.idseq where k.text = ?"
words = sorted({line.split(";")[0].strip() for line in open(sys.argv[2], encoding="utf-8")})
found = {}
for word in words:
    if re.search("[一-龠]", word):
        readings = sorted({reading for (reading,) in db.execute(query, (word,))})
        if len(readings) > 1:
            found[word] = readings
with open("lib/data/other-readings.json", "w", encoding="utf-8") as out:
    json.dump(found, out, ensure_ascii=False, separators=(",", ":"))
    out.write("\n")
print(len(found), "words")

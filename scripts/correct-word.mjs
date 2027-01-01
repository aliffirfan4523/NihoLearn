// Mistakes in the source word list, put right on import (lib/data/word-corrections.json).
import fs from "fs";

const corrections = JSON.parse(fs.readFileSync(new URL("../lib/data/word-corrections.json", import.meta.url), "utf8"));

/** Found by level, word and reading as the source has them: its order, and so the ids, can change. */
export function correctWord(record) {
  return { ...record, ...corrections[`${record.level} ${record.word} ${record.reading}`] };
}

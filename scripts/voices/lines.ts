// Writes every line that gets a recording, for scripts/voices/record.py and act.py:
//   npx tsx scripts/voices/lines.ts > /tmp/lines.json
// Also writes lib/voices/recorded.ts. Needs DATABASE_URL, for the N5 and N4 words and the sentences that are kept in the database. The database is only read.
import { writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { cleanJapaneseText } from "@/lib/audio";
import { kanaMnemonicMap } from "@/lib/data/kana-mnemonics";
import { orderSentences } from "@/lib/everyday/sentences";
import { STAGES } from "@/lib/path/stages";
import { getPoint } from "@/lib/path/points";
import { everydayPoints } from "@/lib/everyday/points";
import { n5Grammar } from "@/lib/data/n5-grammar";
import { talks } from "@/lib/path/talks";
import { messages } from "@/lib/practice/messages";
import { storyLines } from "@/lib/practice/spoken";
import type { StorySentence } from "@/lib/practice/cloze";
import { sayPrice } from "@/lib/practice/till";
import { isWord, lineAudioText, readingOf, storyWords, textOf } from "@/lib/stories/model";
import { stories } from "@/lib/stories/stories";
import { GOODS } from "@/lib/street/goods";
import type { LookId } from "@/lib/street/people-art";
import { readingOf as readingOfThing, ROOM_THINGS } from "@/lib/street/rooms";
import { FURNITURE } from "@/lib/street/tama-house";
import { PLACES, TOWNS } from "@/lib/street/town";
import { NARRATORS, type NarratorId } from "@/lib/voices/cast";
import { markOf, recordingOf, spokenLine, WORDS_APART } from "@/lib/voices/recording";
import people from "./people.json";
import { SPELLING } from "./spelling";
import { linesOf, TENS } from "./street-lines";

/** `say` is what the program is given, `reading` how it has to come out. */
interface Line { file: string; text: string; say: string; reading?: string }


async function narrated(): Promise<Omit<Line, "file">[]> {
  const prisma = new PrismaClient();
  const out: Omit<Line, "file">[] = [];
  const add = (text: string, say = text, reading?: string) => out.push({ text, say, reading });
  const first = (list: string) => list.split(/;\s*/)[0];

  // What a voice says when it is picked in the settings.
  add("はじめまして。", "初めまして。");

  // A letter on its own is said as its name, never as the particle: は is "ha".
  for (const [character, { word, kanji, secondaryWord }] of Object.entries(kanaMnemonicMap)) {
    add(character, `letter:${character}`, character);
    for (const example of [{ word, kanji }, secondaryWord]) if (example) add(example.word, /[一-龯]/.test(example.kanji ?? "") ? example.kanji : example.word, example.word);
  }

  const points = [...n5Grammar, ...everydayPoints, ...STAGES.flatMap(({ patterns }) => patterns.map((id) => getPoint(id)!))];
  for (const { examples } of points) for (const { japanese, reading } of examples) add(japanese, japanese, reading);
  for (const { groups, reading } of orderSentences) add(groups.flat().join(""), undefined, reading);
  for (const message of messages) for (const said of [message.text, message.natural]) add(said.japanese, undefined, said.reading);
  for (const { lines } of talks) for (const { japanese, reading } of lines) add(reading, japanese, reading);
  for (const row of await prisma.shadowingExercise.findMany()) for (const line of JSON.parse(row.lines) as { japanese: string; reading: string }[]) add(line.reading, line.japanese, line.reading);
  for (const row of await prisma.readingStory.findMany()) for (const line of storyLines(JSON.parse(row.sentences) as StorySentence[])) add(line.reading, line.japanese, line.reading);
  for (const row of await prisma.dictationExercise.findMany()) add(row.reading, row.japanese, row.reading);

  for (const story of stories) {
    for (const line of story.lines) add(lineAudioText(line), undefined, line.tokens.map((token) => (isWord(token) ? readingOf(token) : token)).join(""));
    for (const word of storyWords(story)) if (word.kind !== "particle") add(textOf(word), undefined, readingOf(word));
  }

  for (const thing of Object.values(ROOM_THINGS).flat()) add(readingOfThing(thing), thing.reading ? thing.word : undefined, readingOfThing(thing));
  for (const place of PLACES) for (const word of [place.sign, ...(place.fixtures ?? []).map((fixture) => fixture.word)]) add(word);
  for (const { sights } of Object.values(TOWNS)) for (const { word } of sights) add(word);
  for (const { word } of Object.values(GOODS)) add(word);
  for (const { word } of Object.values(FURNITURE)) add(word);
  for (const price of TENS) add(sayPrice(price));

  // Easy words first, so where two words are read alike the easier one gives the stress.
  const words = await prisma.vocabulary.findMany({ where: { level: { in: ["N5", "N4"] } }, orderBy: [{ level: "desc" }, { id: "asc" }] });
  for (const { word, reading } of words) {
    const [spelled, read] = [first(word).replace("～", ""), first(reading)];
    // Some verbs are listed as 運動, read うんどうする.
    add(read, read.endsWith("する") && !spelled.endsWith("する") ? `${spelled}する` : spelled, read.replace("～", ""));
    if (WORDS_APART.has(first(word))) add(first(word), spelled, read.replace("～", ""));
  }
  await prisma.$disconnect();
  return out;
}

async function main() {
  const result: Record<string, { voice: object | null; lines: Line[] }> = {};
  const collect = (who: LookId | NarratorId, voice: object | null, all: Omit<Line, "file">[]) => {
    const lines = new Map<string, Line>();
    for (const { text, say, reading } of all) {
      const clean = cleanJapaneseText(text);
      const file = recordingOf(who, clean);
      if (lines.has(file)) continue;
      const spoken = spokenLine(cleanJapaneseText(say));
      lines.set(file, { file, text: clean, say: say.startsWith("letter:") ? say : say === text ? (SPELLING.get(spoken) ?? spoken) : spoken, reading: spokenLine(cleanJapaneseText(reading ?? text)) });
    }
    result[who] = { voice, lines: [...lines.values()] };
  };
  for (const who of Object.keys(people) as LookId[]) collect(who, null, linesOf(who).map((text) => ({ text, say: text })));
  const all = await narrated();
  for (const who of Object.keys(NARRATORS) as NarratorId[]) collect(who, NARRATORS[who], all);
  // The app has to know which lines exist, so that it does not ask for one that does not.
  const marks = [...new Set(all.map(({ text }) => markOf(cleanJapaneseText(text))))].sort().join("");
  writeFileSync("lib/voices/recorded.ts", `// Made by scripts/voices/lines.ts. The mark of every line that the narrators have recorded, one after the other.\nexport const RECORDED = "${marks}";\n`);
  console.log(JSON.stringify(result));
}

void main();

// The eight story quests of the street, told in the 2.5D town as side quests of the shared log.
// The words stay in lib/street/quests/text.ts; this only says where everyone is in this town.
import { nameOf } from "@/components/street/walk/names";
import type { LookId } from "@/lib/street/people-art";
import type { Said, TalkLine } from "@/lib/street/neighbours";
import { QUESTS } from "@/lib/street/quests/quests";
import type { TownspersonId } from "@/lib/street/townsfolk";
import { findRecording } from "@/lib/voices/recording";
import type { Line } from "../areas/api";
import { registerQuests, type Quest, type Step, type Task } from "../story/log";
import "./regions";

/** The pay of the street: a chapter, and finishing. */
const CHAPTER = 100, FINISH = 500;

/** Who is in which room of this town. */
const ROOM: Partial<Record<TownspersonId, string>> = {
  ogawa: "library", nakamura: "bakery", officer: "police", satou: "konbini", cook: "ramen", suzuki: "supermarket", mori: "clothes",
  teacher: "school", ken: "school", itou: "hospital", fujita: "souvenir", hayashi: "post", okami: "onsen", miko: "shrine", umino: "aquarium", nami: "beach",
};
/** Who is met out of doors, under the name they have on the street of this town. */
const OUT: Partial<Record<TownspersonId, string>> = {
  tanaka: "Mr Tanaka", yui: "Yui", linh: "Linh", fisher: "Fisher", ryou: "Ryou", mei: "Little Mei", matsuda: "Mr Matsuda", kuroda: "Mr Kuroda",
};

/** Those the town did not have yet: they stand where their story says they are. */
export const questPeople: [LookId, string, number, number, Line[]][] = [
  ["mei", "Little Mei", 1360, 286, [["ねこが すきです。", "Neko ga suki desu.", "I like cats."]]],
  ["matsuda", "Mr Matsuda", 1545, 270, [["こうえんは いいですね。", "Kouen wa ii desu ne.", "The park is nice, isn't it?"]]],
  ["kuroda", "Mr Kuroda", 1180, 700, [["ラーメンは うまい。", "Raamen wa umai.", "Ramen is good."]]],
];

const line = ({ japanese, romaji, english }: Said): Line => [japanese, romaji ?? "", english];
const answer = ({ japanese, romaji, english }: Said): [string, string] => [japanese, [romaji, english].filter(Boolean).join(", ")];
const nameAt = (who: TownspersonId) => OUT[who] ?? nameOf(who);

/** [who|line, recording] for everything these people say, in their voices from the street. */
export const questVoices: [string, string][] = [];
const voiced = (who: TownspersonId, ...said: Said[]) => said.forEach(({ japanese }) => {
  const file = findRecording(who, japanese);
  if (file) questVoices.push([`${nameAt(who)}|${japanese}`, file]);
});

function task(who: TownspersonId, talk: TalkLine): Task {
  voiced(who, talk.text);
  if ("answers" in talk) {
    const [first, ...rest] = talk.answers;
    voiced(who, ...talk.answers.map(({ then }) => then));
    // Both replies fit, and each gets its own answer back.
    return { kind: "choose", q: line(talk.text), right: answer(first.reply), wrong: [], then: line(first.then), also: rest.map(({ reply, then }) => ({ reply: answer(reply), then: line(then) })) };
  }
  return { kind: "choose", q: line(talk.text), right: answer(talk.right), wrong: talk.wrong.map(answer) };
}

export const sideQuests: Quest[] = QUESTS.map((quest) => ({
  id: `side-${quest.id}`,
  kind: "side",
  title: quest.title,
  ja: quest.sign,
  yen: FINISH + CHAPTER * quest.chapters.length,
  end: quest.chapters.at(-1)!.next.english,
  steps: quest.chapters.map((chapter, i): Step => {
    const { who, lines, spell, next } = chapter;
    const tasks = lines.map((talk) => task(who, talk));
    if (spell) {
      voiced(who, spell.ask);
      tasks.push({ kind: "write", chars: spell.answer, why: spell.ask.english });
    }
    voiced(who, next);
    const room = OUT[who] ? undefined : ROOM[who];
    if (!room && !OUT[who]) throw new Error(`Nowhere to find ${who}`);
    return {
      at: room ? { room } : { person: OUT[who]! },
      who: nameAt(who),
      goal: i ? quest.chapters[i - 1].next.english : quest.start.english,
      say: [],
      tasks,
      after: [line(next)],
    };
  }),
}));

registerQuests(sideQuests);

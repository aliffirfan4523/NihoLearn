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

/**
 * What to do now, step by step. The street's own "go here next" lines were written for the street, so in the
 * town they are too thin to find someone by: these say who and where, as the town names them.
 */
const GOALS: Record<string, string[]> = {
  "lost-cat": ["Little Mei is crying. Talk to her in Blossom Park.", "Ask at the library in Shop Town.", "The cat went towards the bakery. Go into the bakery.",
    "It passed the police box. Go into the police box.", "Tell Little Mei in Blossom Park: under the bench!"],
  wallet: ["Go into the convenience store in Shop Town.", "Take the wallet to the police box.", "There is a ramen card inside. Ask at the ramen shop.",
    "Find Mr Tanaka, near the station.", "Tell the assistant at the convenience store."],
  birthday: ["Ken is calling for you. Go into the school.", "Buy strawberries at the supermarket.", "Order a cake at the bakery.",
    "Get a present at the clothes shop.", "Find Yui outside, on Hiragana Street."],
  "sick-teacher": ["Ken is worried. Go into the school.", "Ask the doctor at the hospital.", "Get something warm at the supermarket.",
    "Get a drink at the convenience store.", "Take it to the teacher at the school."],
  postcard: ["Linh is by the sea. Talk to Linh on the Seaside.", "Go into the souvenir shop on the Seaside.", "Send it from the post office in Shop Town.",
    "Ask Linh, on the Seaside, for the address.", "Take it back to the post office."],
  "lost-charm": ["Go into the hot spring on the Seaside.", "The charm is from the shrine. Go into the shrine.", "Find the old Fisher by the sea.",
    "Go into the aquarium on the Seaside.", "Go back to the hot spring."],
  "boss-ramen": ["Mr Kuroda is waiting near the station. Talk to him.", "Ask the cook at the ramen shop.", "Ask Mr Matsuda, the old man in Blossom Park.",
    "Ask the old Fisher by the sea for flying fish.", "Take the fish to the ramen shop.", "Hurry! Take the ramen to Mr Kuroda, near the station."],
  penguin: ["Go into the aquarium on the Seaside.", "Ask the old Fisher by the sea.", "Find Ryou, the young surfer, on the Seaside.",
    "Rest at the beach house while the waves calm down.", "Tell the old Fisher by the sea.", "Take the fish to the aquarium."],
};

/** How it all ended, said when the quest is paid: the last spoken line alone does not tell it. */
const ENDS: Record<string, string> = {
  "lost-cat": "Mike the cat is found, and Little Mei is happy again.",
  wallet: "Mr Tanaka has his wallet back.",
  birthday: "Yui got a cake and a present for her birthday.",
  "sick-teacher": "The teacher has hot tea and will be well tomorrow.",
  postcard: "Linh's parcel is on its way to Vietnam.",
  "lost-charm": "The guest's charm is found.",
  "boss-ramen": "Mr Kuroda has tasted his old ramen again.",
  penguin: "The penguin is eating again.",
};

/** How each word to spell is read, shown with it: the square alone does not say what is being written. */
const SPELT: Record<string, string> = {
  "ミケ": "Mike, the cat's name", "たなか": "Tanaka, a family name", "いちご": "ichigo, strawberry", "おちゃ": "ocha, tea",
  "ベトナム": "Betonamu, Vietnam", "しお": "shio, salt", "とびうお": "tobiuo, flying fish", "ゆうがた": "yuugata, evening",
};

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
  end: ENDS[quest.id] ?? quest.chapters.at(-1)!.next.english,
  steps: quest.chapters.map((chapter, i): Step => {
    const { who, lines, spell, next } = chapter;
    const tasks = lines.map((talk) => task(who, talk));
    if (spell) {
      voiced(who, spell.ask);
      tasks.push({ kind: "write", chars: spell.answer, why: `${spell.ask.english} Write ${spell.answer} (${SPELT[spell.answer]}).` });
    }
    voiced(who, next);
    const room = OUT[who] ? undefined : ROOM[who];
    if (!room && !OUT[who]) throw new Error(`Nowhere to find ${who}`);
    return {
      at: room ? { room } : { person: OUT[who]! },
      who: nameAt(who),
      goal: GOALS[quest.id]?.[i] ?? (i ? quest.chapters[i - 1].next.english : quest.start.english),
      say: [],
      tasks,
      after: [line(next)],
    };
  }),
}));

registerQuests(sideQuests);

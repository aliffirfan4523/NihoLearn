// Who records what is said in the story, and where the recording is. Recorded by scripts/town25/story-voices.py.
import { nameOfLine, spokenLine } from "@/lib/voices/recording";
import { questPeople } from "../side/quests";
import { regionQuests } from "../side/regions";
import { CHAPTERS } from "./chapters";
import type { Line } from "./log";

/** Speaker in the town → voice in scripts/voices/people/. Those with a voice on the street or in the town keep it. */
const CAST: Record<string, string> = {
  Granny: "granny", "Station master": "stationWorker", "Mr Tanaka": "tanaka", Monk: "monk", Samurai: "samurai",
  "Tea house keeper": "story-tea", Postman: "postman", Fisher: "fisher", Ryou: "ryou", "Neko granny": "story-neko",
  Innkeeper: "okami", Gen: "snow2-gen", Rin: "snow2-rin", "Maiko Chiyoka": "old1_maiko", "Monk Jouen": "old1_monk",
  "げんぞう せんせい": "isle1-genzou", "げんじい": "isle2-gen", Mei: "mei", "Little Mei": "mei", "Mr Matsuda": "matsuda", "Mr Kuroda": "kuroda",
  // The side quests of the eastern towns and the other regions (side/regions.ts).
  "あんないの はるな": "snow1_guide", "こおりしの れん": "snow1_carver", "Glass maker": "hayashi", "Riki the puller": "old1_riki", "Tea master": "story-tea",
  "なぎちゃん": "isle2-nagi", "りく": "isle1-riku", "Workshop teacher": "ogawa", "Noodle cook": "cook", "Basket maker": "matsuda", "Grape farmer": "fujita",
  "Ropeway attendant": "clerk", "Bell ringer": "tetsu", "Head clerk": "tanaka", "Takoyaki cook": "chef", "Oden keeper": "nakamura", "Manju seller": "suzuki",
  "Cat granny": "granny", "Old fisher": "fisher", "Shrine keeper": "miko",
  "Music box maker": "host-clock", "Dance teacher": "okami", "かかりの ひと": "lake1-ropeway",
};

function said(): [string, Line][] {
  const story = [...CHAPTERS, ...regionQuests].flatMap((q) => q.steps).flatMap((step) => {
    const who = step.who ?? ("person" in step.at ? step.at.person : "");
    const asked = (step.tasks ?? []).flatMap((t) => (t.kind === "choose" ? [t.q, ...(t.then ? [t.then] : []), ...(t.also ?? []).flatMap((a) => (a.then ? [a.then] : []))] : []));
    return [...step.say, ...asked, ...(step.after ?? [])].map((line): [string, Line] => [who, line]);
  });
  return [...story, ...questPeople.flatMap(([, who, , , lines]) => lines.map((line): [string, Line] => [who, line]))];
}

/** Every recording once: the file is named after the words, so changed words get a new address. */
export const storyVoices = said().map(([who, [ja]]) => {
  const voice = CAST[who];
  if (!voice) throw new Error(`No voice for ${who}`);
  return { who, ja, voice, file: `story-${voice}/${nameOfLine(spokenLine(ja))}.mp3` };
});

// Who records what is said in the story, and where the recording is. Recorded by scripts/town25/story-voices.py.
import { nameOfLine, spokenLine } from "@/lib/voices/recording";
import { questPeople } from "../side/quests";
import { CHAPTERS } from "./chapters";
import type { Line } from "./log";

/** Speaker in the town → voice in scripts/voices/people/. Those with a voice on the street or in the town keep it. */
const CAST: Record<string, string> = {
  Granny: "granny", "Station master": "stationWorker", "Mr Tanaka": "tanaka", Monk: "monk", Samurai: "samurai",
  "Tea house keeper": "story-tea", Postman: "postman", Fisher: "fisher", Ryou: "ryou", "Neko granny": "story-neko",
  Innkeeper: "okami", Gen: "snow2-gen", Rin: "snow2-rin", "Maiko Chiyoka": "old1_maiko", "Monk Jouen": "old1_monk",
  "げんぞう せんせい": "isle1-genzou", "げんじい": "isle2-gen", Mei: "mei", "Mr Matsuda": "matsuda", "Mr Kuroda": "kuroda",
};

function said(): [string, Line][] {
  const story = CHAPTERS.flatMap((q) => q.steps).flatMap((step) => {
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

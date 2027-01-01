// Prints the story lines still to be recorded: npx tsx scripts/town25/story-lines.ts > /tmp/story.json
import { spokenLine } from "@/lib/voices/recording";
import { storyVoices } from "@/lib/town25/story/voices";

console.log(JSON.stringify([...new Map(storyVoices.map((v) => [v.file, { ...v, ja: spokenLine(v.ja) }])).values()], null, 1));

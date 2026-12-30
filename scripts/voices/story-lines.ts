// Writes every line of every story, for scripts/voices/story.py:
//   npx tsx scripts/voices/story-lines.ts > /tmp/story.json
import { cleanJapaneseText } from "@/lib/audio";
import { isWord, lineAudioText, readingOf, textOf } from "@/lib/stories/model";
import { stories } from "@/lib/stories/stories";
import { storyRecordingOf } from "@/lib/voices/recording";

const lines = new Map<string, object>();
for (const story of stories)
  for (const line of story.lines) {
    const text = cleanJapaneseText(lineAudioText(line));
    // [as written, as read] for each piece, so that the program can be given kana where kanji could be read two ways.
    const tokens = line.tokens.map((token) => (isWord(token) ? [textOf(token), readingOf(token)] : [token, token]));
    lines.set(storyRecordingOf(text), { file: storyRecordingOf(text), story: story.id, text, tokens });
  }
console.log(JSON.stringify([...lines.values()]));

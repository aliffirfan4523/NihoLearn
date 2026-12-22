import type { KanaCharacter } from "@/types";
import { kanaPaths } from "@/lib/strokes/kana-paths";

// Stroke colors cycle: red, blue, green, orange, purple, pink.
export const strokeColors = ["#EF4444", "#3B82F6", "#22C55E", "#F59E0B", "#8B5CF6", "#EC4899"];

// Small kana for combinations, already placed in the lower right of the box.
const smallKanaPaths: Record<string, string[]> = {
  "ゃ": [
    "M58,62c1.2,1,3.5,1.5,5.5,0.5c12-5.5,23-12,32.5-12c5.8,0,10,2.6,9.9,7.8c0,5.3-7,10.6-15.7,11.4",
    "M76,41c3.3,0.6,6.7,2.6,7.4,4.2c1.4,3.2-0.6,1.5-1.8,1.7",
    "M65,46c1.5,1.2,2.1,1.8,2.5,3.4c1.7,6.7,7.1,26.3,9.4,33.6c0.4,1.3,1.2,4,1.8,6"
  ],
  "ゅ": [
    "M60,47c0.9,1,1.3,2.6,1,4c-1.8,7.5-2.6,14.2-1.4,22.4c1.8,12,1,2.5,2.1-1c5.8-14.5,17.4-22,28.4-22c10.8,0,14,7.3,14,13c0,17.5-19.7,19-27.5,10.7",
    "M83,41c1.7,1.1,2,2,2.2,4.6c0.6,6.7,0.9,12,1,18.8c0.3,15.4-4,20.5-7.9,25.1"
  ],
  "ょ": [
    "M66,54c4.8-0.8,8.8-1.7,11.8-2.6c1.6-0.5,3-0.7,4-0.7",
    "M64,40c1.4,1.4,1.9,2.6,1.8,4.2c-0.5,10.9-0.1,22.3,0.9,34.2c1.2,14.8-22.3,13.4-22.3,7.4c0-7.7,16.8-5.1,23-2.6c5.2,2.1,7.4,3.1,11.9,6.6"
  ],
  "ャ": [
    "M58,54c1.6,0.6,3.4,0.7,5.6,0.5c11.8-1.4,24-3.1,31.2-4.1c2.7-0.4,3.8,0.8,3,3c-2.6,7.3-7.6,19.4-15.3,28.4",
    "M69,41c0.8,0.8,1.1,1.8,1.1,3c0,15.2,0.1,30.2,0.1,41.7"
  ],
  "ュ": [
    "M61,49c1.6,0.6,3.4,0.8,5.6,0.5c10.6-1.5,20.3-3,27-4c2.7-0.4,3.8,0.8,3,3c-2,5.5-4.7,15.7-6.3,23.7",
    "M57,76c1.8,0.6,3.8,0.8,6.1,0.6c10.6-1.1,20.8-2.4,29.6-3.2c2.2-0.2,4,0.1,5.6,0.6"
  ],
  "ョ": [
    "M60,49c1.6,0.6,3.4,0.8,5.6,0.5c10.6-1.5,21-3.4,27.7-4.3c2.7-0.4,3.8,0.8,3,3c-2,5.5-5.4,18.3-7,27.6",
    "M61,63c1.4,0.6,3,0.7,4.9,0.5c7.4-0.9,13.8-1.8,19.4-2.5c1.8-0.2,3.2-0.2,4.6,0.2",
    "M57,77c1.8,0.6,3.8,0.8,6.1,0.6c10.6-1.1,20.3-2.2,29-3c2.1-0.2,4,0.1,5.6,0.6"
  ]
};

// Look up stroke data for hiragana, katakana, voiced kana and combinations.
export function getStrokes(item: Pick<KanaCharacter, "character" | "romaji">): string[] {
  const { character } = item;
  const single = kanaPaths[character] ?? smallKanaPaths[character];
  if (single) return single;
  if (character.length === 2) {
    return [...character].flatMap((part) => getStrokes({ character: part, romaji: "" }));
  }
  return [];
}

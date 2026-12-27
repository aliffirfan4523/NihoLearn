import { cookies } from "next/headers";
import { NewTown } from "@/components/street/NewTown";
import { OldStreet } from "@/components/street/OldStreet";
import { Sign } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { TOWN_COOKIE } from "@/lib/town-choice";
import { lessonOf, toHouses } from "@/components/street/walk/houses";
import { buildStreet } from "@/lib/street/progress";
import { BASIC_ROWS, DAKUTEN_ROWS } from "@/lib/kana-groups";
import { KANJI_SHOPS, STREET_IDS, STREETS } from "@/lib/street/shops";
import { getTownSave } from "@/lib/street/save-server";
import { helpLevel, LESSON_WORDS_IN_TOWN, TOWN_WRITING_COUNTS } from "@/lib/town25-learning";
import { getKnownKanji, getStartedLetters, getTownWords, getWrittenKanji, getWrittenRows } from "@/lib/reviews/server";

export const metadata = {
  title: "Your street | NihoLearn",
  description: "Walk Tama past houses that open as you write hiragana, katakana and kanji from memory, and take the train to the town.",
};

export default async function StreetPage() {
  const user = await requireUser();
  const inTown = (await cookies()).get(TOWN_COOKIE)?.value !== "off";
  const [rows, kanji, town, knownKanji, started, words] = await Promise.all([getWrittenRows(user.id, [...BASIC_ROWS, ...DAKUTEN_ROWS], user.japaneseLevel), getWrittenKanji(user.id, KANJI_SHOPS.flatMap((shop) => shop.letters)), getTownSave(user.id), getKnownKanji(user.id), TOWN_WRITING_COUNTS ? getStartedLetters(user.id) : [], LESSON_WORDS_IN_TOWN ? getTownWords(user.id) : []]);
  const streets = { street: buildStreet(rows, STREETS.street), katakana: buildStreet(rows, STREETS.katakana), kanji: buildStreet([{ type: "kanji", letters: kanji }], KANJI_SHOPS) };

  // For the town's own way to the lessons: the usual street lists these beside each row of houses.
  const next = STREET_IDS.flatMap((id) => {
    const house = streets[id].next;
    return house ? [{ id: house.shop.id, sign: house.shop.sign, missing: house.missing, path: lessonOf(house) }] : [];
  });

  const open = STREET_IDS.flatMap((id) => streets[id].shops.filter((s) => s.open).map((s) => s.shop.id));

  // What the older street offers beside each house: the lesson while it is grey, the story once it is open.
  const inside = Object.fromEntries(STREET_IDS.flatMap((id) => toHouses(streets[id])).flatMap((house): [string, [string, string]][] => {
    if (!house.open) return [[house.id, [`Write ${house.letters.find((l) => !l.written)?.character ?? ""}`, house.lessonHref]]];
    return house.storyHref ? [[house.id, ["Story", house.storyHref]]] : [];
  }));

  // The street is the whole page, so it takes back the room the page keeps under its last line, except for the menu on phones.
  return (
    <div className="-mb-[calc(62px-env(safe-area-inset-bottom,0px))] lg:-mb-14">
      <NewTown initial={inTown} owner={user.id} kanji={knownKanji} started={started} words={words} next={next} open={open} inside={inside} level={helpLevel(user.japaneseLevel, user.knowsKana)} known={rows.flatMap(({ letters }) => letters.filter((l) => l.written).map((l) => l.character)).join("")}>
        {/* Only for a device that asked for it: drawn for everyone, it would be sent to everyone. */}
        {inTown ? null : <OldStreet streets={streets} owner={user.id} town={town} title={<Sign>Your street</Sign>} />}
      </NewTown>
    </div>
  );
}

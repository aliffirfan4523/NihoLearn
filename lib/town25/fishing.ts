/** The two fishing games of the street (lib/street/fishing.ts), from the end of the pier. */
import { whichOne } from "../kana-twins";
import { creature, hearRound, writeRound, type Bait, type Cast, type FishingGame } from "@/lib/street/fishing";
import { FISH_PAY } from "@/lib/street/save";
import { fished, openTalk } from "./friends";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { known, writeLetter } from "./written";
import type { Game } from "./rooms/api";

/** Words from the learner's own lessons, handed over by the app after the # of the address. */
function lessonWords(): Bait[] {
  try {
    const sent = JSON.parse(new URLSearchParams(location.hash.slice(1)).get("words") ?? "[]") as [string, string][];
    return sent.map(([word, meaning]) => ({ word, meaning, romaji: kanaToRomaji(word), lesson: true }));
  } catch {
    return [];
  }
}

export function openFishing(game: Game, name: string) {
  game.menu("つり", [
    { label: "きいて つる", sub: "kiite tsuru / Hear and catch", pick: () => hear(game, hearRound(known(game), Math.random, lessonWords()), 0, 0) },
    { label: "かいて つる", sub: "kaite tsuru / Write and catch", pick: () => write(game, writeRound(known(game), Math.random, lessonWords()), 0, 0) },
    { label: "おしゃべり", sub: "oshaberi / Chat", pick: () => openTalk(game, "fisher", name, true) },
  ], `¥${FISH_PAY} a fish. Each game pays once a day.`);
}

/** What just came out of the water, or did not. */
function then(game: Game, title: string, bait: Bait, caught: boolean, next: () => void) {
  const what = creature();
  game.chime(caught ? "good" : "bad");
  game.menu(title, [{ label: "つぎ", sub: "tsugi / Next", pick: next }],
    `${caught ? `つれた！ ${what.japanese} (${what.romaji}, ${what.english})` : "にげた… It got away."}\nThe word was ${bait.word} (${bait.romaji}${bait.meaning ? `, ${bait.meaning}` : ""}).${bait.lesson ? " It is one from your lessons." : ""}`);
}

function hear(game: Game, round: Cast[], at: number, right: number, shown = false) {
  if (at === round.length) return done(game, "hear", right, round.length);
  const { bait, fish } = round[at];
  const title = `きいて つる ${at + 1}/${round.length}`;
  game.menu(title, [
    ...fish.map((f) => ({ label: f.word, pick: () => then(game, title, bait, f === bait, () => hear(game, round, at + 1, right + (f === bait ? 1 : 0))) })),
    { label: "もういちど", sub: "mou ichido / Hear it again", pick: () => game.speak(bait.word) },
    // For anyone who cannot hear it.
    ...(shown ? [] : [{ label: "よみかた", sub: "yomikata / Show the reading", pick: () => hear(game, round, at, right, true) }]),
  ], shown ? `Which fish says ${bait.romaji}?` : "Listen. Which fish carries that word?");
  if (!shown) game.speak(bait.word);
}

function write(game: Game, round: Bait[], at: number, right: number) {
  if (at === round.length) return done(game, "write", right, round.length);
  const bait = round[at];
  const title = `かいて つる ${at + 1}/${round.length}`;
  const letters = [...bait.word];
  const asked = bait.meaning ? `Write "${bait.meaning}"` : `Write ${bait.romaji}${whichOne(bait.word)}`;
  const next = (caught: boolean) => then(game, title, bait, caught, () => write(game, round, at + 1, right + (caught ? 1 : 0)));
  // Closing the pad lets the fish go.
  const one = (i: number) => {
    if (i === letters.length) return next(true);
    writeLetter(game, letters.length > 1 ? `${asked}, letter ${i + 1} of ${letters.length}` : asked, letters[i], "memory", (written) => (written ? one(i + 1) : next(false)));
  };
  game.speak(bait.word);
  one(0);
}

function done(game: Game, kind: FishingGame, right: number, turns: number) {
  const gain = fished(game, kind, right);
  game.menu("つり", [
    { label: "もういちど", sub: "mou ichido / Fish again", pick: () => openFishing(game, "Fisher") },
    { label: "おわり", sub: "owari / Finish", pick: () => game.closeMenu() },
  ], `${right} of ${turns} fish.\n${gain.already ? "You have been paid for this one today." : gain.yen ? `+¥${gain.yen}` : "Try again any time."}`);
}

/**
 * The townspeople's fetch jobs, with the usual street's people, words and pay (lib/street/people.ts): someone asks
 * for a thing, it is in one of the houses of their street, and bringing it back earns money and friendship.
 */
import { askFor, findThing, nextWant, PEOPLE, type Person as Asker } from "@/lib/street/people";
import { ROOM_THINGS } from "@/lib/street/rooms";
import { STREETS } from "@/lib/street/shops";
import { isFriend } from "@/lib/street/save";
import { jobDone, standingWith } from "./friends";
import { known } from "./written";
import { icon } from "./pixicons";
import type { Game } from "./rooms/api";

const KEY = "jobs";
interface Jobs { done: Record<string, number>; now: { who: string; word: string; carrying: string | null } | null }

function read(game: Game): Jobs {
  const kept = (game.save.flags[KEY] ?? {}) as Partial<Jobs>;
  const now = kept.now && PEOPLE.some((p) => p.id === kept.now!.who && p.wants.includes(kept.now!.word)) ? kept.now : null;
  return { done: kept.done ?? {}, now };
}
function write(game: Game, jobs: Jobs) {
  game.save.flags[KEY] = jobs;
  game.keep();
}

/** Words that can be asked for on a street: every house up to the one being learned, and one more. */
function askable(game: Game, person: Asker): Set<string> {
  const letters = known(game), shops = STREETS[person.street];
  const next = shops.findIndex((shop) => !shop.letters.every((l) => letters.has(l)));
  return new Set((next < 0 ? shops : shops.slice(0, next + 2)).flatMap((shop) => ROOM_THINGS[shop.id].map(({ word }) => word)));
}

/** Not asked again until the next visit. */
const declined = new Set<string>();

/**
 * Talking to someone who has jobs. True when the job was what they talked about; false to let them say
 * their own lines.
 */
export function jobTalk(game: Game, look: string, name: string, chat: () => void): boolean {
  const person = PEOPLE.find((p) => p.id === look);
  if (!person) return false;
  const jobs = read(game);
  const job = jobs.now?.who === person.id ? jobs.now : null;
  const friend = isFriend(standingWith(game), person.id);
  const say = (word: string) => askFor(findThing(word)!.thing, friend);

  if (job?.carrying) {
    const { thing } = findThing(job.carrying)!;
    if (job.carrying !== job.word) {
      const ask = say(job.word);
      write(game, { ...jobs, now: { ...job, carrying: null } });
      game.chime("bad");
      game.menu(name, [{ label: "もういちど さがします", sub: "mou ichido sagashimasu / I'll look again", pick: () => game.closeMenu() }],
        `That is ${thing.meaning}. Listen again:\n${ask.japanese}\n${ask.romaji}`);
      game.speak(ask.spoken, name);
      return true;
    }
    write(game, { done: { ...jobs.done, [job.word]: (jobs.done[job.word] ?? 0) + 1 }, now: null });
    const gain = jobDone(game, person.id);
    game.chime("coin");
    const thanks = friend ? "ありがとう！" : "ありがとうございます！";
    game.menu(name, [{ label: "どういたしまして", sub: "dou itashimashite / You're welcome", pick: () => game.closeMenu() }],
      `${thanks}\n${friend ? "arigatou!" : "arigatou gozaimasu!"}\nThank you! (+¥${gain.yen})`);
    game.speak(thanks, name);
    return true;
  }

  const word = job?.word ?? (jobs.now || declined.has(person.id) ? null : nextWant(person, askable(game, person), jobs.done));
  if (!word) return false;
  const ask = say(word), { thing, place } = findThing(word)!;
  const help = `${ask.romaji}\nIt is in ${place}.`;
  game.menu(name, job ? [
    { label: "はい、まだです", icon: icon("search"), sub: "hai, mada desu / Still looking", pick: () => game.closeMenu() },
    { label: "Hint", icon: icon("hint"), sub: "What the word means", pick: () => game.toast(`${thing.word} means ${thing.meaning}.`) },
    { label: "Drop this job", icon: icon("drop"), pick: () => { write(game, { ...jobs, now: null }); declined.add(person.id); game.closeMenu(); } },
  ] : [
    { label: "はい、さがします", icon: icon("search"), sub: "hai, sagashimasu / Yes, I'll find it", pick: () => {
      write(game, { ...jobs, now: { who: person.id, word, carrying: null } });
      game.closeMenu();
      game.toast(`Find ${thing.word} in ${place}, then bring it back.`);
    } },
    { label: "おしゃべり", icon: icon("chat"), sub: "oshaberi / Just talk", pick: () => { declined.add(person.id); game.closeMenu(); chat(); } },
  ], `${ask.japanese}\n${help}`, "choices");
  game.speak(ask.spoken, name, false, ask.japanese);
  return true;
}

/** Looking at a thing in a house while out on a job: it can be taken along. True when that was offered. */
export function jobThing(game: Game, word: string, look: () => void): boolean {
  const jobs = read(game), job = jobs.now;
  if (!job || job.carrying) return false;
  const found = findThing(word);
  if (!found) return false;
  game.menu(word, [
    { label: "もっていく", icon: icon("take"), sub: "motte iku / Take it", pick: () => {
      write(game, { ...jobs, now: { ...job, carrying: word } });
      game.chime("pickup");
      game.closeMenu();
      game.toast(`You have ${word}. Take it back.`);
    } },
    { label: "みるだけ", icon: icon("look"), sub: "miru dake / Just look", pick: () => { game.closeMenu(); look(); } },
  ], found.thing.reading ? `${found.thing.reading} (${found.thing.romaji})` : found.thing.romaji, "choices");
  game.speak(word);
  return true;
}

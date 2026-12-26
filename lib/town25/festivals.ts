// The year in Japan, in the 2.5D town: the same fourteen events as on the street (lib/street/events.ts). The host of
// today's event stands in Station Square with its decoration and flags; the board beside them shows the whole year.
import { nameOf } from "@/components/street/walk/names";
import { eventArt, eventFlag } from "@/lib/street/event-art";
import { dayName, eventOf, eventOn, FORTUNES, keepsakeOf, talkOfEvent, yearFrom, type YearEvent } from "@/lib/street/events";
import type { LookId } from "@/lib/street/people-art";
import type { Said } from "@/lib/street/neighbours";
import type { Picture } from "@/lib/street/scenery";
import { shuffle } from "@/lib/practice/steps";
import { findRecording } from "@/lib/voices/recording";
import { make, type Game } from "./rooms/api";

/** The pay of the street. */
const TALK_PAY = 200, STAMP_PAY = 500;
const STAMPS = "events.stamps", TALKED = "events.talked", DREW = "events.fortune";

export interface FestivalTown {
  game: Game;
  art(picture: Picture): HTMLCanvasElement;
  /** A picture standing with its foot at (x, base). `block` is its solid part. */
  add(img: HTMLCanvasElement, x: number, base: number, block?: { w: number; h: number }): void;
  /** Someone who does `act` when talked to. */
  person(look: LookId, name: string, x: number, y: number, act: () => void): void;
  /** Something that is used like a door, at (x, y) on open ground below it. */
  thing(x: number, y: number, ja: string, title: string, act: () => void): void;
  /** Says a line in someone's voice, from the recording where there is one. */
  voice(name: string, ja: string, file: string | null): void;
  write(word: string, title: string, done: () => void): void;
  shows(): { romaji: boolean; english: boolean };
}

/** Where things stand in the square. */
const HOST = { x: 1066, y: 672 }, STAND = { x: 1092, y: 670 }, BOARD = { x: 884, y: 668 };
const FLAGS: [number, number][] = [[848, 636], [930, 636], [1040, 636], [1126, 636], [852, 804], [1124, 804]];

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** `?event=<id>` on the app's page or the town's shows one ahead of time, without pay or stamps. */
function asked(): YearEvent | null {
  for (const where of [() => window.parent.location.search, () => location.search]) {
    try {
      const event = eventOf(new URLSearchParams(where()).get("event"));
      if (event) return event;
    } catch { /* Framed by someone else. */ }
  }
  return null;
}

/** On a name tag "the ramen cook" starts with a capital. In the middle of a sentence it does not. */
const tag = (look: YearEvent["host"]) => nameOf(look).replace(/^./, (c) => c.toUpperCase());

const calendarArt = () => make(34, 34, (_, r) => {
  const INK = "#2A1C18";
  r(6, 26, 3, 8, INK); r(25, 26, 3, 8, INK); r(0, 2, 34, 26, INK); r(2, 4, 30, 22, "#FFF3DC"); r(2, 4, 30, 6, "#D63A4F");
  for (let y = 13; y < 24; y += 5) for (let x = 5; x < 29; x += 6) r(x, y, 3, 3, x === 17 && y === 18 ? "#FF7F5C" : "#C08A5A");
  r(8, 0, 3, 6, INK); r(23, 0, 3, 6, INK);
});

export function festival(town: FestivalTown) {
  const { game } = town;
  const preview = asked();
  const stamps = () => (game.save.flags[STAMPS] ?? []) as string[];
  /** Asked at the moment of paying: a town left open past midnight must not pay for a day that has gone. */
  const stillOn = (event: YearEvent) => !preview && eventOn(today())?.id === event.id;
  const flag = (key: string, value: unknown) => { game.save.flags[key] = value; game.keep(); };
  /** A line under a list's title: the Japanese, then as much help as the player wants. */
  const help = ({ japanese, romaji, english }: Said) => {
    const { romaji: r, english: e } = town.shows();
    return [japanese, r ? romaji : "", e ? english : ""].filter(Boolean).join("\n");
  };
  const list: Game["menu"] = (title, rows, note, look) => {
    document.getElementById("menu-note")!.style.whiteSpace = "pre-line";
    game.menu(title, rows, note, look);
  };

  function words(event: YearEvent, back: () => void) {
    const say = (word: string) => town.voice(tag(event.host), word, findRecording(event.host, word));
    list(`${event.sign}: words`, [
      ...event.words.map(({ word, romaji, meaning }) => ({ label: word, sub: `${romaji}, ${meaning}`, end: "♪", pick: () => say(word) })),
      { label: "もどる", sub: "modoru, Back", pick: back },
    ], town.shows().english ? event.words.map(({ word, note }) => `${word}: ${note}`).join("\n") : undefined);
  }

  /** The host's talk, turn by turn. A reply that does not fit gets the same line again. */
  function talk(event: YearEvent, live: boolean, home: () => void) {
    const who = tag(event.host);
    const lines = talkOfEvent(event);
    let right = 0;
    // Shuffled once for each line, so the replies stay where they were after a wrong one.
    const order = lines.map((line) => ("answers" in line ? line.answers.map(({ reply }) => reply) : shuffle([line.right, ...line.wrong])));
    const say = (line: Said) => town.voice(who, line.japanese, findRecording(event.host, line.japanese));
    const finish = () => {
      const day = today();
      const paid = live && stillOn(event) && right > 0 && game.save.flags[TALKED] !== `${event.id} ${day}`;
      if (paid) { game.earn(TALK_PAY); flag(TALKED, `${event.id} ${day}`); game.chime("coin"); }
      home();
      game.toast(paid ? `たのしかった です！ (That was fun. +¥${TALK_PAY})` : "また どうぞ。 (Come again.)");
    };
    const turn = (i: number, missed = false) => {
      const line = lines[i];
      if (!line) return finish();
      const open = "answers" in line;
      list(who, order[i].map((reply) => ({
        label: reply.japanese,
        reply: open || reply === line.right,
        sub: [town.shows().romaji ? reply.romaji : "", town.shows().english ? reply.english : ""].filter(Boolean).join(", "),
        pick: () => {
          if (open) {
            right++;
            const then = line.answers.find((a) => a.reply === reply)!.then;
            game.chime("good");
            say(then);
            return list(who, [{ label: "つぎ", sub: "tsugi, Next", pick: () => turn(i + 1) }], help(then));
          }
          if (reply !== line.right) { game.chime("bad"); return turn(i, true); }
          if (!missed) right++;
          game.chime("good");
          turn(i + 1);
        },
      })), (missed ? "That does not fit. Try again.\n" : "") + help(line.text));
      say(line.text);
    };
    turn(0);
  }

  function stamp(event: YearEvent, live: boolean, home: () => void) {
    game.closeMenu();
    town.write(event.write.word, `Write ${event.write.word} (${event.write.meaning}) for the stamp`, () => {
      const keepsake = keepsakeOf(event, today());
      const pays = live && stillOn(event);
      if (pays && !stamps().includes(keepsake)) {
        game.earn(STAMP_PAY);
        flag(STAMPS, [...stamps(), keepsake]);
        game.chime("good");
        home();
        game.toast(`スタンプ！ (Stamp kept. +¥${STAMP_PAY})`);
      } else {
        home();
        game.toast(pays ? "You have this stamp already." : "That is the word.");
      }
    });
  }

  function fortune(event: YearEvent, live: boolean, home: () => void) {
    const day = today();
    const pays = live && stillOn(event);
    if (pays && game.save.flags[DREW] === day) return list("おみくじ", [{ label: "もどる", sub: "modoru, Back", pick: home }], "また あした。 (You have drawn today's fortune.)");
    const got = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    if (pays) { game.earn(got.yen); flag(DREW, day); }
    town.voice(tag(event.host), got.word, findRecording(event.host, got.word));
    game.chime("bell");
    list("おみくじ", [{ label: "もどる", sub: "modoru, Back", pick: home }], `${help({ japanese: got.word, romaji: got.romaji, english: got.meaning })}${pays ? `\n+¥${got.yen}` : ""}`);
  }

  function greet(event: YearEvent, live: boolean) {
    const home = () => greet(event, live);
    const stamped = stamps().includes(keepsakeOf(event, today()));
    list(`${event.sign}, ${event.meaning}`, [
      { label: "はなす", sub: "hanasu, Talk", pick: () => talk(event, live, home) },
      { label: "スタンプ", sub: "sutanpu, Write the word for the stamp", end: stamped ? "✓" : `¥${STAMP_PAY}`, pick: () => stamp(event, live, home) },
      { label: "ことば", sub: "kotoba, Words", pick: () => words(event, home) },
      ...(event.id === "new-year" ? [{ label: "おみくじ", sub: "omikuji, Paper fortune", pick: () => fortune(event, live, home) }] : []),
    ], [town.shows().english ? event.about : "", live ? "" : "A look ahead: no yen or stamps today."].filter(Boolean).join("\n") || undefined);
  }

  function calendar() {
    const day = today();
    const coming = yearFrom(day);
    const kept = stamps().length;
    const now = coming[0]?.from <= day ? coming[0].event : null;
    // The host of an event that began while the town was open is not standing there yet.
    const host = now && now.id === (preview ?? on)?.id ? `Find ${nameOf(now.host)}${nameOf(now.host).includes(",") ? "," : ""} in Station Square.` : "Open the town again to meet its host.";
    list("The year in Japan", coming.map(({ event, from, to }) => ({
      kind: event === now ? "now" as const : undefined,
      label: `${event.sign} ${event.meaning}`,
      sub: `${dayName(from)} to ${dayName(to)}`,
      icon: town.art(eventArt(event.id)),
      end: stamps().includes(keepsakeOf(event, from)) ? "Stamp ✓" : "",
      pick: () => words(event, calendar),
    })), `${now ? `Now: ${now.sign}. ${host}` : `Next: ${coming[0].event.sign}, from ${dayName(coming[0].from)}.`} ${kept} ${kept === 1 ? "stamp" : "stamps"} kept.`, "calendar");
  }

  const on = preview ?? eventOn(today());
  town.add(calendarArt(), BOARD.x, BOARD.y, { w: 30, h: 8 });
  town.thing(BOARD.x, BOARD.y + 6, "ぎょうじ カレンダー", "Calendar", calendar);
  if (!on) return;
  for (const [x, y] of FLAGS) town.add(town.art(eventFlag(on.id)), x, y);
  town.add(town.art(eventArt(on.id)), STAND.x, STAND.y, { w: 20, h: 8 });
  town.person(on.host, tag(on.host), HOST.x, HOST.y, () => greet(on, !preview));
}

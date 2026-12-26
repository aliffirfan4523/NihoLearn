/**
 * Longer talks with the people of the town, and friendship: the same talks and rules as the street
 * (lib/street/talks, lib/street/save.ts), shown in the town's lists. Kept in the town's own save.
 */
import { GOODS, isGood, type GoodId } from "@/lib/street/goods";
import { HOSTS, type Exchange, type Said, type TalkLine } from "@/lib/street/neighbours";
import type { LookId } from "@/lib/street/people-art";
import { argueBoss, finishJob, greetBoss, START, LEVEL_NAMES, dayOf, finishFishing, finishTalk, gaveToday, give, heardTalk, isFriend, levelOf, type Gain, type TownSave } from "@/lib/street/save";
import { niceDay, skyOf } from "@/lib/street/sky";
import { talksOf } from "@/lib/street/talks/read";
import { skyTalk } from "@/lib/street/talks/weather";
import { TOWNSFOLK, type TownspersonId } from "@/lib/street/townsfolk";
import type { Game, Row } from "./rooms/api";

const KEY = "friends.save";
type Kept = Pick<TownSave, "friends" | "heard" | "day" | "did">;

function read(game: Game): TownSave {
  const kept = (game.save.flags[KEY] ?? {}) as Partial<Kept>;
  return { ...START, friends: kept.friends ?? {}, heard: kept.heard ?? [], day: kept.day ?? "", did: kept.did ?? [], bag: { ...game.save.bag } as TownSave["bag"], money: game.save.yen };
}
function write(game: Game, { friends, heard, day, did }: TownSave) {
  game.save.flags[KEY] = { friends, heard, day, did } satisfies Kept;
  game.keep();
}

/** How the town's people stand with the learner. */
export const standingWith = (game: Game) => read(game);

/** Keeps what came of a job or a meeting with the boss, and moves the money. */
function settle(game: Game, [next, gain]: [TownSave, Gain]): Gain {
  write(game, next);
  if (gain.yen) game.earn(gain.yen);
  if (gain.level) game.chime("good");
  return gain;
}
export const jobDone = (game: Game, who: LookId) => settle(game, finishJob(read(game), who));
export const argued = (game: Game, won: boolean) => settle(game, argueBoss(read(game), "kuroda", won, dayOf()));
/** A good apology. */
export const greeted = (game: Game) => settle(game, greetBoss(read(game), "kuroda", { right: 1, all: true, topic: "sorry" }, dayOf()));

/** A round of fishing, paid once a day for each game, as on the street. */
export function fished(game: Game, kind: "hear" | "write", right: number): Gain {
  const [next, gain] = finishFishing(read(game), kind, right, dayOf());
  write(game, next);
  if (gain.yen) game.earn(gain.yen);
  return gain;
}

/** What they start with, before the extra talks. */
function firstTalk(who: LookId, friend: boolean): TalkLine[] | undefined {
  if (who in TOWNSFOLK) return TOWNSFOLK[who as TownspersonId][friend ? "casual" : "polite"];
  if (who.startsWith("host-")) {
    const host = HOSTS[who.slice(5) as keyof typeof HOSTS];
    if (host?.game === "chat") return host[friend ? "casual" : "polite"];
  }
  return undefined;
}
export const hasTalks = (who: LookId) => !!firstTalk(who, false) || talksOf(who).length > 0;

const shuffled = <T>(list: T[]) => list.map((item) => [Math.random(), item] as const).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
/** The reading and meaning under a line, without what the player has switched off. */
function under({ romaji, english }: Said) {
  const off = document.body.classList;
  return [off.contains("no-romaji") ? "" : romaji, off.contains("no-english") ? "" : english].filter(Boolean).join("\n");
}
const hearts = (level: number) => "♥".repeat(level) + "♡".repeat(3 - level);
const standing = (save: TownSave, who: LookId) => {
  const level = levelOf(save, who);
  return `${hearts(level)} ${level ? LEVEL_NAMES[level - 1].japanese : "はじめまして"}`;
};

interface Topic { id: string; title: string; from: number; lines: TalkLine[] }

/** `outside` people can also be asked about the sky. */
export function openTalk(game: Game, who: LookId, name: string, outside = false) {
  const save = read(game);
  const level = levelOf(save, who);
  const friend = isFriend(save, who);
  const sky = skyOf(new Date());
  const first = firstTalk(who, friend);
  const topics: Topic[] = [
    ...(first ? [{ id: friend ? "first-friend" : "first", title: "Everyday words", from: 0, lines: first }] : []),
    // Friends talk casually, so the polite talks are left behind.
    ...talksOf(who).filter(({ from, id }) => from >= 2 === friend && !(outside && id === "the-weather" && !niceDay(sky))),
    ...(outside ? [{ id: "outside", title: "Outside right now", from: 0, lines: skyTalk(sky, friend) }] : []),
  ];
  const rows: Row[] = topics.map((topic) => ({
    label: topic.title,
    sub: topic.from > level ? `When you have ${hearts(topic.from)}` : undefined,
    end: topic.from > level ? "Locked" : heardTalk(save, who, topic.id) ? "✓" : "New",
    disabled: topic.from > level,
    pick: () => turn(game, who, name, topic, 0, 0, outside),
  }));
  if (!friend && talksOf(who).some(({ from }) => from >= 2)) rows.push({ label: "Talk like friends", sub: `When you have ${hearts(2)}`, end: "Locked", disabled: true, pick: () => {} });
  const presents = Object.keys(save.bag).filter((id): id is GoodId => isGood(id) && save.bag[id as GoodId]! > 0);
  if (presents.length) {
    const given = gaveToday(save, who, dayOf());
    rows.push({ label: "プレゼント", sub: given ? "purezento / One present a day" : "purezento / Give a present", disabled: given, pick: () => present(game, who, name, presents, outside) });
  }
  game.menu(name, rows, standing(save, who));
}

function present(game: Game, who: LookId, name: string, presents: GoodId[], outside: boolean) {
  game.menu("プレゼント", presents.map((id) => ({
    label: GOODS[id].word,
    sub: `${GOODS[id].romaji} / ${GOODS[id].meaning}`,
    end: `×${game.save.bag[id]}`,
    pick: () => {
      const [next, gain] = give(read(game), who, id, dayOf());
      if (!gain.already) {
        game.take(id);
        write(game, next);
        game.chime("good");
      }
      openTalk(game, who, name, outside);
      if (!gain.already) game.toast(gain.points > 2 ? "とても よろこんでいます！ (They love it.)" : "ありがとう！ (Thank you!)");
    },
  })), `For ${name}`);
}

/** One line and its replies, then what came of it. */
function turn(game: Game, who: LookId, name: string, topic: Topic, at: number, right: number, outside: boolean) {
  if (at === topic.lines.length) return done(game, who, name, topic, right, outside);
  const line = topic.lines[at];
  const replies = shuffled("right" in line && line.right ? [line.right, ...(line as Exchange).wrong] : (line as Extract<TalkLine, { answers: unknown }>).answers.map((a) => a.reply));
  const next = (fits: boolean) => turn(game, who, name, topic, at + 1, right + (fits ? 1 : 0), outside);
  const note = (said: Said) => `${said.japanese}\n${under(said)}`;
  game.menu(name, replies.map((reply) => ({
    label: reply.japanese,
    reply: "answers" in line || reply === line.right,
    sub: `${reply.romaji} / ${reply.english}`,
    pick: () => {
      const on = (title: string, said: Said, fits: boolean) => {
        game.speak(said.japanese);
        game.menu(name, [{ label: at + 1 === topic.lines.length ? "おわり" : "つぎ", sub: at + 1 === topic.lines.length ? "owari / Finish" : "tsugi / Next", pick: () => next(fits) }], `${title}\n${note(said)}`);
      };
      if ("answers" in line) return on(`${name}:`, line.answers.find((a) => a.reply === reply)!.then, true);
      const fits = reply === line.right;
      game.chime(fits ? "good" : "bad");
      on(fits ? "That fits." : "That does not fit. Say:", line.right, fits);
    },
  })), note(line.text));
  game.speak(line.text.spoken ?? line.text.japanese);
}

function done(game: Game, who: LookId, name: string, topic: Topic, right: number, outside: boolean) {
  const talk = { right, all: right === topic.lines.length, topic: topic.id };
  // Greeting the boss well has its own reward, once he counts the learner a friend.
  const [next, gain]: [TownSave, Gain] = (who === "kuroda" ? greetBoss : finishTalk)(read(game), who, talk, dayOf());
  write(game, next);
  if (gain.yen) game.earn(gain.yen);
  if (gain.level) game.chime("good");
  const came = gain.level ? `You are now ${LEVEL_NAMES[gain.level - 1].english}s.` : gain.points > 0 ? "You are getting to know each other." : "Talk again tomorrow to grow closer.";
  game.menu(name, [
    { label: "もっと はなします", sub: "motto hanashimasu / Talk more", pick: () => openTalk(game, who, name, outside) },
    { label: "またね", sub: "matane / See you", pick: () => game.closeMenu() },
  ], `${right} of ${topic.lines.length} replies fitted. ${came}\n${standing(next, who)}`);
}

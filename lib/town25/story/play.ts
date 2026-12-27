/**
 * Plays the quests: what is said at a person or in a room, the tasks, the quest list, and what is still shut.
 * The game gives it its own lists and sounds (`Host`); main.ts only asks `talk`, `entered` and `blocked`.
 */
import type { Row } from "../rooms/api";
import type { Save } from "../rooms/api";
import { active, advance, allOpen, allQuests, isDone, isShown, lockOn, registerQuests, setAllOpen, stepOf, track, tracked, waiting, type Line, type Quest, type Step } from "./log";
import { CHAPTERS } from "./chapters";
import { openWriter } from "./write";
import { second } from "../words";
import { canTrace } from "@/lib/strokes/session";

registerQuests(CHAPTERS);

/** What the app says is already written from memory, after the # of the address: kana in `known`, kanji in `kanji`. */
const fromApp = new Set(typeof location === "undefined" ? "" : ["known", "kanji"].map((name) => new URLSearchParams(location.hash.slice(1)).get(name) ?? "").join(""));
/** The town's list of kana written from memory (written.ts): its house and fishing go by it. */
const WRITTEN = "letters.written";

export interface Host {
  flags: Save["flags"];
  keep(): void;
  menu(title: string, rows: Row[], note?: string, look?: "journal" | "quiz"): void;
  closeMenu(): void;
  speak(ja: string, who: string): void;
  chime(kind: "good" | "bad" | "bell"): void;
  earn(yen: number): void;
  toast(text: string): void;
  /** The reading and meaning under a line, leaving out what the player switched off. */
  help(romaji: string, english: string): string;
  /** How much of that help the learner's level holds back: 0 none, 1 the romaji, 2 the meaning too. */
  level(): number;
  /** Put a mark on the map at this person or room. False if it cannot be found. */
  mark(at: Step["at"]): boolean;
  /** True when this person or room is somewhere still shut. */
  shut(at: Step["at"]): boolean;
}

const shuffled = <T>(list: T[]) => list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const whoOf = (step: Step) => step.who ?? ("person" in step.at ? step.at.person : "");

/** True when nothing said can be heard: the voice turned off in Settings, or a browser that cannot speak. */
function silent() {
  if (!("speechSynthesis" in window)) return true;
  try { return JSON.parse(localStorage.getItem("niholearn-2.5d-settings") ?? "{}").voice === 0; } catch { return false; }
}

export function createStory(host: Host) {
  const { flags } = host;
  const answers = new Map<string, boolean>();
  let asked = 0;

  /** The help under a line, cut to the learner's level unless it was asked for. */
  const helped = (romaji: string, english: string, all: boolean) => {
    const level = all ? 0 : host.level();
    return host.help(level < 1 ? romaji : "", level < 2 ? english : "");
  };
  const hint = (pick: () => void): Row => ({ label: "ヒント", sub: "hinto, show the help", pick });

  function lines(list: Line[], who: string, done: () => void, at = 0, all = false) {
    if (at >= list.length) return done();
    const [ja, romaji, en] = list[at];
    const help = helped(romaji, en, all);
    host.menu(who, [
      { label: "つぎ", sub: "tsugi, next", pick: () => lines(list, who, done, at + 1) },
      { label: "もういちど", sub: "mou ichido, hear it again", pick: () => host.speak(ja, who) },
      ...(help === host.help(romaji, en) ? [] : [hint(() => lines(list, who, done, at, true))]),
    ], [ja, help].filter(Boolean).join("\n"));
    host.speak(ja, who);
  }

  function tasks(step: Step, done: () => void, at = 0) {
    const task = step.tasks?.[at];
    if (!task) return done();
    const on = () => tasks(step, done, at + 1);
    if (task.kind === "write") {
      host.closeMenu();
      const written = () => (flags[WRITTEN] ?? []) as string[];
      return openWriter(task.chars, task.why, () => {
        // Passing means each was written without help, so the kana now count in the rest of the town too.
        flags[WRITTEN] = [...new Set([...written(), ...[...task.chars].filter((c) => canTrace(c))])];
        host.keep();
        host.chime("good");
        on();
      }, (good) => { if (!good) host.chime("bad"); }, (letter) => fromApp.has(letter) || written().includes(letter));
    }
    const [ja, romaji, en] = task.q, who = whoOf(step);
    const answers = shuffled([
      { reply: task.right, then: task.then, fits: true },
      ...(task.also ?? []).map((a) => ({ ...a, fits: true })),
      ...task.wrong.map((reply) => ({ reply, then: undefined, fits: false })),
    ]);
    // Replies carry their reading and meaning, or are the Japanese reply itself. The rest ask about the line.
    const reply = !!task.then || !!task.right[1];
    const show = (wrong = false, all = false) => {
      const level = all ? 0 : host.level();
      const rows: Row[] = answers.map((a) => ({
        // Only a reply in Japanese can be said; the other tasks ask about the line in English.
        label: a.reply[0], reply: reply ? a.fits : undefined, sub: level ? second(a.reply[1], false, level < 2) : a.reply[1],
        pick: () => {
          if (!a.fits) { host.chime("bad"); return show(true, all); }
          host.chime("good");
          if (a.then) return lines([a.then], who, on);
          on();
        },
      }));
      if (task.listen) rows.push({ label: "もういちど", sub: "mou ichido, hear it again", pick: () => host.speak(ja, who) });
      // With the voice off a listening question is read instead, so nobody has to guess.
      const heard = task.listen && !silent();
      // In a reply task the English says what was said to you. In the others it is the question itself,
      // so it is shown even while listening, with Meaning switched off, and at every level.
      const help = reply
        ? [heard ? "" : helped(romaji, en, all), "Your turn: what do you say back?"]
        : [heard ? "" : helped(romaji, "", all), `Question: ${en}`];
      const held = level && !heard && (helped(romaji, reply ? en : "", all) !== host.help(romaji, reply ? en : "") || answers.some((a) => a.reply[1]));
      if (held) rows.push(hint(() => show(wrong, true)));
      const note = [heard ? "きいて ください: listen, then choose." : "", ...help];
      host.menu(who, rows, [wrong ? "ちがいます, try again." : "", heard ? "" : ja, ...note].filter(Boolean).join("\n"), reply ? undefined : "quiz");
      host.speak(ja, who);
    };
    show();
  }

  function finish(q: Quest) {
    host.chime("bell");
    if (q.yen) host.earn(q.yen);
    const then = tracked(flags);
    host.menu("できました！", [{ label: then ? "つぎ" : "おわり", sub: then ? then.title : "owari, the end", pick: () => { host.closeMenu(); guide(); } }],
      `${q.title}\n${q.end}${q.yen ? `\n¥${q.yen} for your trouble.` : ""}`);
  }

  function play(q: Quest) {
    const step = q.steps[stepOf(flags, q)], who = whoOf(step);
    lines(step.say, who, () => tasks(step, () => lines(step.after ?? [], who, () => {
      advance(flags, q);
      host.keep();
      host.closeMenu();
      if (isDone(flags, q)) return finish(q);
      guide();
    })));
  }

  /** Point the map at the next place, and say what to do there. */
  function guide() {
    const q = tracked(flags);
    if (!q) return;
    const step = q.steps[stepOf(flags, q)];
    host.mark(step.at);
    host.toast(step.goal);
  }

  function openLog() {
    const now = tracked(flags);
    // What is still shut is only counted, so a new player is not faced with a wall of far-off errands.
    const later = active(flags).filter((q) => q !== now && host.shut(q.steps[stepOf(flags, q)].at));
    const rows: Row[] = active(flags).filter((q) => !later.includes(q)).sort((a, b) => Number(b === now) - Number(a === now)).map((q) => ({
      label: q.title,
      sub: `${q.steps[stepOf(flags, q)].goal}${host.shut(q.steps[stepOf(flags, q)].at) ? " (Opens later in the story.)" : ""}`,
      end: q === now ? "Show the way" : "",
      kind: q === now ? "now" as const : "quest" as const,
      pick: () => { track(flags, q.id); host.keep(); host.closeMenu(); guide(); },
    }));
    if (later.length) rows.push({ label: `${later.length} more`, sub: "They open as you go on with the story.", kind: "locked", disabled: true, pick: () => {} });
    for (const q of allQuests()) if (isShown(flags, q) && isDone(flags, q)) rows.push({ label: q.title, sub: "Finished", kind: "done", disabled: true, pick: () => {} });
    const open = allOpen(flags);
    rows.push({ label: open ? "Follow the story" : "Open every place", sub: open ? "Places open as you finish chapters" : "For trying the town without the story", kind: "tool", pick: () => { setAllOpen(flags, !open); host.keep(); openLog(); } });
    host.menu("ものがたり (quests)", rows, now ? "Pick one to see the way on your map." : "Everything is done. おつかれさま！", "journal");
  }

  return {
    openLog,
    guide,
    /** The next place to go, and the chapter it belongs to. For the checks. */
    next() {
      const q = tracked(flags);
      return q ? { id: q.id, step: stepOf(flags, q), at: q.steps[stepOf(flags, q)].at, goal: q.steps[stepOf(flags, q)].goal } : null;
    },
    /** True if a quest had something to say here; the person's usual line is then left out. */
    talk(person: string) {
      const q = waiting(flags, { person });
      if (q) play(q);
      return !!q;
    },
    entered(room: string) {
      const q = waiting(flags, { room });
      if (q) play(q);
    },
    /** Where the marker "!" goes. */
    // Asked for every person and door in every frame, so an answer is kept for a moment.
    waitsFor(at: { person?: string; room?: string }) {
      const now = performance.now();
      if (now - asked > 400) { answers.clear(); asked = now; }
      const key = at.person ?? `room:${at.room}`;
      let yes = answers.get(key);
      if (yes === undefined) answers.set(key, (yes = !!waiting(flags, at)));
      return yes;
    },
    /** Why this zone or region cannot be entered yet, or "" when it can. */
    blocked(place: string) {
      const q = lockOn(flags, place);
      return q ? `まだ いけません。 Finish "${q.title}" first. (Quests can open every place.)` : "";
    },
  };
}

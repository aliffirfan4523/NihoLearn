/**
 * A writing square inside the town's list box, with the app's own stroke checker (lib/strokes).
 * Also keeps which letters the player can write from memory: in the town, or in the app before coming.
 */
import { kanaToRomaji } from "@/lib/japanese-utils";
import type { Point } from "@/lib/strokes/geometry";
import { inkToPath } from "@/lib/strokes/ink";
import { addStroke, canTrace, isGuided, showStroke, startSession, toResult, type Session } from "@/lib/strokes/session";
import type { Game } from "./rooms/api";

const KEY = "letters.written";
/** The app hands over what is already written from memory, after the # of the address. */
const fromApp = [...(new URLSearchParams(location.hash.slice(1)).get("known") ?? "")];

export const known = (game: Game) => new Set([...fromApp, ...((game.save.flags[KEY] as string[] | undefined) ?? [])]);
function learn(game: Game, letter: string) {
  const kept = (game.save.flags[KEY] as string[] | undefined) ?? [];
  if (!kept.includes(letter)) game.save.flags[KEY] = [...kept, letter];
  game.keep();
}

const SVG = "http://www.w3.org/2000/svg";
const shape = (tag: string, attrs: Record<string, string | number>) => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};
const line = (d: string, colour: string, wide = 6) => shape("path", { d, fill: "none", stroke: colour, "stroke-width": wide, "stroke-linecap": "round", "stroke-linejoin": "round" });

const style = document.createElement("style");
style.textContent = "#pad{display:block;margin:8px auto 0;width:min(260px,100%,max(130px,100vh - 200px));aspect-ratio:1;touch-action:none;background:#fff;border:3px solid #2A1C18;border-radius:10px;cursor:crosshair}@media (max-height:420px){#menu:has(#pad) .sheet{display:grid;grid-template-columns:150px 1fr;column-gap:12px;align-content:start}#menu:has(#pad) .noren,#menu:has(#pad) .head{grid-column:1/-1}#menu:has(#pad) #pad{grid-column:1;grid-row:3/5;width:150px;margin:6px 0 0}#menu:has(#pad) #menu-note{grid-column:2;grid-row:3}#menu:has(#pad) #menu-rows{grid-column:2;grid-row:4;margin-top:6px}}";
document.head.append(style);

/**
 * One letter. `trace` draws over the shape; `memory` hides it. `done` gets true when it was written
 * without help, which is what counts as knowing it.
 */
export function writeLetter(game: Game, title: string, letter: string, mode: "trace" | "memory", done: (passed: boolean) => void, meaning = "") {
  const romaji = kanaToRomaji(letter);
  let session: Session = startSession(letter, mode, romaji);
  let drawn: Point[] = [];
  const svg = shape("svg", { id: "pad", viewBox: "0 0 109 109", role: "img", "aria-label": `Writing square for ${mode === "trace" ? letter : romaji}` }) as SVGSVGElement;

  const note = () => document.getElementById("menu-note")!;
  function paint(watch = false) {
    svg.replaceChildren(line("M54.5 6V103M6 54.5H103", "#EFE7FF", 1));
    if (isGuided(session) && session.status !== "done") {
      for (const d of session.paths) svg.append(line(d, "#DCCEFC", 7));
      const path = line(session.paths[session.index], "#A98BEB", 7);
      svg.append(path);
      const [x, y] = session.references[session.index][0];
      svg.append(shape("circle", { cx: x, cy: y, r: 4.5, fill: "#FF7F5C" }));
    }
    for (const stroke of session.ink) svg.append(line(inkToPath(stroke), "#2A1C18"));
    if (watch && session.status !== "done") {
      const shown = line(session.paths[session.index], "#FF7F5C", 5);
      svg.append(shown);
      const long = (shown as SVGPathElement).getTotalLength();
      shown.setAttribute("stroke-dasharray", String(long));
      shown.animate([{ strokeDashoffset: long }, { strokeDashoffset: 0 }], { duration: 700, fill: "forwards" });
    }
    if (drawn.length > 1) svg.append(line(inkToPath(drawn), "#4B2A20"));
    note().textContent = [meaning, session.message.text].filter(Boolean).join("\n");
  }
  const point = (e: PointerEvent): Point => {
    const box = svg.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * 109, ((e.clientY - box.top) / box.height) * 109];
  };
  svg.addEventListener("pointerdown", (e) => {
    if (session.status === "done") return;
    svg.setPointerCapture(e.pointerId);
    drawn = [point(e)];
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drawn.length) return;
    drawn.push(point(e));
    paint();
  });
  const lift = () => {
    if (!drawn.length) return;
    const stroke = drawn;
    drawn = [];
    const before = session.mistakes.length;
    session = addStroke(session, stroke);
    if (session.mistakes.length > before) game.chime("bad");
    if (session.status !== "done") return paint();
    const { passed } = toResult(session);
    if (passed && mode === "memory") learn(game, letter);
    game.chime("good");
    game.speak(letter);
    rows();
  };
  svg.addEventListener("pointerup", lift);
  svg.addEventListener("pointercancel", () => { drawn = []; paint(); });

  function rows() {
    game.menu(title, session.status === "done"
      ? [{ label: "つぎ", sub: "tsugi / Next", pick: () => done(toResult(session).passed) }]
      : [
        { label: "みせて", sub: "misete / Show me", pick: () => { session = showStroke(session); paint(true); } },
        { label: "もういちど", sub: "mou ichido / Start again", pick: () => { session = startSession(letter, mode, romaji); paint(); } },
      ], " ");
    note().after(svg);
    paint();
  }
  rows();
}

/** Letters of a word, one after another: each new one is traced, then written from memory. */
export function learnLetters(game: Game, title: string, letters: string[], done: () => void) {
  const [letter, ...rest] = letters.filter((l) => canTrace(l) && !known(game).has(l));
  if (!letter) return done();
  const again = () => writeLetter(game, title, letter, "memory", (passed) => (passed ? learnLetters(game, title, rest, done) : again()), `Now from memory: ${kanaToRomaji(letter)}`);
  writeLetter(game, title, letter, "trace", again, `A new letter: ${letter} (${kanaToRomaji(letter)})`);
}

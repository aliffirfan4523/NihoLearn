/**
 * The town's writing square, on the app's own stroke checker: each letter once over the pale guide, then from memory.
 * `openWriter(chars, why, done)` shows it over the town. `done` runs only when every letter has been written.
 * It draws its own panel, so nothing in the page needs to know about it.
 */
import { addStroke, showStroke, startSession, toResult, type Session } from "@/lib/strokes/session";
import type { Strictness } from "@/lib/strokes/judge";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { kanaPaths } from "@/lib/strokes/kana-paths";
import { inkToPath } from "@/lib/strokes/ink";
import type { Point } from "@/lib/strokes/geometry";
import { wrote } from "../report";
import n5 from "@/lib/data/kanji-strokes/n5.json";
// Only the N4 kanji the story writes: the whole level would add 120 KB to the town. kanji.test.ts checks them.
import n4 from "./kanji-n4.json";

/** The long-sound mark of katakana has no entry in the kana data: one stroke, left to right. */
const EXTRA_PATHS: Record<string, string[]> = { "ー": ["M18,56C40,54,70,53,91,52"] };
const kanji: Record<string, string[]> = { ...n4, ...n5 };
/** The small kana, which the stroke data has only at full size. */
const SMALL = Object.fromEntries([..."ぁぃぅぇぉゃゅょっァィゥェォャュョッ"].map((c, i) => [c, "あいうえおやゆよつアイウエオヤユヨツ"[i]]));
/** A full-sized letter drawn small and low in the square: absolute points are shrunk and moved, steps only shrunk. */
const shrink = (path: string) => path.replace(/([a-zA-Z])([^a-zA-Z]*)/g, (_, command: string, numbers: string) => {
  const moved = command === command.toUpperCase();
  return command + (numbers.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map((n, i) => (Number(n) * 0.68 + (moved ? (i % 2 ? 30 : 17) : 0)).toFixed(2)).join(",");
});
export const pathsOf = (char: string): string[] => kanaPaths[char] ?? kanji[char] ?? EXTRA_PATHS[char] ?? (kanaPaths[SMALL[char]] ?? []).map(shrink);

/** How the story's kanji are read, so that "from memory" can name the one wanted. */
const READINGS: Record<string, string> = { "山": "yama", "川": "kawa", "木": "ki", "水": "mizu", "火": "hi", "友": "tomo", "月": "tsuki", "人": "hito", "ー": "the long line" };

/** The stroke checking chosen in the app's settings, as the town's other writing pad uses it. */
function strictness(): Strictness | undefined {
  try { return JSON.parse(localStorage.getItem("niholearn-storage") ?? "{}").state?.strokeChecking; } catch { return undefined; }
}

function anyOrder(): boolean {
  try { return JSON.parse(localStorage.getItem("niholearn-storage") ?? "{}").state?.anyOrder === true; } catch { return false; }
}

const BOX = 109, NS = "http://www.w3.org/2000/svg";
const CSS = `#write{position:fixed;inset:0;background:#2a1c1899;display:flex;align-items:center;justify-content:center;z-index:7}
#write .sheet{text-align:center;width:min(360px,calc(100% - 20px))}
#write svg{display:block;margin:6px auto;width:min(288px,82vw,48vh);aspect-ratio:1;background:#fff;border:3px solid #2A1C18;border-radius:10px;touch-action:none;cursor:crosshair}
#write-chars{font:700 15px 'Zen Kaku Gothic New',system-ui,sans-serif;margin:4px 0 0}
#write-said{font-size:13px;min-height:2.7em;margin:4px 0 8px}
#write small{display:block;margin:0 0 12px}
#write .show{stroke-dasharray:1;animation:write-show 1s ease-in-out both}
@keyframes write-show{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
#write .keys{display:flex;gap:8px}#write .keys button{flex:1;padding:4px}
@media (max-height:420px){#write .sheet{width:min(620px,calc(100% - 20px));display:grid;grid-template-columns:auto 1fr;column-gap:14px;align-items:center;text-align:left}#write svg{grid-row:1/5;width:min(300px,calc(100vh - 56px));margin:0}}`;

let panel: HTMLElement | null = null;
export const writing = () => !!panel;
export function closeWriter() {
  panel?.remove();
  panel = null;
}

/** `knows` says which letters the player can already write from memory: those are not traced first. */
export function openWriter(chars: string, why: string, done: () => void, sound?: (good: boolean) => void, knows: (letter: string) => boolean = () => false) {
  closeWriter();
  const letters = [...chars].filter((c) => pathsOf(c).length);
  if (!letters.length) return done();
  if (!document.getElementById("write-style")) document.head.append(Object.assign(document.createElement("style"), { id: "write-style", textContent: CSS }));
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}) => Object.assign(document.createElement(tag), props);
  const draw = (tag: string, attrs: Record<string, string | number>) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  };
  panel = el("div", { id: "write", role: "dialog" });
  panel.setAttribute("aria-label", `Write ${chars}`);
  const sheet = el("div", { className: "sheet px" });
  const title = el("div", { id: "write-chars" });
  const svg = draw("svg", { viewBox: `0 0 ${BOX} ${BOX}`, role: "img", "aria-label": "Writing square. Draw with a finger or the mouse." }) as SVGSVGElement;
  const said = el("p", { id: "write-said" });
  said.setAttribute("aria-live", "polite");
  const keys = el("div", { className: "keys" });
  const help = el("button", { type: "button", className: "px", textContent: "Show me" });
  const next = el("button", { type: "button", className: "px", textContent: "Next" });
  const stop = el("button", { type: "button", className: "px", textContent: "Later" });
  keys.append(stop, help, next);
  const note = el("small");
  sheet.append(title, svg, said, note, keys);
  panel.append(sheet);
  document.body.append(panel);

  let at = 0, memory = knows(letters[0]), showing = false, live: Point[] = [], pen: number | null = null;
  let session: Session;
  /** Only the first go at a letter from memory says anything about memory. */
  const told = new Set<number>();
  const begin = () => {
    const c = letters[at];
    session = startSession(c, memory ? "memory" : "trace", READINGS[c] ?? (kanaToRomaji(c) || undefined), pathsOf(c), strictness(), anyOrder());
    live = []; showing = false;
    // From memory, the line under the square must not show the letters being asked for.
    note.textContent = memory ? letters.reduce((text, letter) => text.replaceAll(letter, "？"), why) : why;
    paint();
  };
  const paint = () => {
    const finished = session.status === "done";
    const result = toResult(session);
    title.textContent = `${letters.map((c, i) => (i < at || (i === at && !memory) ? c : "？")).join(" ")}   ${memory ? "from memory" : "trace it"}`;
    svg.replaceChildren();
    for (const d of ["M54.5,4V105", "M4,54.5H105"]) svg.append(draw("path", { d, stroke: "#E8DCE8", "stroke-width": 0.8, "stroke-dasharray": "3 3", fill: "none" }));
    const stroke = (d: string, colour: string, width = 4.5) => svg.append(draw("path", { d, stroke: colour, "stroke-width": width, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }));
    const guided = session.mode === "trace" || session.revealed;
    if (guided && !finished) {
      if (session.mode === "trace") session.left.forEach((i) => stroke(session.paths[i], "#EADCF8", 7));
      stroke(session.paths[session.left[0]], "#C9B6EF", 7);
      const [x, y] = session.references[session.left[0]][0];
      svg.append(draw("circle", { cx: x, cy: y, r: 4.5, fill: "#FF7F5C" }));
    }
    for (const ink of session.ink) stroke(inkToPath(ink), "#4B2A20");
    if (showing && !finished) {
      // "Show me": the stroke draws itself once, from its start to its end.
      stroke(session.paths[session.left[0]], "#7657B8", 7);
      svg.lastElementChild!.setAttribute("pathLength", "1");
      svg.lastElementChild!.classList.add("show");
    }
    if (live.length > 1) stroke(inkToPath(live), "#7657B8");
    const m = session.message;
    said.textContent = finished && memory && !result.passed ? (result.helpUsed ? "Good. Now once more, without help." : "Nearly. Try it once more from memory.") : [m.title, m.text].filter(Boolean).join(". ");
    help.hidden = finished;
    next.hidden = !finished;
    next.textContent = !memory ? "Now from memory" : !result.passed ? "Try again" : at + 1 < letters.length ? "Next letter" : "Done";
  };
  const where = (e: PointerEvent): Point => {
    const box = svg.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * BOX, ((e.clientY - box.top) / box.height) * BOX];
  };
  svg.addEventListener("pointerdown", (e) => {
    if (pen !== null || e.button !== 0 || session.status === "done") return;
    pen = e.pointerId;
    svg.setPointerCapture(pen);
    live = [where(e)];
  });
  svg.addEventListener("pointermove", (e) => {
    if (e.pointerId !== pen) return;
    live.push(...(e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]).map(where));
    paint();
  });
  const lift = (e: PointerEvent) => {
    if (e.pointerId !== pen) return;
    pen = null;
    const before = session.index, mistakes = session.mistakes.length;
    session = addStroke(session, live);
    live = []; showing = false;
    if (session.index > before) sound?.(true);
    else if (session.mistakes.length > mistakes) sound?.(false);
    if (memory && session.status === "done" && !told.has(at)) { told.add(at); wrote(letters[at], toResult(session).passed); }
    paint();
  };
  svg.addEventListener("pointerup", lift);
  svg.addEventListener("pointercancel", () => { pen = null; live = []; paint(); });
  help.addEventListener("click", () => { session = showStroke(session); showing = true; paint(); });
  stop.addEventListener("click", closeWriter);
  next.addEventListener("click", () => {
    if (!memory) memory = true;
    else if (toResult(session).passed) {
      if (++at >= letters.length) { closeWriter(); return done(); }
      memory = knows(letters[at]);
    }
    begin();
  });
  begin();
  stop.focus();
}

// A writing pad over the town: kana written one stroke at a time, checked like everywhere else in the app.
// Self-contained (its own box and styles), so any part of the town can open it.
import { kanaToRomaji } from "@/lib/japanese-utils";
import { inkToPath, type Point, type Strictness, type TraceMode } from "@/lib/strokes";
import { addStroke, canTrace, isGuided, showStroke, startSession, toResult, type Session } from "@/lib/strokes/session";
import { wrote } from "./report";

export interface PadOptions {
  /** Over the square, such as "Trace it to keep it". */
  title: string;
  /** "trace" (the usual) shows a pale guide; "memory" is a blank square. */
  mode?: TraceMode;
  /** Paths (109 x 109 box, KanjiVG) for anything that is not kana, by character. */
  strokes?: Record<string, string[]>;
  /** Reads a character aloud as it comes up, and from the Hear button. */
  speak?: (text: string) => void;
  /** Every character was written. `mistakes` counts wrong strokes over all of them. The pad is already closed. */
  onDone: (result: { mistakes: number }) => void;
  /** Closed before the end. */
  onClose?: () => void;
}

const BOX = 109;
const CSS = `#pad{position:fixed;inset:0;z-index:7;background:#2a1c18aa;display:flex;align-items:center;justify-content:center}
#pad .sheet{--sq:min(300px,calc(100vw - 48px),calc(100dvh - 260px));width:auto;max-width:calc(100% - 16px);display:grid;grid-template-columns:var(--sq);gap:8px;justify-items:stretch}
#pad .top{display:flex;align-items:center;gap:8px}
#pad .top b{flex:1;font-size:15px;line-height:1.25}
#pad .top button{padding:2px 10px}
#pad .sheet>svg{width:var(--sq);height:var(--sq);box-sizing:border-box;border:2px solid #2A1C18;border-radius:8px;background:#fff;touch-action:none;cursor:crosshair;display:block}
#pad .says{margin:0;min-height:40px;font-size:14px;line-height:1.35;text-align:center}
#pad .says strong{display:block;color:#B3202F}
#pad .keys{display:flex;gap:8px}
#pad .keys button{flex:1}
#pad .show{stroke-dasharray:1;animation:pad-show 1s ease-in-out both}
@keyframes pad-show{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media (max-height:480px) and (orientation:landscape){#pad .sheet{--sq:calc(100dvh - 40px);grid-template-columns:var(--sq) minmax(180px,260px);grid-template-rows:auto 1fr auto;column-gap:12px}#pad .sheet>svg{grid-column:1;grid-row:1/-1}#pad .says{align-self:center}}`;

let open: ((done: boolean) => void) | null = null;
export const padOpen = () => open !== null;
export const closePad = () => open?.(false);

function strictness(): Strictness | undefined {
  try { return JSON.parse(localStorage.getItem("niholearn-storage") ?? "{}").state?.strokeChecking; } catch { return undefined; }
}

function anyOrder(): boolean {
  try { return JSON.parse(localStorage.getItem("niholearn-storage") ?? "{}").state?.anyOrder === true; } catch { return false; }
}

export function openPad(characters: string | string[], options: PadOptions): () => void {
  closePad();
  const { mode = "trace", strokes, speak } = options;
  const all = (typeof characters === "string" ? [...characters] : characters).filter((c) => strokes?.[c] || canTrace(c));
  if (!all.length) { options.onDone({ mistakes: 0 }); return () => {}; }
  if (!document.getElementById("pad-css")) document.head.append(Object.assign(document.createElement("style"), { id: "pad-css", textContent: CSS }));

  const box = document.createElement("div");
  box.id = "pad";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", options.title);
  box.innerHTML = `<div class="px sheet"><div class="top"><b></b><button type="button" class="px" data-do="hear" aria-label="Hear it" title="Hear it"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3.5v11L5 10H2z" fill="currentColor"/><path d="M11 5.5q2.2 2.5 0 5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></button><button type="button" class="px" data-do="close" aria-label="Close" title="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2.6" fill="none"/></svg></button></div><svg viewBox="0 0 ${BOX} ${BOX}" role="img" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg><p class="says" role="status"></p><div class="keys"><button type="button" class="px" data-do="show">Show me</button><button type="button" class="px" data-do="again">Start again</button><button type="button" class="px" data-do="next" hidden></button></div></div>`;
  const svg = box.querySelector<SVGSVGElement>(".sheet > svg")!, title = box.querySelector("b")!, says = box.querySelector(".says")!;
  const button = (what: string) => box.querySelector<HTMLButtonElement>(`[data-do="${what}"]`)!;
  if (!speak) button("hear").hidden = true;

  let at = 0, mistakes = 0, showing = false, session: Session;
  /** Only the first go at a letter says anything about memory. */
  const told = new Set<number>();
  /** The stroke under the pen, or a wrong one left on the screen. */
  let live: Point[] = [], pen: number | null = null;
  const start = () => {
    const c = all[at];
    session = startSession(c, mode, kanaToRomaji(c) || undefined, strokes?.[c], strictness(), anyOrder());
    live = []; showing = false; pen = null;
  };

  const path = (d: string, colour: string, width: number, more = "") => `<path d="${d}" stroke="${colour}" stroke-width="${width}" ${more}/>`;
  function arrow([x1, y1]: Point, [x2, y2]: Point) {
    const length = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / length, uy = (y2 - y1) / length;
    const side = -uy * (BOX / 2 - x1) + ux * (BOX / 2 - y1) > 0 ? 11 : -11, reach = Math.max(length, 16);
    const ax = x1 - uy * side, ay = y1 + ux * side, tx = ax + ux * reach, ty = ay + uy * reach;
    return path(`M${ax} ${ay}L${tx} ${ty}M${tx - ux * 6 - uy * 5} ${ty - uy * 6 + ux * 5}L${tx} ${ty}L${tx - ux * 6 + uy * 5} ${ty - uy * 6 - ux * 5}`, "#2A1C18", 2.4);
  }
  function draw() {
    const { index, status, ink, paths, references } = session;
    const done = status === "done", guided = isGuided(session) && !done, wrong = status === "mistake";
    let inner = path("M54.5 0V109M0 54.5H109", "#D8C5B8", 0.6, `stroke-dasharray="3 3"`);
    if (mode === "trace" && !done) inner += paths.map((d, i) => (i > index ? path(d, "#E4DAF8", 6.5) : "")).join("");
    if (guided) inner += path(paths[index], "#7657B8", 6.5, `data-testid="guide" opacity="${wrong ? 1 : 0.5}"`);
    inner += ink.map((s) => path(inkToPath(s), "#2A1C18", 6, `data-testid="ink"`)).join("");
    if (showing && !done) inner += path(paths[index], "#7657B8", 6.5, `pathLength="1" class="show"`);
    if (guided) {
      const [x, y] = references[index][0];
      inner += `<circle cx="${x}" cy="${y}" r="3.8" fill="#FF7F5C" stroke="#2A1C18" stroke-width=".9"/>`;
      if (wrong && session.mistakes.at(-1)?.kind === "direction") inner += arrow(references[index][2], references[index][9]);
    }
    inner += path(live.length ? inkToPath(live) : "M0 0", pen === null ? "#D63A4F" : "#2A1C18", pen === null ? 3.5 : 6, `data-live ${pen === null ? `stroke-dasharray="1 6"` : ""} ${live.length ? "" : `opacity="0"`}`);
    svg.innerHTML = inner;

    const c = all[at], romaji = kanaToRomaji(c);
    // From memory the letter is the answer, so only its sound is named until it is written.
    svg.setAttribute("aria-label", `Writing square for ${mode === "memory" && !done ? romaji : `${c}, ${romaji}`}`);
    const passed = done && toResult(session).passed;
    title.textContent = done && !passed ? "Once more, without help" : all.length > 1 ? `${options.title} (${at + 1} of ${all.length})` : options.title;
    says.replaceChildren();
    if (session.message.title) says.append(Object.assign(document.createElement("strong"), { textContent: session.message.title }));
    says.append(session.message.text);
    button("show").hidden = done;
    button("next").hidden = !passed;
    button("next").textContent = at + 1 < all.length ? "Next" : "Done";
    button("again").hidden = passed;
    if (passed) button("next").focus();
  }

  const point = (e: PointerEvent): Point[] => {
    const r = svg.getBoundingClientRect(), steps = e.getCoalescedEvents?.() ?? [];
    return (steps.length ? steps : [e]).map((p): Point => [((p.clientX - r.left) / r.width) * BOX, ((p.clientY - r.top) / r.height) * BOX]);
  };
  const redrawLive = () => {
    const el = svg.querySelector("[data-live]")!;
    el.setAttribute("d", inkToPath(live));
    el.setAttribute("stroke", "#2A1C18");
    el.setAttribute("stroke-width", "6");
    el.removeAttribute("stroke-dasharray");
    el.removeAttribute("opacity");
  };
  svg.addEventListener("pointerdown", (e) => {
    // Ignore a resting palm, a second finger and right clicks.
    if (session.status === "done" || pen !== null || e.button !== 0) return;
    svg.setPointerCapture(e.pointerId);
    pen = e.pointerId;
    live = point(e);
    redrawLive();
  });
  svg.addEventListener("pointermove", (e) => { if (pen === e.pointerId) { live = live.concat(point(e)); redrawLive(); } });
  svg.addEventListener("pointerup", (e) => {
    if (pen !== e.pointerId) return;
    pen = null;
    const next = addStroke(session, live);
    if (next === session) { live = []; return draw(); }
    session = next;
    showing = false;
    if (next.status === "mistake") mistakes++;
    else live = [];
    if (mode === "memory" && next.status === "done" && !told.has(at)) { told.add(at); wrote(all[at], toResult(next).passed); }
    draw();
  });
  svg.addEventListener("pointercancel", (e) => { if (pen === e.pointerId) { pen = null; live = []; draw(); } });

  function close(done: boolean) {
    if (open !== close) return;
    open = null;
    removeEventListener("keydown", keys, true);
    box.remove();
    if (done) options.onDone({ mistakes });
    else options.onClose?.();
  }
  const keys = (e: KeyboardEvent) => { if (e.code === "Escape") { e.stopImmediatePropagation(); close(false); } };
  box.addEventListener("click", (e) => {
    const what = (e.target as Element).closest<HTMLElement>("[data-do]")?.dataset.do;
    if (what === "close") close(false);
    else if (what === "hear") speak?.(all[at]);
    else if (what === "show") { session = showStroke(session); live = []; showing = true; draw(); }
    else if (what === "again") { start(); draw(); }
    else if (what === "next") {
      if (at + 1 === all.length) return close(true);
      at++; start(); draw(); speak?.(all[at]);
    }
  });

  open = close;
  addEventListener("keydown", keys, true);
  start();
  document.body.append(box);
  draw();
  button("close").focus();
  speak?.(all[0]);
  return () => close(false);
}

/**
 * The town's writing square, on the app's own stroke checker: each letter once over the pale guide, then from memory.
 * `openWriter(chars, why, done)` shows it over the town. `done` runs only when every letter has been written.
 * It draws its own panel, so nothing in the page needs to know about it.
 */
import { addStroke, showStroke, startSession, toResult, type Session } from "@/lib/strokes/session";
import { kanaPaths } from "@/lib/strokes/kana-paths";
import { inkToPath } from "@/lib/strokes/ink";
import type { Point } from "@/lib/strokes/geometry";
import n5 from "@/lib/data/kanji-strokes/n5.json";
import n4 from "@/lib/data/kanji-strokes/n4.json";

/** The long-sound mark of katakana has no entry in the kana data: one stroke, left to right. */
const EXTRA_PATHS: Record<string, string[]> = { "ー": ["M18,56C40,54,70,53,91,52"] };
const kanji: Record<string, string[]> = { ...n4, ...n5 };
export const pathsOf = (char: string): string[] => kanaPaths[char] ?? kanji[char] ?? EXTRA_PATHS[char] ?? [];

const BOX = 109, NS = "http://www.w3.org/2000/svg";
const CSS = `#write{position:fixed;inset:0;background:#2a1c1899;display:flex;align-items:center;justify-content:center;z-index:7}
#write .sheet{text-align:center;width:min(360px,calc(100% - 20px))}
#write svg{display:block;margin:6px auto;width:min(288px,82vw,48vh);aspect-ratio:1;background:#fff;border:3px solid #2A1C18;border-radius:10px;touch-action:none;cursor:crosshair}
#write-chars{font:700 15px 'Zen Kaku Gothic New',system-ui,sans-serif;margin:4px 0 0}
#write-said{font-size:13px;min-height:2.7em;margin:4px 0 8px}
#write .keys{display:flex;gap:8px}#write .keys button{flex:1;padding:4px}
@media (max-height:420px){#write .sheet{width:min(620px,calc(100% - 20px));display:grid;grid-template-columns:auto 1fr;column-gap:14px;align-items:center;text-align:left}#write svg{grid-row:1/5;width:min(300px,calc(100vh - 56px));margin:0}}`;

let panel: HTMLElement | null = null;
export const writing = () => !!panel;
export function closeWriter() {
  panel?.remove();
  panel = null;
}

export function openWriter(chars: string, why: string, done: () => void, sound?: (good: boolean) => void) {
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
  sheet.append(title, svg, said, el("small", { textContent: why }), keys);
  panel.append(sheet);
  document.body.append(panel);

  let at = 0, memory = false, live: Point[] = [], pen: number | null = null;
  let session: Session;
  const begin = () => {
    session = startSession(letters[at], memory ? "memory" : "trace", undefined, pathsOf(letters[at]));
    live = [];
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
      if (session.mode === "trace") session.paths.forEach((d) => stroke(d, "#EADCF8", 7));
      stroke(session.paths[session.index], "#C9B6EF", 7);
      const [x, y] = session.references[session.index][0];
      svg.append(draw("circle", { cx: x, cy: y, r: 4.5, fill: "#FF7F5C" }));
    }
    for (const ink of session.ink) stroke(inkToPath(ink), "#4B2A20");
    if (live.length > 1) stroke(inkToPath(live), "#7657B8");
    const m = session.message;
    said.textContent = finished && memory && !result.passed ? "Nearly. Try it once more from memory." : [m.title, m.text].filter(Boolean).join(". ");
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
    live = [];
    if (session.index > before) sound?.(true);
    else if (session.mistakes.length > mistakes) sound?.(false);
    paint();
  };
  svg.addEventListener("pointerup", lift);
  svg.addEventListener("pointercancel", () => { pen = null; live = []; paint(); });
  help.addEventListener("click", () => { session = showStroke(session); paint(); });
  stop.addEventListener("click", closeWriter);
  next.addEventListener("click", () => {
    if (!memory) memory = true;
    else if (toResult(session).passed) {
      if (++at >= letters.length) { closeWriter(); return done(); }
      memory = false;
    }
    begin();
  });
  begin();
  stop.focus();
}

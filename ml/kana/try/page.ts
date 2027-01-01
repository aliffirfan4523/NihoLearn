import * as ort from "onnxruntime-web/wasm";
import { loadRecogniser, type Guess, type Script } from "@/lib/recognise/reader";
import type { Point } from "@/lib/strokes/geometry";
import { inkToPath } from "@/lib/strokes/ink";

const ROUND = 20;
const $ = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
const button = (id: string) => $<HTMLButtonElement>(id);
const square = $<SVGSVGElement>("square");
const labels = JSON.parse($("labels").textContent!) as string[];
const isHiragana = (kana: string) => kana < "ゟ";
/** The same drawing in both scripts. */
const TWINS: Record<string, string> = { ヘ: "へ", ベ: "べ", ペ: "ぺ" };
const plain = (kana: string) => TWINS[kana] ?? kana;

let script: Script | undefined;
let ink: Point[][] = [];
let pen: { id: number; points: Point[] } | null = null;
let guesses: Guess[] = [];
let test: { letters: string[]; at: number; wrong: string[] } | null = null;
let turn = 0;

async function unpack(id: string) {
  const bytes = Uint8Array.from(atob($(id).textContent!), (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

ort.env.wasm.wasmBinary = await unpack("runtime");
const reader = await loadRecogniser({ model: await unpack("model"), labels });

function say() {
  if (!test) $("say").textContent = "Draw one letter. It is read on this device.";
  else if (test.at < test.letters.length) {
    const kana = test.letters[test.at];
    $("say").textContent = `${test.at + 1} of ${test.letters.length}: write ${kana} (${isHiragana(kana) ? "hiragana" : "katakana"})`;
  }
}

function draw() {
  const paths = ink.map((stroke) => `<path class="ink" d="${inkToPath(stroke)}"/>`).join("");
  square.innerHTML = `<path class="grid" d="M54.5 0V109M0 54.5H109"/>${paths}<path class="ink" id="live"/>`;
  button("undo").disabled = button("clear").disabled = ink.length === 0;
  button("next").disabled = guesses.length === 0;
  // During a test the guess would give the game away.
  $("guesses").innerHTML = test ? "" : guesses.slice(0, 4).map((g) => `<div><b lang="ja">${g.character}</b>${Math.round(g.chance * 100)}%</div>`).join("");
}

async function read() {
  const mine = ++turn;
  const found = await reader.guess(ink, script);
  if (mine !== turn) return;
  guesses = found;
  draw();
}

function wipe() {
  turn++;
  ink = [];
  guesses = [];
  draw();
}

const toPoint = ({ clientX, clientY }: MouseEvent): Point => {
  const box = square.getBoundingClientRect();
  return [((clientX - box.left) / box.width) * 109, ((clientY - box.top) / box.height) * 109];
};
square.addEventListener("pointerdown", (event) => {
  if (pen || event.button !== 0) return;
  square.setPointerCapture(event.pointerId);
  pen = { id: event.pointerId, points: [toPoint(event)] };
});
square.addEventListener("pointermove", (event) => {
  if (pen?.id !== event.pointerId) return;
  const steps = event.getCoalescedEvents?.() ?? [];
  pen.points.push(...(steps.length ? steps : [event]).map(toPoint));
  $("live").setAttribute("d", inkToPath(pen.points));
});
square.addEventListener("pointerup", (event) => {
  if (pen?.id !== event.pointerId) return;
  ink.push(pen.points);
  pen = null;
  draw();
  void read();
});
square.addEventListener("pointercancel", () => {
  pen = null;
  draw();
});

button("undo").onclick = () => {
  ink.pop();
  guesses = [];
  draw();
  void read();
};
button("clear").onclick = wipe;
for (const id of ["any", "hiragana", "katakana"]) {
  button(id).onclick = () => {
    script = id === "any" ? undefined : (id as Script);
    for (const each of $("scripts").children) each.setAttribute("aria-pressed", String(each.id === id));
    void read();
  };
}

function testing(on: boolean) {
  $("scripts").toggleAttribute("hidden", on);
  $("test").toggleAttribute("hidden", on);
  $("next").toggleAttribute("hidden", !on);
}
button("test").onclick = () => {
  const from = labels.filter((kana) => !script || isHiragana(kana) === (script === "hiragana"));
  const letters = from.map((kana) => ({ kana, at: Math.random() })).sort((a, b) => a.at - b.at).slice(0, ROUND);
  test = { letters: letters.map(({ kana }) => kana), at: 0, wrong: [] };
  $("result").hidden = true;
  testing(true);
  wipe();
  say();
};
button("next").onclick = () => {
  if (!test || guesses.length === 0) return;
  const wanted = test.letters[test.at++];
  if (plain(guesses[0].character) !== plain(wanted)) test.wrong.push(`${wanted} read as ${guesses[0].character}`);
  if (test.at === test.letters.length) {
    $("score").textContent = `${ROUND - test.wrong.length} of ${ROUND} read correctly.${test.wrong.length ? ` Misread: ${test.wrong.join(", ")}.` : ""}`;
    $("result").hidden = false;
    test = null;
    testing(false);
  }
  wipe();
  say();
};

button("test").disabled = false;
draw();
say();

import { pathLength, resample, type Point } from "../../lib/strokes/geometry";
import { inkToPath, roundInk } from "../../lib/strokes/ink";
import { judgeStroke, referenceStrokes } from "../../lib/strokes/judge";
import { kanaPaths } from "../../lib/strokes/kana-paths";

const TESTERS = 5;
const WRONG_PER_KIND = 5;
const BASIC = Object.keys(kanaPaths).slice(0, 92);

type Kind = "traced" | "copied" | "reversed" | "order";
type Task = { kind: Kind; kana: string; stroke?: number };
type Answer = { kind: Kind; right: boolean; note?: string };

const $ = <T extends Element>(id: string) => document.getElementById(id) as unknown as T;
const square = $<SVGSVGElement>("square");

let tasks: Task[] = [];
let tester = 0;
let at = 0;
let ink: Point[][] = [];
const answers: Answer[][] = [];
let pen: { id: number; points: Point[] } | null = null;
const pointers = new Set<string>();

/** Every fifth kana, half traced and half copied on a blank square, then ten wrong on purpose. */
function tasksFor(set: number): Task[] {
  const letters = BASIC.filter((_, i) => i % TESTERS === set - 1);
  const good = letters.map((kana, i): Task => ({ kana, kind: i % 2 ? "copied" : "traced" }));
  good.sort((a, b) => Number(a.kind === "copied") - Number(b.kind === "copied"));
  const several = letters.filter((kana) => kanaPaths[kana].length > 1);
  const wrong = Array.from({ length: WRONG_PER_KIND }, (_, i): Task[] => {
    const back = several[i % several.length];
    const swap = several[(i + WRONG_PER_KIND) % several.length];
    return [
      { kind: "reversed", kana: back, stroke: i % kanaPaths[back].length },
      { kind: "order", kana: swap, stroke: i % (kanaPaths[swap].length - 1) },
    ];
  }).flat();
  return [...good, ...wrong];
}

const isWrongOnPurpose = (task: Task) => task.stroke !== undefined;
const strokesWanted = (task: Task) => (isWrongOnPurpose(task) ? 1 : kanaPaths[task.kana].length);

function draw() {
  const task = tasks[at];
  const paths = kanaPaths[task.kana];
  const references = referenceStrokes(task.kana);
  const finished = ink.length >= strokesWanted(task);
  const parts = ['<path class="grid" d="M54.5 0V109M0 54.5H109"/>'];

  if (task.kind !== "copied") {
    // For a stroke out of order, the line to follow is the one after the one due.
    const due = task.stroke ?? ink.length;
    const shown = task.kind === "order" ? due + 1 : due;
    paths.forEach((d, i) => {
      if (isWrongOnPurpose(task) && i < due) parts.push(`<path class="ink" d="${d}"/>`);
      else if (i !== shown) parts.push(`<path class="guide" d="${d}"/>`);
    });
    if (!finished) {
      const start = task.kind === "reversed" ? references[shown].at(-1)! : references[shown][0];
      parts.push(`<path class="now" d="${paths[shown]}"/><circle class="dot" cx="${start[0]}" cy="${start[1]}" r="3.8"/>`);
    }
  }
  for (const stroke of ink) parts.push(`<path class="ink" d="${inkToPath(stroke)}"/>`);
  parts.push('<path class="ink" id="live"/>');
  square.innerHTML = parts.join("");

  $<SVGSVGElement>("model").innerHTML = paths
    .map((d, i) => {
      const [x, y] = references[i][0];
      return `<path class="guide" d="${d}"/><text class="n" x="${Math.max(1, x - 11)}" y="${Math.max(13, y + 4)}">${i + 1}</text>`;
    })
    .join("");
  $("model").toggleAttribute("hidden", task.kind !== "copied");

  $("say").textContent = finished
    ? "Tap Next."
    : task.kind === "copied"
      ? `Copy this letter in the empty square. Now stroke ${ink.length + 1} of ${paths.length}.`
      : "Trace the purple line. Start at the dot and lift at the end.";
  $("where").textContent = `${at + 1} of ${tasks.length}`;
  $<HTMLButtonElement>("next").disabled = !finished;
  $<HTMLButtonElement>("redo").disabled = ink.length === 0;
}

function judge(drawn: Point[]): Answer {
  const task = tasks[at];
  const references = referenceStrokes(task.kana);
  const index = task.stroke ?? ink.length;
  const verdict = judgeStroke({
    ink: drawn,
    references,
    index,
    mode: task.kind === "copied" ? "memory" : "trace",
    accepted: isWrongOnPurpose(task) ? references.slice(0, index) : ink,
  });
  const right = isWrongOnPurpose(task) ? verdict.kind !== "ok" : verdict.kind === "ok";
  if (right) return { kind: task.kind, right };
  // Enough to replay the misjudged stroke later.
  const detail = "detail" in verdict ? verdict.detail : "";
  const line = roundInk(resample(drawn, 12)).map((p) => p.map(Math.round).join(",")).join(" ");
  return { kind: task.kind, right, note: `${task.kana}${index + 1} ${task.kind} ${verdict.kind} ${detail} [${line}]` };
}

const toPoint = ({ clientX, clientY }: MouseEvent): Point => {
  const box = square.getBoundingClientRect();
  return [((clientX - box.left) / box.width) * 109, ((clientY - box.top) / box.height) * 109];
};

square.addEventListener("pointerdown", (event) => {
  if (pen || event.button !== 0 || ink.length >= strokesWanted(tasks[at])) return;
  square.setPointerCapture(event.pointerId);
  pointers.add(event.pointerType);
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
  const { points } = pen;
  pen = null;
  if (points.length > 1 && pathLength(points) >= 4) {
    (answers[at] ??= []).push(judge(points));
    ink.push(points);
  }
  draw();
});
square.addEventListener("pointercancel", () => {
  pen = null;
  draw();
});

$("redo").addEventListener("click", () => {
  ink = [];
  answers[at] = [];
  draw();
});
$("next").addEventListener("click", () => {
  at += 1;
  ink = [];
  if (at < tasks.length) draw();
  else finish();
});

function finish() {
  const all = answers.flat();
  const tally = (...kinds: Kind[]) => {
    const these = all.filter((answer) => kinds.includes(answer.kind));
    return `${these.filter((answer) => answer.right).length}/${these.length}`;
  };
  const rows = [
    ["Traced strokes accepted", tally("traced")],
    ["Copied strokes accepted", tally("copied")],
    ["Backwards strokes caught", tally("reversed")],
    ["Out-of-order strokes caught", tally("order")],
  ];
  $("score").innerHTML = rows.map(([name, value]) => `<tr><td>${name}</td><td>${value}</td></tr>`).join("");
  $<HTMLTextAreaElement>("result").value = [
    `NihoLearn handwriting test 1, tester ${tester}, ${[...pointers].join("+")}, square ${Math.round(squareWidth)}px`,
    ...rows.map(([name, value]) => `${name}: ${value}`),
    ...all.flatMap((answer) => answer.note ?? []),
  ].join("\n");
  $("test").toggleAttribute("hidden", true);
  $("end").toggleAttribute("hidden", false);
  scrollTo(0, 0);
}

$("copy").addEventListener("click", async () => {
  const box = $<HTMLTextAreaElement>("result");
  try {
    await navigator.clipboard.writeText(box.value);
    $("copied").textContent = "Copied. Now paste it to the person who asked you.";
  } catch {
    box.focus();
    box.select();
    $("copied").textContent = "Copying was blocked. Press and hold the text below to copy it.";
  }
});

let squareWidth = 0;
for (let set = 1; set <= TESTERS; set++) {
  const button = document.createElement("button");
  button.textContent = String(set);
  button.addEventListener("click", () => {
    tester = set;
    tasks = tasksFor(set);
    $("intro").toggleAttribute("hidden", true);
    $("test").toggleAttribute("hidden", false);
    squareWidth = square.getBoundingClientRect().width;
    draw();
    scrollTo(0, 0);
  });
  $("sets").append(button);
}

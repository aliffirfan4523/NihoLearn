"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { inkToPath, type Point, type Strictness, type TraceMode, type TraceResult } from "@/lib/strokes";
import { addStroke, isGuided, showStroke, startSession, toResult } from "@/lib/strokes/session";
import styles from "./TraceSquare.module.css";

const BOX = 109;

type Props = {
  character: string;
  /** "trace" shows a pale guide; "memory" is a blank square. */
  mode?: TraceMode;
  romaji?: string;
  /** For anything but kana: KanjiVG paths in writing order, in a 109 x 109 box. */
  strokes?: string[];
  /** How closely the shape must match; order and direction always count. Defaults to the learner's setting. */
  strictness?: Strictness;
  /** Called once each time the letter is finished. */
  onComplete?: (result: TraceResult) => void;
};

/**
 * A square to write one kana in, checked stroke by stroke.
 * To move to another letter or mode, change the `key`.
 */
export function TraceSquare(props: Props) {
  const chosen = useStore((state) => state.strokeChecking);
  const strictness = props.strictness ?? chosen;
  // The square reads the level when it starts, so another level is a new square.
  return <Square key={strictness} {...props} strictness={strictness} />;
}

function Square({ character, mode = "trace", romaji, strokes, strictness, onComplete }: Props) {
  const [session, setSession] = useState(() => startSession(character, mode, romaji, strokes, strictness));
  /** The stroke under the pen, or the wrong one just drawn. */
  const [live, setLive] = useState<Point[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [showing, setShowing] = useState(0);
  const pen = useRef<{ id: number; points: Point[] } | null>(null);

  const { index, status, message, ink, paths, references } = session;
  const done = status === "done";
  const guided = isGuided(session) && !done;
  const wrongWay = status === "mistake" && guided && session.mistakes.at(-1)?.kind === "direction";
  const start = done ? null : references[index][0];

  function pointsFrom(event: PointerEvent<SVGSVGElement>): Point[] {
    const box = event.currentTarget.getBoundingClientRect();
    const steps = event.nativeEvent.getCoalescedEvents?.() ?? [];
    return (steps.length > 0 ? steps : [event.nativeEvent]).map(({ clientX, clientY }) => [
      ((clientX - box.left) / box.width) * BOX,
      ((clientY - box.top) / box.height) * BOX,
    ]);
  }

  function penDown(event: PointerEvent<SVGSVGElement>) {
    // Ignore a resting palm or second finger, and right clicks.
    if (done || pen.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pen.current = { id: event.pointerId, points: pointsFrom(event) };
    setDrawing(true);
    setLive(pen.current.points);
  }

  function penMove(event: PointerEvent<SVGSVGElement>) {
    if (pen.current?.id !== event.pointerId) return;
    pen.current.points = [...pen.current.points, ...pointsFrom(event)];
    setLive(pen.current.points);
  }

  function penUp(event: PointerEvent<SVGSVGElement>) {
    if (pen.current?.id !== event.pointerId) return;
    const next = addStroke(session, pen.current.points);
    pen.current = null;
    setDrawing(false);
    if (next.status !== "mistake" || next === session) setLive([]); // a wrong stroke stays, in red
    if (next === session) return;
    setShowing(0);
    setSession(next);
    if (next.status === "done") onComplete?.(toResult(next));
  }

  function penCancel(event: PointerEvent<SVGSVGElement>) {
    if (pen.current?.id !== event.pointerId) return;
    pen.current = null;
    setDrawing(false);
    setLive([]);
  }

  function showMe() {
    setSession(showStroke(session));
    setLive([]);
    setShowing((count) => count + 1);
  }

  function startAgain() {
    setSession(startSession(character, mode, romaji, strokes, strictness));
    setLive([]);
    setShowing(0);
  }

  const mistake = status === "mistake";
  // From memory, the letter itself is the answer, so only its sound is named.
  const names = mode === "memory" && !done ? [romaji] : [character, romaji];
  const name = names.filter(Boolean).join(", ");
  const label = name ? `Writing square for ${name}` : "Writing square";
  return (
    <div className="w-full">
      <div className="border-[1.5px] border-line">
        <svg
          viewBox={`0 0 ${BOX} ${BOX}`}
          role="img"
          aria-label={label}
          onPointerDown={penDown}
          onPointerMove={penMove}
          onPointerUp={penUp}
          onPointerCancel={penCancel}
          className={cn("block aspect-square w-full touch-none select-none bg-sheet", !done && "cursor-crosshair")}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M54.5 0V109M0 54.5H109" className="stroke-line" strokeWidth={0.6} strokeDasharray="3 3" />

          {mode === "trace" &&
            !done &&
            paths.map((d, i) => i > index && <path key={i} d={d} className="stroke-guide" strokeWidth={6.5} />)}
          {guided && (
            <path
              data-testid="guide"
              d={paths[index]}
              className={cn("stroke-stroke-right", !mistake && "opacity-50")}
              strokeWidth={6.5}
            />
          )}

          {ink.map((stroke, i) => (
            <path key={i} data-testid="ink" d={inkToPath(stroke)} className="stroke-ink" strokeWidth={6} />
          ))}

          {showing > 0 && !done && (
            <path
              key={showing}
              d={paths[index]}
              pathLength={1}
              className={cn("stroke-stroke-right", styles.showMe)}
              strokeWidth={6.5}
            />
          )}

          {guided && start && (
            <circle cx={start[0]} cy={start[1]} r={3.8} className="fill-start stroke-on-start" strokeWidth={0.9} />
          )}
          {wrongWay && <DirectionArrow stroke={references[index]} />}

          {live.length > 0 && (
            <path
              d={inkToPath(live)}
              className={drawing ? "stroke-ink" : "stroke-mark"}
              strokeWidth={drawing ? 6 : 3.5}
              strokeDasharray={drawing ? undefined : "1 6"}
            />
          )}
        </svg>

        <div
          role="status"
          className={cn(
            "flex min-h-[92px] flex-col justify-center gap-1 px-4 py-3 text-[17px] leading-snug",
            mistake ? "border-t-2 border-mark bg-sheet text-ink" : "bg-start font-bold text-on-start"
          )}
        >
          {message.title && <strong className="text-[19px] text-mark-text">{message.title}</strong>}
          <span>{message.text}</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <SquareButton onClick={showMe} disabled={done}>
          Show me
        </SquareButton>
        <SquareButton onClick={startAgain}>Start again</SquareButton>
      </div>
    </div>
  );
}

function SquareButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="min-h-[52px] rounded-[10px] border-[1.5px] border-current px-4 text-[17px] font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-start disabled:opacity-50"
    />
  );
}

/** Points the way beside the first part of the stroke, on whichever side has room. */
function DirectionArrow({ stroke }: { stroke: Point[] }) {
  const [from, to] = [stroke[2], stroke[9]];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [ux, uy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const side = 11;
  const towardsMiddle = -uy * (BOX / 2 - from[0]) + ux * (BOX / 2 - from[1]) > 0 ? side : -side;
  const [ox, oy] = [-uy * towardsMiddle, ux * towardsMiddle];
  const reach = Math.max(length, 16);
  const tip: Point = [from[0] + ox + ux * reach, from[1] + oy + uy * reach];
  const wing = (turn: 1 | -1) => `${tip[0] - ux * 6 - uy * 5 * turn} ${tip[1] - uy * 6 + ux * 5 * turn}`;
  return (
    <path
      d={`M${from[0] + ox} ${from[1] + oy}L${tip.join(" ")}M${wing(1)}L${tip.join(" ")}L${wing(-1)}`}
      className="stroke-ink"
      strokeWidth={2.4}
    />
  );
}

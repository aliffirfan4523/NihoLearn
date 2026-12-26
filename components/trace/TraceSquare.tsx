"use client";

import { useState, type ReactNode } from "react";
import { BOX, usePen } from "@/components/trace/usePen";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { inkToPath, type Point, type Strictness, type TraceMode, type TraceResult } from "@/lib/strokes";
import { addStroke, isGuided, showStroke, startSession, toResult } from "@/lib/strokes/session";
import styles from "./TraceSquare.module.css";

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
  /** For a panel over the street: the text and buttons stand beside the square where the screen is low. */
  panel?: {
    /** Above the text. */
    top: ReactNode;
    /** Takes the place of the buttons, once there is something else to do. */
    end?: ReactNode;
  };
};

/**
 * A square to write one kana in, checked stroke by stroke.
 * To move to another letter or mode, change the `key`.
 */
export function TraceSquare(props: Props) {
  const chosen = useStore((state) => state.strokeChecking);
  const anyOrder = useStore((state) => state.anyOrder);
  const strictness = props.strictness ?? chosen;
  // The square reads these when it starts, so another choice is a new square.
  return <Square key={`${strictness} ${anyOrder}`} {...props} strictness={strictness} anyOrder={anyOrder} />;
}

function Square({ character, mode = "trace", romaji, strokes, strictness, anyOrder, onComplete, panel }: Props & { anyOrder: boolean }) {
  const [session, setSession] = useState(() => startSession(character, mode, romaji, strokes, strictness, anyOrder));
  const [showing, setShowing] = useState(0);

  const { left, status, message, ink, paths, references } = session;
  const done = status === "done";
  const guided = isGuided(session) && !done;
  const wrongWay = status === "mistake" && guided && session.mistakes.at(-1)?.kind === "direction";
  const next = left[0];
  const start = done ? null : references[next][0];

  const pen = usePen(!done, (stroke) => {
    const next = addStroke(session, stroke);
    if (next === session) return false;
    setShowing(0);
    setSession(next);
    if (next.status === "done") onComplete?.(toResult(next));
    return next.status === "mistake"; // a wrong stroke stays, in red
  });

  function showMe() {
    setSession(showStroke(session));
    pen.clear();
    setShowing((count) => count + 1);
  }

  function startAgain() {
    setSession(startSession(character, mode, romaji, strokes, strictness, anyOrder));
    pen.clear();
    setShowing(0);
  }

  const mistake = status === "mistake";
  // From memory, the letter itself is the answer, so only its sound is named.
  const names = mode === "memory" && !done ? [romaji] : [character, romaji];
  const name = names.filter(Boolean).join(", ");
  const label = name ? `Writing square for ${name}` : "Writing square";
  const square = (
    <svg
      viewBox={`0 0 ${BOX} ${BOX}`}
      role="img"
      aria-label={label}
      {...pen.handlers}
      className={cn("block aspect-square w-full touch-none select-none bg-sheet", !done && "cursor-crosshair")}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M54.5 0V109M0 54.5H109" className="stroke-line" strokeWidth={0.6} strokeDasharray="3 3" />

      {mode === "trace" &&
        !done &&
        paths.map((d, i) => i !== next && left.includes(i) && <path key={i} d={d} className="stroke-guide" strokeWidth={6.5} />)}
      {guided && (
        <path
          data-testid="guide"
          d={paths[next]}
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
          d={paths[next]}
          pathLength={1}
          className={cn("stroke-stroke-right", styles.showMe)}
          strokeWidth={6.5}
        />
      )}

      {guided && start && (
        <circle cx={start[0]} cy={start[1]} r={3.8} className="fill-start stroke-on-start" strokeWidth={0.9} />
      )}
      {wrongWay && <DirectionArrow stroke={references[next]} />}

      {pen.live.length > 0 && (
        <path
          d={inkToPath(pen.live)}
          className={pen.drawing ? "stroke-ink" : "stroke-mark"}
          strokeWidth={pen.drawing ? 6 : 3.5}
          strokeDasharray={pen.drawing ? undefined : "1 6"}
        />
      )}
    </svg>
  );
  const text = (
    <div
      role="status"
      className={cn(
        "flex min-h-[92px] max-md:min-h-[64px] max-md:py-2 flex-col justify-center gap-1 px-4 py-3 text-[17px] leading-snug",
        mistake ? "border-t-2 border-mark bg-sheet text-ink" : "bg-start font-bold text-on-start"
      )}
    >
      {message.title && <strong className="text-[19px] text-mark-text">{message.title}</strong>}
      <span>{message.text}</span>
    </div>
  );
  const buttons = (
    <div className="grid grid-cols-2 gap-3">
      <SquareButton onClick={showMe} disabled={done}>
        Show me
      </SquareButton>
      <SquareButton onClick={startAgain}>Start again</SquareButton>
    </div>
  );

  if (panel) {
    return (
      <div className={styles.panel}>
        <div className={styles.top}>{panel.top}</div>
        <div className={cn("px", styles.square)}>{square}</div>
        <div className={cn("px", styles.text)}>{text}</div>
        <div>{panel.end ?? buttons}</div>
      </div>
    );
  }
  return (
    <div className="mx-auto w-full max-md:max-w-[var(--square,100%)]">
      <div className="px">
        {square}
        {text}
      </div>
      <div className="mt-3">{buttons}</div>
    </div>
  );
}

function SquareButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="px-key min-h-[56px] max-md:min-h-[50px] bg-sheet px-4 pb-1 text-[17px] font-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-start disabled:opacity-50"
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

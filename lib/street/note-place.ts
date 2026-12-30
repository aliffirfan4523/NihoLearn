/** Something in a top corner of the street that the note must not cover, in pixels. */
export interface Held { left: number; top: number; right: number; bottom: number; /** The corner it belongs to. A long row of buttons can reach past the middle. */ corner: "left" | "right" }

/**
 * Where the note over a person or a thing goes. Each button, map and switch is looked at by itself, so only what is
 * level with the note pushes it aside, and the note may slide down under something to stay over who is speaking.
 */
export function noteCorner({ wanted, top, lowest, width, height, box, held }: {
  /** The left edge that centres the note on the speaker. */
  wanted: number;
  top: number;
  /** As far down as the note may go without covering the speaker or Tama. */
  lowest: number;
  width: number;
  height: number;
  box: number;
  held: Held[];
}) {
  const at = (top: number) => {
    let from = 10;
    let to = box;
    for (const piece of held) {
      if (piece.top >= top + height || top >= piece.bottom) continue;
      if (piece.corner === "left") from = Math.max(from, piece.right + 14);
      else to = Math.min(to, piece.left);
    }
    // Pushed past its margin by the left corner, with nothing on the right, it gives up most of that margin.
    const margin = to === box && from > box - width - 10 ? 4 : 10;
    return { left: Math.min(box - width - margin, Math.max(from, Math.min(to - width - 10, wanted))), top };
  };
  let best = at(top);
  const under = held.map((piece) => piece.bottom + 8).filter((y) => y > top && y <= lowest).sort((a, b) => a - b);
  for (const y of under) {
    const next = at(y);
    if (Math.abs(next.left - wanted) < Math.abs(best.left - wanted) - 4) best = next;
  }
  return best;
}

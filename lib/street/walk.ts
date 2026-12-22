/** How Tama moves: plain maths in scene units, so it can be tested without a browser. y grows downwards. */

export interface Ledge { x: number; width: number; y: number }

export interface Ground {
  width: number;
  /** Where the ground changes height, from left to right. The first one starts at 0. */
  steps: { from: number; y: number }[];
  /** Tama can jump up through these and stand on them. */
  ledges: Ledge[];
}

export interface Cat {
  /** The middle of the cat. */
  x: number;
  /** The soles of its feet. */
  y: number;
  fall: number;
  facing: 1 | -1;
  standing: boolean;
  moving: boolean;
}

export interface Keys { way: -1 | 0 | 1; jump: boolean; /** Lets go of a roof, plank or crate. */ drop?: boolean }

export const SPEED = 46;
const GRAVITY = 230;
const JUMP = 90;
/** The highest step the cat walks up without jumping. */
const STEP_UP = 4;
const HALF = 5;
const TICK = 1 / 120;

export function groundAt({ steps }: Ground, x: number): number {
  let y = steps[0].y;
  for (const step of steps) if (step.from <= x) y = step.y;
  return y;
}

/** The highest ground under the cat's feet. */
const under = (ground: Ground, x: number) => Math.min(groundAt(ground, x - HALF + 2), groundAt(ground, x + HALF - 2));

export function placeCat(ground: Ground, x: number, facing: 1 | -1 = 1): Cat {
  const inside = clampX(ground, x);
  return { x: inside, y: under(ground, inside), fall: 0, facing, standing: true, moving: false };
}

const clampX = ({ width }: Ground, x: number) => Math.min(width - HALF, Math.max(HALF, x));

/** Moves the cat on by `seconds`. A long gap, such as a hidden tab, counts as a short one. */
export function moveCat(ground: Ground, cat: Cat, keys: Keys, seconds: number): Cat {
  let now = cat;
  for (let left = Math.min(seconds, 0.1); left > 1e-6; left -= TICK) now = tick(ground, now, keys, Math.min(left, TICK));
  return now;
}

function tick(ground: Ground, cat: Cat, { way, jump, drop }: Keys, dt: number): Cat {
  let { x, y, fall, standing } = cat;
  const wanted = clampX(ground, x + way * SPEED * dt);
  // A wall is ground more than one step higher than the feet.
  if (y - under(ground, wanted) <= STEP_UP) x = wanted;
  const moving = x !== cat.x;

  const floor = under(ground, x);
  if (standing && jump) {
    fall = -JUMP;
    standing = false;
  }
  if (standing && drop && ledgeAt(ground, x, y)) {
    y += 0.5;
    standing = false;
  }
  if (standing) {
    if (y >= floor || floor - y <= STEP_UP && !ledgeAt(ground, x, y)) y = floor;
    else if (!ledgeAt(ground, x, y)) standing = false;
  } else {
    const before = y;
    fall += GRAVITY * dt;
    y += fall * dt;
    const landing = fall < 0 ? undefined : ground.ledges.find((l) => holds(l, x) && before <= l.y + 0.01 && y >= l.y);
    if (landing && landing.y <= floor) y = landing.y;
    if (y >= floor) y = floor;
    if (fall >= 0 && (y === floor || landing)) {
      fall = 0;
      standing = true;
    }
  }
  return { x, y, fall: standing ? 0 : fall, facing: way || cat.facing, standing, moving };
}

const holds = (ledge: Ledge, x: number) => x >= ledge.x - 2 && x <= ledge.x + ledge.width + 2;
const ledgeAt = (ground: Ground, x: number, y: number) => ground.ledges.find((l) => holds(l, x) && Math.abs(l.y - y) < 0.01);

/** The left edge of what is in view. A place narrower than the view sits in the middle. `past` is how far it may look beyond both ends, `pastStart` beyond the left one. */
export function cameraX(width: number, view: number, x: number, past = 0, pastStart = past): number {
  if (width + past + pastStart <= view) return (width - view) / 2;
  return Math.min(width - view + past, Math.max(0 - pastStart, x - view / 2));
}

/** The nearest thing within reach. What can only be reached from up here, such as on this roof, comes before what stands below. */
export function within<T extends { x: number; reach: number; stand?: number }>(spots: T[], x: number, y?: number): T | null {
  let best: T | null = null;
  for (const spot of spots) {
    const away = Math.abs(spot.x - x);
    if (away > spot.reach || (spot.stand !== undefined && (y === undefined || Math.abs(spot.stand - y) > 0.5))) continue;
    const up = spot.stand !== undefined;
    const bestUp = best?.stand !== undefined;
    if (!best || (up !== bestUp ? up : away < Math.abs(best.x - x))) best = spot;
  }
  return best;
}

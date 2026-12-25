/**
 * What the town seen from above keeps about a learner (money, bag, and everything found or done), and how the
 * copies of two devices are put together.
 */
export interface Town25Save {
  yen: number;
  bag: Record<string, number>;
  flags: Record<string, unknown>;
}

export interface Kept {
  /** Goes up with every change stored in the account. 0 means nothing is stored there. */
  rev: number;
  save: Town25Save;
}

/** The town's own starting money (lib/town25/main.ts). */
export const NEW_SAVE: Town25Save = { yen: 3000, bag: {}, flags: {} };
export const MOST_CHARACTERS = 500_000;

const plain = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export function cleanTown25(value: unknown): Town25Save | null {
  if (!plain(value)) return null;
  const { yen, bag, flags } = value;
  if (typeof yen !== "number" || !Number.isFinite(yen) || yen < 0 || !plain(bag) || !plain(flags)) return null;
  if (!Object.values(bag).every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)) return null;
  if (JSON.stringify(value).length > MOST_CHARACTERS) return null;
  return { yen, bag: bag as Record<string, number>, flags };
}

/** Equal whatever order the names are in: the database does not keep it. */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((one, i) => same(one, b[i]));
  if (!plain(a) || !plain(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && same(a[key], b[key]));
}

/** What changed here since `base`, put onto the other copy. Where both changed one thing, this device wins. */
function join(base: unknown, mine: unknown, theirs: unknown): unknown {
  if (same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  if (plain(mine) && plain(theirs)) {
    const was = plain(base) ? base : {};
    const names = new Set([...Object.keys(theirs), ...Object.keys(mine)]);
    const joined = [...names].map((name) => [name, join(was[name], mine[name], theirs[name])]);
    return Object.fromEntries(joined.filter(([, value]) => value !== undefined));
  }
  // Lists of things found: what either device added stays.
  if (Array.isArray(mine) && Array.isArray(theirs) && [...mine, ...theirs].every((one) => typeof one !== "object")) {
    const was: unknown[] = Array.isArray(base) ? base : [];
    const gone = was.filter((one) => !mine.includes(one) || !theirs.includes(one));
    return [...new Set([...theirs, ...mine])].filter((one) => !gone.includes(one));
  }
  return mine;
}

export function joinSaves(base: Town25Save, mine: Town25Save, theirs: Town25Save): Town25Save {
  // Money and things are counted: what was earned or spent on each device adds up.
  const count = (was = 0, here = 0, there = 0) => Math.max(0, there + here - was);
  const names = new Set([...Object.keys(mine.bag), ...Object.keys(theirs.bag)]);
  const bag = [...names].map((name) => [name, count(base.bag[name], mine.bag[name], theirs.bag[name])] as const);
  return {
    yen: count(base.yen, mine.yen, theirs.yen),
    bag: Object.fromEntries(bag.filter(([, n]) => n > 0)),
    flags: join(base.flags, mine.flags, theirs.flags) as Record<string, unknown>,
  };
}

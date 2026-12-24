import { HIRAGANA_SHOPS, type Shop } from "@/lib/street/shops";

/** The learner's own strokes, as points in the 109 x 109 KanjiVG box. */
export type Ink = [x: number, y: number][][];

/** One kana row, as `getWrittenRows` in lib/reviews reports it. */
export interface WrittenRow {
  type: string;
  letters: { character: string; written: boolean; /** Counted as written because the skip test was passed. */ skipped?: boolean; strokes: Ink | null; /** Model strokes, for letters that are not kana. */ model?: string[] }[];
}

export interface SignLetter {
  character: string;
  /** Own handwriting, or null to fall back to the model strokes. */
  ink: Ink | null;
  model?: string[];
}

export interface ShopProgress {
  shop: Shop;
  written: number;
  total: number;
  open: boolean;
  missing: string[];
  /** Letters of this shop the skip test let the learner off writing. */
  skipped: string[];
  sign: SignLetter[];
  /** Model strokes of the shop's own letters, where they are not kana. */
  models?: Record<string, string[]>;
}

export interface StreetProgress {
  shops: ShopProgress[];
  openCount: number;
  /** The shop to work on next: the first one that is not open yet. */
  next: ShopProgress | null;
}

export function buildStreet(rows: WrittenRow[], shops: Shop[] = HIRAGANA_SHOPS): StreetProgress {
  const written = new Map(
    rows.flatMap((row) => row.letters.filter((l) => l.written).map((l) => [l.character, l.strokes] as const)),
  );
  const skipped = new Set(rows.flatMap((row) => row.letters.filter((l) => l.skipped).map((l) => l.character)));
  const models = new Map(rows.flatMap((row) => row.letters.flatMap((l) => (l.model ? [[l.character, l.model] as const] : []))));
  const progress = shops.map((shop): ShopProgress => {
    const missing = shop.letters.filter((c) => !written.has(c));
    const open = missing.length === 0;
    return {
      shop,
      written: shop.letters.length - missing.length,
      total: shop.letters.length,
      open,
      missing,
      skipped: shop.letters.filter((c) => skipped.has(c)),
      sign: [...shop.sign].map((character) => ({
        character,
        ink: open ? (written.get(character) ?? null) : null,
        model: models.get(character),
      })),
      models: Object.fromEntries(shop.letters.flatMap((l) => (models.has(l) ? [[l, models.get(l)!]] : []))),
    };
  });
  return {
    shops: progress,
    openCount: progress.filter((s) => s.open).length,
    next: progress.find((s) => !s.open) ?? null,
  };
}

export function shopStatus(s: ShopProgress): string {
  if (s.open) return "Open";
  if (s.written > 0) return `${s.written} of ${s.total} letters`;
  return `Learn ${s.shop.letters.join("")}`;
}

/** "ぬ", "ぬ and の", "ぬ, ね and の" */
export function listLetters(letters: string[]): string {
  if (letters.length < 2) return letters.join("");
  return `${letters.slice(0, -1).join(", ")} and ${letters[letters.length - 1]}`;
}

// The pairs game, without the drawing.
import { meanTheSame } from "./words";
import { shuffle } from "./steps";

export const PAIRS = 6;

/** Two cards that belong together. */
export interface Pair {
  id: string;
  japanese: string;
  /** Kana under a word written in kanji. */
  reading?: string;
  /** The sound of a letter, or the meaning of a word. */
  latin: string;
}

export interface PairCard {
  pair: Pair;
  side: "japanese" | "latin";
}

export interface PairGame {
  cards: PairCard[];
  /** Places of the cards turned over now: none, one, or two that do not match. */
  open: number[];
  /** Ids of the pairs found. */
  found: string[];
  turns: number;
}

/** Six pairs, never two that could be swapped. */
export function deal(pool: Pair[], random = Math.random): PairGame {
  const chosen: Pair[] = [];
  for (const pair of shuffle(pool, random)) {
    if (chosen.length === PAIRS) break;
    if (!chosen.some((c) => c.japanese === pair.japanese || meanTheSame(c.latin, pair.latin))) chosen.push(pair);
  }
  const cards = chosen.flatMap((pair): PairCard[] => [{ pair, side: "japanese" }, { pair, side: "latin" }]);
  return { cards: shuffle(cards, random), open: [], found: [], turns: 0 };
}

export const isFinished = (game: PairGame) => game.found.length * 2 === game.cards.length;

/** Turns a card over. Two that did not match are turned back first. */
export function turn(game: PairGame, place: number): PairGame {
  const { pair } = game.cards[place];
  if (game.found.includes(pair.id)) return game;
  if (game.open.length !== 1) return { ...game, open: [place] };
  const [first] = game.open;
  if (first === place) return game;
  const turns = game.turns + 1;
  if (game.cards[first].pair.id === pair.id) return { ...game, turns, open: [], found: [...game.found, pair.id] };
  return { ...game, turns, open: [first, place] };
}

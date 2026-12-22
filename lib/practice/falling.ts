/** The falling words game, without the drawing. Everything random is decided in the deck, before it starts. */
export interface Card {
  /** What falls. */
  text: string;
  /** Kana for a word, romaji for a letter. */
  reading: string;
  options: string[];
  answer: string;
  reveal: string;
  /** 0, 1 or 2, from left to right. */
  lane: number;
}

export interface Falling {
  /** Counts up through the game. The card is deck[id % deck.length]. */
  id: number;
  /** 0 at the top, 1 on the ground. */
  y: number;
}

export interface Game {
  deck: Card[];
  falling: Falling[];
  dropped: number;
  sinceDrop: number;
  hearts: number;
  caught: number;
  missed: Card[];
  last: { right: boolean; card: Card } | null;
  /** Seconds the first words take to land. */
  fallTime: number;
}

export const HEARTS = 3;
const FASTER_EVERY = 8;

export const newGame = (deck: Card[], fallTime: number): Game => ({
  deck,
  falling: [{ id: 0, y: 0 }],
  dropped: 1,
  sinceDrop: 0,
  hearts: HEARTS,
  caught: 0,
  missed: [],
  last: null,
  fallTime,
});

export const cardOf = (game: Game, word: Falling): Card => game.deck[word.id % game.deck.length];
export const isOver = (game: Game) => game.hearts <= 0;
export const wave = (game: Game) => Math.floor(game.caught / FASTER_EVERY) + 1;

/** The lowest word, which is the one asked about. */
export const target = (game: Game): Falling | undefined => game.falling.reduce<Falling | undefined>((low, word) => (!low || word.y > low.y ? word : low), undefined);

export function tick(game: Game, seconds: number): Game {
  if (isOver(game)) return game;
  const fallTime = game.fallTime * 0.9 ** (wave(game) - 1);
  const moved = game.falling.map((word) => ({ ...word, y: word.y + seconds / fallTime }));
  const landed = moved.filter((word) => word.y >= 1);
  let next: Game = { ...game, falling: moved.filter((word) => word.y < 1), sinceDrop: game.sinceDrop + seconds };
  for (const word of landed) next = lose(next, cardOf(game, word));
  // A new word comes after a while, and at once when the sky is empty.
  if (next.sinceDrop >= fallTime / 2.5 || next.falling.length === 0) {
    next = { ...next, falling: [...next.falling, { id: next.dropped, y: 0 }], dropped: next.dropped + 1, sinceDrop: 0 };
  }
  return next;
}

export function answer(game: Game, word: Falling, right: boolean): Game {
  const falling = game.falling.filter(({ id }) => id !== word.id);
  // Already landed between the tap and now.
  if (isOver(game) || falling.length === game.falling.length) return game;
  const card = cardOf(game, word);
  return right ? { ...game, falling, caught: game.caught + 1, last: { right: true, card } } : lose({ ...game, falling }, card);
}

const lose = (game: Game, card: Card): Game => ({ ...game, hearts: Math.max(0, game.hearts - 1), missed: [...game.missed, card], last: { right: false, card } });

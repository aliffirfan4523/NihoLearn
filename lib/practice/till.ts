// The shop till game, without the drawing: prices, how they are said, and money.
import { shuffle } from "./steps";

export const CUSTOMERS = 8;

/** Notes and coins, as in a real wallet. One and five yen are left out, so every price ends in 0. */
export const MONEY = [10_000, 5_000, 1_000, 500, 100, 50, 10] as const;
export type Money = (typeof MONEY)[number];
export const isNote = (money: Money) => money >= 1_000;

const DIGITS = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
const HUNDREDS: Record<number, string> = { 1: "ひゃく", 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく" };
const THOUSANDS: Record<number, string> = { 1: "せん", 3: "さんぜん", 8: "はっせん" };

/** How a price from 10 to 99,990 yen is said. */
export function sayPrice(yen: number): string {
  const digit = (place: number) => Math.floor(yen / place) % 10;
  const [man, sen, hyaku, ju] = [digit(10_000), digit(1_000), digit(100), digit(10)];
  return [
    man && `${DIGITS[man]}まん`,
    sen && (THOUSANDS[sen] ?? `${DIGITS[sen]}せん`),
    hyaku && (HUNDREDS[hyaku] ?? `${DIGITS[hyaku]}ひゃく`),
    ju && `${ju === 1 ? "" : DIGITS[ju]}じゅう`,
    "えん",
  ].filter(Boolean).join("");
}

export type Shop = "small" | "big";

/** Prices for one round, all different. */
export function prices(shop: Shop, random = Math.random): number[] {
  const [from, to] = shop === "small" ? [5, 100] : [100, 2_000];
  // Half of the prices are round, as in a real shop.
  const step = shop === "small" ? 5 : 10;
  const tens = Array.from({ length: to - from }, (_, i) => from + i);
  const round = shuffle(tens.filter((n) => n % step === 0), random).slice(0, CUSTOMERS / 2);
  const others = shuffle(tens.filter((n) => n % step !== 0), random).slice(0, CUSTOMERS / 2);
  return shuffle([...round, ...others], random).map((n) => n * 10);
}

export const totalOf = (money: Money[]) => money.reduce<number>((sum, m) => sum + m, 0);
export const yen = (amount: number) => `${amount.toLocaleString("en-US")} yen`;

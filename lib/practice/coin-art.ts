import { PixelGrid } from "@/lib/street/pixels";
import type { Picture } from "@/lib/street/scenery";
import type { Money } from "./till";

const INK = "#2A1C18";
/** The face and the rim of each coin. */
const METAL: Partial<Record<Money, [face: string, rim: string]>> = {
  500: ["#FFD257", "#C97F1E"],
  100: ["#E9E4EA", "#A79CA6"],
  50: ["#E9E4EA", "#A79CA6"],
  10: ["#E8A874", "#A9683C"],
};

const cache = new Map<Money, Picture>();

/** A coin, 18 x 18, without its number. The 50 yen coin keeps its hole above the number. */
export function coinArt(money: Money): Picture {
  const found = cache.get(money);
  if (found) return found;
  const [face, rim] = METAL[money]!;
  const grid = new PixelGrid(18, 18);
  grid.ellipse(9, 9, 8, 8, rim).outline(INK).ellipse(9, 9, 6.5, 6.5, face).rect(4, 5, 2, 1, "#FFFFFF").rect(3, 6, 1, 2, "#FFFFFF");
  if (money === 50) grid.rect(7, 3, 4, 3, INK).rect(8, 4, 2, 1, "#7A4B3A");
  const made = { width: 18, height: 18, layers: grid.layers() };
  cache.set(money, made);
  return made;
}

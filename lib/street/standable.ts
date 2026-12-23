import { moveCat, placeCat, type Cat, type Ground } from "@/lib/street/walk";

/** Everywhere Tama can stand, found by walking and jumping there. For the tests. */
export function standable(ground: Ground): Cat[] {
  const seen = new Map<string, Cat>();
  const open = [placeCat(ground, 20)];
  while (open.length) {
    const cat = open.pop()!;
    const key = `${Math.round(cat.x / 2)} ${cat.y}`;
    if (seen.has(key)) continue;
    seen.set(key, cat);
    for (const jump of [false, true]) {
      for (const way of [-1, 0, 1] as const) {
        let next = moveCat(ground, cat, { way, jump }, 0.05);
        for (let i = 0; i < 60 && !next.standing; i++) next = moveCat(ground, next, { way, jump: false }, 0.05);
        if (next.standing) open.push(next);
      }
    }
  }
  return [...seen.values()];
}

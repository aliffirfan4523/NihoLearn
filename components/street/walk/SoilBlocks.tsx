import { BLOCK } from "@/lib/street/street-map";

/** Darker and lighter blocks and a few stones, scattered through the earth the same way every time. */
export function SoilBlocks({ from = 0, width, height, surface }: { /** Where it starts, left of 0 for a room under the ground. */ from?: number; width: number; height: number; /** Where the blocks begin, for each x. */ surface: (x: number) => number }) {
  let dark = "";
  let light = "";
  let stones = "";
  for (let x = from; x < width; x += BLOCK) {
    const top = surface(x + 2);
    for (let y = top; y < height; y += BLOCK) {
      const pick = (x * 7 + y * 13 + (Math.abs(x * y) % 11) * 5) % 17;
      const block = `M${x} ${y}h${BLOCK}v${BLOCK}h-${BLOCK}z`;
      if (pick < 4) dark += block;
      else if (pick === 6) light += block;
      else if (pick === 9 && y > top) stones += `M${x + 1} ${y + 1}h2v1h1v1h-3z`;
    }
  }
  return (
    <>
      <path fill="var(--soil-2)" d={dark} />
      <path fill="var(--soil-3)" d={light} />
      <path fill="var(--scene-stones)" d={stones} />
    </>
  );
}

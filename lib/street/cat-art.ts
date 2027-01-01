import { PixelGrid } from "@/lib/street/pixels";
import type { CatId } from "@/lib/street/cats";
import type { TamaStep } from "@/lib/street/room-art";
import { picture, type Picture } from "@/lib/street/scenery";

/** The other cats, on the same shapes as Tama, each with its own coat. No green, so green eyes are drawn olive gold. */

const INK = "#2A1C18";
const WHITE = "#FFFFFF";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";

interface Coat {
  fur: string;
  /** Stripes, or the colour of the second patch. */
  dark: string;
  /** Muzzle, chest and belly. */
  pale: string;
  nose: string;
  eye: string;
  /** Left and right, as the cat faces you. */
  ears: [string, string];
  tail: string;
  tailTip: string;
  paws: string;
  /** The inside of the ears. */
  inner: string;
  /** Markings on the body seen from the side. */
  side: (g: PixelGrid) => void;
  /** Markings on the face seen from the side; the head is 7 wide from (11, 3). */
  head: (g: PixelGrid) => void;
  /** Markings seen from the front, on the close-up. */
  front: (g: PixelGrid) => void;
  eyes: "round" | "big" | "half" | "worried";
  collar?: string;
  /** The tip of the tongue is out. */
  tongue?: boolean;
  fluffy?: boolean;
}

export const COATS: Record<CatId, Coat> = {
  kinako: {
    fur: "#F9E4C3", dark: "#EBBF8B", pale: "#FFF6E6", nose: "#E98A8A", eye: "#A8642A", ears: ["#F9E4C3", "#F9E4C3"], tail: "#F9E4C3", tailTip: "#EBBF8B", paws: "#FFF6E6", inner: "#FFC2CF", eyes: "big",
    side: (g) => g.rect(5, 7, 1, 3, "#EBBF8B").rect(8, 7, 1, 3, "#EBBF8B"),
    head: (g) => g.rect(14, 3, 1, 2, "#EBBF8B").rect(13, 7, 4, 2, "#FFF6E6"),
    front: (g) => {
      for (const x of [13, 16, 19]) g.rect(x, 5, 2, 4, "#EBBF8B");
      g.ellipse(17, 20, 6, 4, "#FFF6E6").rect(4, 27, 5, 2, "#EBBF8B").rect(25, 27, 5, 2, "#EBBF8B").rect(5, 31, 5, 1, "#EBBF8B").rect(24, 31, 5, 1, "#EBBF8B");
    },
  },
  mikan: {
    fur: "#DE7C2C", dark: "#A84F1B", pale: "#FBE3C0", nose: "#D9736E", eye: "#4A2A14", ears: ["#DE7C2C", "#DE7C2C"], tail: "#DE7C2C", tailTip: "#A84F1B", paws: "#F2AE62", inner: "#C9806E", eyes: "worried", collar: "#3D2A30",
    side: (g) => g.rect(5, 7, 1, 3, "#A84F1B").rect(8, 7, 1, 4, "#A84F1B").rect(10, 10, 4, 2, "#FBE3C0"),
    head: (g) => g.rect(14, 3, 1, 2, "#A84F1B").rect(12, 5, 3, 2, "#FBE3C0").rect(15, 5, 3, 2, "#FBE3C0").rect(13, 7, 4, 2, "#FBE3C0"),
    front: (g) => {
      g.rect(15, 4, 4, 5, "#A84F1B").rect(12, 5, 2, 4, "#A84F1B").rect(20, 5, 2, 4, "#A84F1B");
      g.ellipse(10.5, 14, 4, 3.4, "#FBE3C0").ellipse(23.5, 14, 4, 3.4, "#FBE3C0").ellipse(17, 20, 7, 4, "#FBE3C0").ellipse(17, 26, 5, 3, "#FBE3C0");
      g.rect(2, 16, 4, 1, "#A84F1B").rect(28, 16, 4, 1, "#A84F1B").rect(6, 27, 4, 2, "#A84F1B").rect(24, 27, 4, 2, "#A84F1B");
    },
  },
  kuro: {
    fur: "#44343A", dark: "#2F2327", pale: "#FFFFFF", nose: "#E98A9C", eye: "#D9CF55", ears: ["#44343A", "#44343A"], tail: "#44343A", tailTip: "#FFFFFF", paws: "#FFFFFF", inner: "#B78A8E", eyes: "round",
    side: (g) => g.rect(10, 9, 4, 3, "#FFFFFF"),
    head: (g) => g.rect(14, 6, 2, 1, "#FFFFFF").rect(13, 7, 4, 2, "#FFFFFF"),
    front: (g) => {
      g.rect(16, 16, 2, 2, "#FFFFFF").ellipse(13.5, 19.5, 4.6, 3.2, "#FFFFFF").ellipse(20.5, 19.5, 4.6, 3.2, "#FFFFFF").rect(15, 21, 4, 2, "#2F2327");
      g.ellipse(17, 29, 6.4, 6, "#FFFFFF").rect(10, 33, 6, 3, "#FFFFFF").rect(19, 33, 6, 3, "#FFFFFF");
    },
  },
  mugi: {
    fur: "#B8987A", dark: "#51403A", pale: "#FFFFFF", nose: "#D9776C", eye: "#A9A23C", ears: ["#8E7260", "#B8987A"], tail: "#B8987A", tailTip: "#51403A", paws: "#FFFFFF", inner: "#E7B9A8", eyes: "half",
    side: (g) => g.rect(5, 7, 1, 4, "#51403A").rect(7, 7, 1, 5, "#51403A").rect(9, 7, 1, 3, "#51403A").rect(4, 10, 3, 2, "#D08A55").rect(10, 9, 4, 3, "#FFFFFF"),
    head: (g) => g.rect(13, 3, 1, 2, "#51403A").rect(15, 3, 1, 2, "#51403A").rect(14, 5, 2, 2, "#D08A55").rect(13, 7, 4, 2, "#FFFFFF"),
    front: (g) => {
      for (const x of [12, 15, 18, 21]) g.rect(x, 4, 1, 5, "#51403A");
      g.rect(5, 11, 4, 1, "#51403A").rect(25, 11, 4, 1, "#51403A").rect(3, 16, 5, 1, "#51403A").rect(26, 16, 5, 1, "#51403A");
      g.rect(15, 11, 4, 6, "#D08A55").ellipse(13.5, 19.5, 4.4, 2.8, "#FFFFFF").ellipse(20.5, 19.5, 4.4, 2.8, "#FFFFFF").rect(11, 17, 3, 2, "#D08A55");
      g.ellipse(17, 25, 6, 3.4, "#FFFFFF").rect(4, 27, 6, 1, "#51403A").rect(4, 30, 6, 1, "#51403A").rect(24, 27, 6, 1, "#51403A").rect(24, 30, 6, 1, "#51403A").rect(10, 32, 5, 4, "#FFFFFF").rect(19, 32, 5, 4, "#FFFFFF");
    },
  },
  tora: {
    fur: "#9C8779", dark: "#453633", pale: "#FBF4EA", nose: "#C4705A", eye: "#C0A23E", ears: ["#6E5A52", "#9C8779"], tail: "#9C8779", tailTip: "#453633", paws: "#FBF4EA", inner: "#A98A86", eyes: "half", tongue: true,
    side: (g) => g.rect(5, 7, 1, 4, "#453633").rect(7, 7, 1, 4, "#453633").rect(9, 7, 1, 4, "#453633").rect(10, 9, 4, 3, "#FBF4EA"),
    head: (g) => g.rect(13, 3, 1, 2, "#453633").rect(15, 3, 1, 2, "#453633").rect(14, 5, 2, 2, "#A8705A").rect(13, 7, 4, 2, "#FBF4EA"),
    front: (g) => {
      for (const x of [11, 14, 17, 19, 22]) g.rect(x, 4, 1, x === 14 || x === 19 ? 6 : 4, "#453633");
      g.rect(4, 12, 4, 1, "#453633").rect(26, 12, 4, 1, "#453633").rect(3, 15, 5, 1, "#453633").rect(26, 15, 5, 1, "#453633");
      g.rect(15, 12, 4, 5, "#A8705A").ellipse(17, 20.5, 6, 3, "#FBF4EA").ellipse(17, 26, 6.6, 3.6, "#FBF4EA");
      g.rect(4, 26, 5, 1, "#453633").rect(4, 29, 5, 1, "#453633").rect(25, 26, 5, 1, "#453633").rect(25, 29, 5, 1, "#453633").rect(9, 32, 6, 4, "#FBF4EA").rect(19, 32, 6, 4, "#FBF4EA");
    },
  },
  buchi: {
    fur: "#FFFFFF", dark: "#44343A", pale: "#FFFFFF", nose: "#2F2327", eye: "#9A8440", ears: ["#44343A", "#44343A"], tail: "#44343A", tailTip: "#44343A", paws: "#FFFFFF", inner: "#FFC2CF", eyes: "big",
    side: (g) => g.rect(4, 7, 4, 3, "#44343A").rect(9, 10, 2, 2, "#44343A"),
    head: (g) => g.rect(11, 3, 4, 3, "#44343A").rect(17, 3, 1, 2, "#44343A").rect(14, 6, 2, 2, "#44343A"),
    front: (g) => {
      g.ellipse(9, 10, 7, 6, "#44343A").rect(5, 5, 10, 4, "#44343A").rect(23, 4, 9, 4, "#44343A").rect(27, 8, 5, 2, "#44343A");
      // The mark runs from between the eyes down one side of the nose.
      g.rect(16, 11, 2, 2, "#44343A").rect(14, 13, 4, 3, "#44343A").ellipse(15, 17, 3.6, 2.4, "#44343A");
      g.rect(25, 22, 6, 5, "#44343A").rect(7, 30, 4, 2, "#44343A");
    },
  },
  koko: {
    fur: "#F4E7D3", dark: "#5C423A", pale: "#FBF3E6", nose: "#3D2A2A", eye: "#4F8FE0", ears: ["#5C423A", "#5C423A"], tail: "#5C423A", tailTip: "#4A332D", paws: "#5C423A", inner: "#9A6E68", eyes: "round",
    side: (g) => g.rect(4, 7, 3, 2, "#DCC4A8"),
    head: (g) => g.rect(13, 4, 4, 5, "#5C423A").rect(12, 6, 6, 2, "#5C423A"),
    front: (g) => {
      g.ellipse(17, 16.5, 8.4, 6.2, "#8A6A5C").ellipse(17, 17.5, 5.6, 5, "#5C423A");
      g.rect(9, 31, 7, 5, "#5C423A").rect(19, 31, 7, 5, "#5C423A").rect(27, 17, 3, 12, "#5C423A").rect(26, 29, 3, 4, "#5C423A");
    },
  },
  anzu: {
    fur: "#F2AC66", dark: "#D27C38", pale: "#FFF5E8", nose: "#EC8A93", eye: "#8C7A32", ears: ["#F2AC66", "#F2AC66"], tail: "#F2AC66", tailTip: "#FFF5E8", paws: "#FBDDB8", inner: "#FFC2CF", eyes: "big", fluffy: true,
    side: (g) => g.rect(5, 7, 1, 3, "#D27C38").rect(8, 7, 1, 3, "#D27C38").rect(10, 9, 4, 3, "#FFF5E8"),
    head: (g) => g.rect(14, 3, 1, 2, "#D27C38").rect(13, 7, 4, 2, "#FFF5E8"),
    front: (g) => {
      g.rect(14, 4, 2, 5, "#D27C38").rect(18, 4, 2, 5, "#D27C38").rect(10, 6, 2, 3, "#D27C38").rect(22, 6, 2, 3, "#D27C38");
      g.ellipse(17, 20.5, 7, 4, "#FFF5E8").ellipse(17, 27, 7, 5, "#FFF5E8").rect(3, 15, 4, 1, "#D27C38").rect(27, 15, 4, 1, "#D27C38").rect(4, 28, 5, 1, "#D27C38").rect(25, 28, 5, 1, "#D27C38");
    },
  },
};

/** Draws markings only where there is cat already. */
function mark(g: PixelGrid, draw: (on: PixelGrid) => void) {
  const marks = new PixelGrid(g.width, g.height);
  draw(marks);
  marks.cells.forEach((row, y) => row.forEach((colour, x) => {
    if (colour && g.cells[y][x]) g.cells[y][x] = colour;
  }));
}

/** From the side, facing right: the same steps as Tama. */
export const catStep = (id: CatId, step: TamaStep): Picture =>
  picture(`cat-walk-${id}-${step}`, 20, 15, (g) => {
    const c = COATS[id];
    const up = step === "jump" ? 1 : 0;
    g.rect(2, 3 + up, 2, 3, c.tailTip).rect(2, 6 + up, 2, 2, c.tail).rect(3, 7, 2, 2, c.tail);
    g.rect(4, 7, 10, 5, c.fur);
    const legs = { stand: [5, 7, 11, 13], step: [4, 8, 10, 14], stride: [6, 7, 11, 12], jump: [3, 4, 14, 15] }[step];
    for (const x of legs) g.rect(x, 12 - up, 1, 1, c.fur).rect(x, 13 - up, 1, 1, c.paws);
    g.rect(11, 3, 7, 6, c.fur).rect(11, 1, 2, 2, c.ears[0]).rect(16, 1, 2, 2, c.ears[1]);
    if (c.fluffy) g.rect(10, 7, 1, 2, c.fur).rect(18, 7, 1, 2, c.fur).rect(1, 4 + up, 1, 3, c.tail);
    mark(g, (on) => {
      c.side(on);
      c.head(on);
    });
    g.outline(INK);
    // A dark face needs light eyes.
    const eyes = id === "kuro" || id === "koko" ? c.eye : INK;
    g.rect(13, 5, 1, 2, eyes).rect(16, 5, 1, 2, eyes).rect(12, 7, 1, 1, PINK).rect(17, 7, 1, 1, PINK).rect(14, 7, 2, 1, c.nose === INK ? INK : c.nose);
    if (id === "buchi") g.rect(14, 7, 2, 1, "#14100E");
    if (c.collar) g.rect(12, 9, 5, 1, c.collar);
  });

/** Sitting, close up, looking at you. 36 x 38, like the close-up of Tama. */
export const bigCat = (id: CatId): Picture =>
  picture(`cat-big-${id}`, 36, 38, (g) => {
    const c = COATS[id];
    g.rect(27, 20, 3, 11, c.tail).rect(28, 17, 3, 5, c.tailTip).rect(26, 29, 3, 4, c.tail);
    g.ellipse(17, 28, 10, 8, c.fur).rect(9, 30, 16, 6, c.fur);
    ear(g, 4, 1, 1, c.ears[0], c.inner);
    ear(g, 23, 1, -1, c.ears[1], c.inner);
    g.ellipse(17, 14, 14, 10, c.fur);
    if (c.fluffy) for (const [x, y] of [[2, 15], [2, 18], [31, 15], [31, 18]]) g.rect(x, y, 2, 2, c.fur);
    g.rect(10, 33, 14, 3, c.paws);
    mark(g, c.front);
    g.outline(INK);
    g.rect(13, 33, 1, 3, INK).rect(20, 33, 1, 3, INK);
    if (c.collar) g.rect(10, 23, 14, 2, c.collar);
    eyes(g, c, 8);
    eyes(g, c, 21);
    // Nose, mouth and cheeks.
    g.rect(15, 16, 4, 1, c.nose).rect(16, 17, 2, 1, c.nose);
    const mouth = id === "kuro" || id === "buchi" || id === "koko" ? "#E9DED8" : INK;
    g.art(13, 18, [".m..m..m", "..mm.mm."], { m: mouth });
    if (c.tongue) g.rect(16, 20, 2, 2, DEEP_PINK);
    if (id !== "kuro" && id !== "koko") g.rect(5, 18, 2, 1, PINK).rect(27, 18, 2, 1, PINK);
    for (const y of [18, 21]) g.rect(1, y, 4, 1, "#E9DED8").rect(29, y, 4, 1, "#E9DED8");
    if (c.collar) g.rect(15, 25, 4, 2, "#6B5560").rect(16, 25, 1, 1, WHITE);
  });

/** An eye 5 squares wide, from column `x`. */
function eyes(g: PixelGrid, c: Coat, x: number) {
  const y = c.eyes === "half" ? 13 : 11;
  if (c.eyes === "half") {
    // Heavy lids.
    g.rect(x, 12, 5, 1, INK).rect(x, y, 5, 2, c.eye).rect(x + 2, y, 1, 2, INK).rect(x + 1, 15, 3, 1, INK);
    return;
  }
  const tall = c.eyes === "big" ? 5 : 4;
  g.rect(x + 1, y, 3, tall, c.eye).rect(x, y + 1, 5, tall - 2, c.eye);
  g.rect(x + 1, y - 1, 3, 1, INK).rect(x + 1, y + tall, 3, 1, INK);
  g.rect(x + 2, y + 1, c.eyes === "big" ? 2 : 1, tall - 2, INK).rect(x + 1, y + 1, 1, 1, WHITE);
  if (c.eyes === "worried") g.rect(x === 8 ? x + 2 : x, y - 3, 3, 1, INK).rect(x === 8 ? x : x + 3, y - 2, 2, 1, INK);
}

function ear(g: PixelGrid, x: number, y: number, way: 1 | -1, colour: string, inner: string) {
  for (let j = 0; j < 7; j++) {
    const w = 2 + j;
    g.rect(way === 1 ? x : x + 7 - w, y + j, w, 1, colour);
    if (j > 2) g.rect(way === 1 ? x + 1 : x + 7 - w + 1, y + j, w - 3, 1, inner);
  }
}

/** The colours of its face on the little map: outline, left ear, right ear, face, eyes and nose. */
export function mapFace(id: CatId): Record<"c" | "o" | "d" | "w" | "e" | "p", string> {
  const c = COATS[id];
  const dark = id === "kuro";
  return { c: "#2A1C18", o: c.ears[0], d: c.ears[1], w: c.fur, e: dark || id === "koko" ? c.eye : "#2A1C18", p: c.nose };
}

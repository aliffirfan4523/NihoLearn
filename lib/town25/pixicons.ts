/** Small pixel pictures for the things a box offers, drawn in the town's own colours. */
import { make } from "./rooms/api";

const INKS: Record<string, string> = { k: "#2A1C18", w: "#FFFFFF", c: "#FF7F5C", g: "#FFB938", b: "#4F7BD9", p: "#A98BEB", n: "#C08A5A", r: "#D63A4F", s: "#F2C9A0" };

const ART = {
  // The app's pages.
  today: ["............", ".....gg.....", ".g...gg...g.", "..g......g..", "....kkkk....", "...kggggk...", "gg.kggggk.gg", "...kggggk...", "kkkkkkkkkkkk", "nnnnnnnnnnnn", "............", "............"],
  learn: ["............", ".kkkk..kkkk.", "kwwwwkkwwwwk", "kwkkwkkwkkwk", "kwwwwkkwwwwk", "kwkkwkkwkkwk", "kwwwwkkwwwwk", "kbbbbkkbbbbk", ".kkkkbbkkkk.", ".....kk.....", "............", "............"],
  stories: ["............", "..kkkkkkkk..", "..kcccccck..", "..kcwwwwck..", "..kcwkkwck..", "..kcwwwwck..", "..kcccccck..", "..kcccccck..", "..kkkkkkkk..", "..kwwwwwwk..", "..kkkkkkkk..", "............"],
  practice: ["..........kk", ".........kck", "........kggk", ".......kggk.", "......kggk..", ".....kggk...", "....kggk....", "...kggk.....", "..ksgk......", "..kssk......", "..kkk.......", "............"],
  progress: ["............", ".........kk.", ".........kck", "......kk.kck", "......kgkkck", "...kk.kgkkck", "...kbkkgkkck", "...kbkkgkkck", "...kbkkgkkck", "kkkkkkkkkkkk", "............", "............"],
  friends: ["............", "..kkk..kkk..", ".kssskkssk..", ".kssskkssk..", "..kkk..kkk..", ".kcccksbbbk.", "kccccckbbbbk", "kccccckbbbbk", "kkkkkkkkkkkk", "............", "............", "............"],
  profile: ["............", "....kkkk....", "...kssssk...", "...kssssk...", "...kssssk...", "....kkkk....", "..kkppppkk..", ".kppppppppk.", ".kppppppppk.", ".kkkkkkkkkk.", "............", "............"],
  settings: [".....kk.....", "..k.kppk.k..", ".kpkkppkkpk.", "..kppppppk..", ".kppkkkkppk.", "kpppkwwkpppk", "kpppkwwkpppk", ".kppkkkkppk.", "..kppppppk..", ".kpkkppkkpk.", "..k.kppk.k..", ".....kk....."],
  // Things to do with someone.
  bow: ["............", "....kkkk....", "...knnnnk...", "..knsssssk..", "..kskssksk..", "..ksssssk...", "...kkkkk....", "..kbbbbbk...", ".kbbwkwbbk..", ".kbbbkbbbk..", ".kkkkkkkkk..", "............"],
  anger: ["............", "..rr....rr..", "..rr....rr..", "rrrr....rrrr", "rrr......rrr", "............", "............", "rrr......rrr", "rrrr....rrrr", "..rr....rr..", "..rr....rr..", "............"],
  quest: ["....kkkk....", "...kggggk...", "...kggggk...", "...kggggk...", "....kggk....", "....kggk....", "....kkkk....", "............", "....kkkk....", "...kggggk...", "....kkkk....", "............"],
  search: ["...kkkk.....", "..kwwwwk....", ".kwbbwwwk...", ".kwbwwwwk...", ".kwwwwwwk...", ".kwwwwwwk...", "..kwwwwk....", "...kkkknk...", ".......knnk.", "........knnk", ".........kk.", "............"],
  chat: ["............", ".kkkkkkkkkk.", "kwwwwwwwwwwk", "kwwwwwwwwwwk", "kwkwwkwwkwwk", "kwwwwwwwwwwk", "kwwwwwwwwwwk", ".kkkkkkkkkk.", "...kwk......", "...kk.......", "............", "............"],
  hint: ["....kkkk....", "...kggggk...", "..kgwwgggk..", "..kgwggggk..", "..kggggggk..", "...kggggk...", "....kggk....", "....kkkk....", "....knnk....", "....kkkk....", ".....kk.....", "............"],
  drop: ["............", ".rr......rr.", ".rrr....rrr.", "..rrr..rrr..", "...rrrrrr...", "....rrrr....", "....rrrr....", "...rrrrrr...", "..rrr..rrr..", ".rrr....rrr.", ".rr......rr.", "............"],
  take: ["............", "....kk......", "...ksk.kk...", "...ksk.ksk..", ".kkksk.ksk..", "kskkssksk...", "kssksssssk..", ".ksssssssk..", "..kssssssk..", "...kssssk...", "...kkkkkk...", "............"],
  look: ["............", "............", "...kkkkkk...", ".kkwwwwwwkk.", "kwwwkbbkwwwk", "kwwkbkkbkwwk", "kwwwkbbkwwwk", ".kkwwwwwwkk.", "...kkkkkk...", "............", "............", "............"],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof ART;
export const icon = (name: IconName) => make(12, 12, (_, r) => {
  ART[name].forEach((row, y) => [...row].forEach((ink, x) => { if (INKS[ink]) r(x, y, 1, 1, INKS[ink]); }));
});

/**
 * Every named place looks like what it is. The usual house (main.ts `building`) is given what sets the place apart:
 * a big model of its goods on the roof, as shop fronts in Japan have, or for the public buildings a front of their own.
 * The door, the sign board and the ground it stands on stay where they were.
 */
import { CORAL, COCOA, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, make, PINK, RED, STONE, WHITE, WISTERIA, WOOD, BLUE, type Draw } from "./rooms/api";

const INKS: Record<string, string> = {
  k: INK, w: WHITE, c: CREAM, r: RED, o: CORAL, O: DARK_CORAL, g: GOLD, d: DARK_GOLD, b: BLUE, l: LIGHT_BLUE,
  p: PINK, P: DEEP_PINK, v: WISTERIA, V: DARK_WISTERIA, L: LILAC, n: WOOD, N: COCOA, W: DARK_WOOD, s: STONE,
};
/** The models, one letter a dot. They are drawn twice as large, with an ink line round them. */
const MODELS: Record<string, string> = {
  persimmon: "......WW......|....WWWWWW....|..oooWWWWooo..|.ooooooooooooo|oowwooooooooOo|oowooooooooOOo|.ooooooooooOO.|..ooooooooOO..|....ooooOO....",
  sushi: "....oooooooo....|..oowooowooowo..|.ooowooowooowoo.|.ooowooowooowoo.|wwwwwwwwwwwwwwww|wwwwwwwwwwwwwwww|.wwwwwwwwwwwwww.",
  clock: "....NNNNNN....|..NNwwwwwwNN..|.NwwwwkwwwwwN.|NwwwwwkwwwwwwN|NwwwwwkwwwwwwN|NwwwwwkkkkwwwN|NwwwwwwwwwwwwN|.NwwwwwwwwwwN.|..NNwwwwwwNN..|....NNNNNN....",
  butcher: ".....rrrrr....|...rrrpppprr..|..rrppPPPpprr.|.rrppPrrrPprr.|.rpppPrrrPprr.|.rrppPPPpprr..|..rrrppprrr...|....rrrrrww...|........wwww..|.........ww...",
  flower: "....pp..pp....|...pPPppPPp...|...pPPggPPp...|....pggggp....|..pPPggggPPp..|..pPPPggPPPp..|...pp.WW.pp...|......WW......|....nnnnnn....|.....nnnn.....",
  riceCake: "......gggg......|.....gggggg.....|....wwwwwwww....|...wwwwwwwwww...|..wwwwwwwwwwww..|..LLLLLLLLLLLL..|.wwwwwwwwwwwwww.|wwwwwwwwwwwwwwww|nnnnnnnnnnnnnnnn",
  bird: ".....gggg.....|....ggkggg....|...oggggggg...|..ooggggggg...|....ggddddgg..|....ggdddddggg|.....gggggggdg|......ggggg.dd|.......d.d....|....nnnnnnnnn.",
  book: ".ww......ww.|wwwwww.wwwwwww|wkkkkw.wkkkkww|wwwwww.wwwwwww|wkkkkw.wkkkkww|wwwwww.wwwwwww|wkkkww.wkkkwww|bbbbbbbbbbbbbb|.bbbbbbbbbbbb.",
  locksmith: "..gggg........|.gg..gg.......|gg....gg......|gg....ggggggggg|.gg..ggggggggg.|..gggg...gg.gg.|.........dd.dd.",
  toys: "......rr......|.....rrrr.....|..nnnnnnnnnn..|.nnnnnnnnnnnn.|.nnkknnnnkknn.|.nnnnnccnnnnn.|..nnnckkcnnn..|..nnnnccnnnn..|...nn....nn...",
  windows: "nnnnnnnnnnnnnn|nllllllnllllln|nlwwllnlwwllln|nlwlllnlwlllln|nnnnnnnnnnnnnn|nllllllnllllln|nllllllnllllln|nnnnnnnnnnnnnn",
  bags: "....NNNNNN....|...NN....NN...|...N......N...|.oooooooooooo.|oooooooooooooo|ooOOOOggOOOOoo|oooooooooooooo|oooooooooooooo|.OOOOOOOOOOOO.",
  pudding: ".....rr.......|......W.......|...WWWWWWWW...|..WWWWWWWWWW..|..WgWWggWWgW..|..gggggggggg..|.gggggggggggg.|.gggggggggggg.|wwwwwwwwwwwwww",
  wear: "...rrr..rrr...|.rrrrwwwwrrrr.|rrrrrrwwrrrrrr|rrr.rrrrrr.rrr|....rrrrrr....|....wwwwww....|....rrrrrr....|....rrrrrr....",
  cake: "......g.......|......o.......|..rr..b..rr...|.rrrrwbwrrrr..|wwwwwwwwwwwwww|wPPwwPPwwPPwww|pppppppppppppp|wwwwwwwwwwwwww|pppppppppppppp",
  iceCream: ".....rr.......|....pppp......|...pppppp.....|..pwpppppp....|..pppppppp....|.wwwwwwwwww...|.nnnnnnnnnn...|..ndndndnn....|...ndndnn.....|....ndnn......|.....nn.......",
  steak: "....NNNNNNN.....|..NNOOOOOOONN...|.NOOOwwOOOOOON..|.NOOwOOOOOOOOON.|.NOOOOOOOOOOOON.|..NNOOOOOOOOON..|....NNNNNNNNN...|..ssssssssssss..|.ssssssssssssss.",
  tennis: "...rrrrr......|..rwkwkwr.....|.rkkkkkkkr....|.rwkwkwkwr....|.rkkkkkkkr.gg.|..rwkwkwr.gggg|...rrrrr..gwgg|.....NN....gg.|......NN......|.......NN.....",
  coffee: "...w...w......|..w...w.......|...w...w......|.............|wwwwwwwwwww...|wNNNNNNNNNwwww|wwwwwwwwwww..w|wwwwwwwwwwwwww|.wwwwwwwww....|sssssssssssss.",
  phone: "kkkkkkkkk|klllllllk|klwwllllk|klwlllllk|klllllllk|klllooollk|klllooollk|klllllllk|klllllllk|kkkwwwkkk|kkkkkkkkk",
  radio: ".........s....|........s.....|.......s......|NNNNNNNNNNNNNN|NnnnnnnnnnnnnN|NnssssnnkkkknN|NnskksnnkggknN|NnskksnnkkkknN|NnssssnnnnnnnN|NNNNNNNNNNNNNN",
  guitar: "............NN|...........NN.|..........nn..|.........nn...|....ooo.nn....|...ooooonn....|..ooookkoo....|.oooooknooo...|oooonnoooo....|ooooooooo.....|.oooooo.......",
  bananas: "............N.|...........gg.|..........ggg.|.g.......gggg.|.gg.....ggggd.|.ggg..ggggggd.|..ggggggggddd.|...ggggggddd..|.....dddd.....",
  bakery: "....ddddddd...|..ddgggggggdd.|.dggcgggcgggcd|dggcgggcgggcgd|dgggggggggggdd|dggggggggggddd|.ddddddddddd..",
  doors: "NNNNNNNNN|NnnnnnnnN|NnWWnWWnN|NnWWnWWnN|NnnnnnnnN|NnnnnnngN|NnnnnnnnN|NnWWnWWnN|NnWWnWWnN|NnnnnnnnN",
  dumplings: "....pppp......|...pppppp.....|...pppppp.....|....wwww......|...wwwwww.....|...wwwwww.....|....gggg......|...gggggg.....|...gggggg.....|....gggg......|......n.......|......n.......",
  mountain: "......ww......|.....wwww.....|....wwwwww....|....wVwwVw....|...VVVVVVVV...|..VVVVVVVVVV..|.VVVVVVVVVVVV.|VVVVVVVVVVVVVV",
  pottery: "....NNNNNN....|.....dddd.....|....dddddd....|..dddddddddd..|.ddoooooooodd.|.dddddddddddd.|.dddddddddddd.|..dddddddddd..|....dddddd....",
  moon: ".....gggg.....|...gggggg.....|..gggg........|.gggg....ww...|.gggg...wpww..|.gggg....wwww.|.ggggg..wwwww.|..gggggggg....|...ggggggg....|.....gggg.....",
  photo: "....ssss......|...ssssss.....|kkkkkkkkkkkkrk|kkkkksssskkkkk|kkkksbbbbskkkk|kkksbbwbbbskkk|kkksbbbbbbskkk|kkkksbbbbskkkk|kkkkksssskkkkk",
  sevens: "...n....n.....|....n....n....|.ssssssssssss.|.sggwggwggsgs.|rrrrrrrrrrrrrr|rrwwrrrrwwrrrr|.rrrrrrrrrrrr.|..rrrrrrrrrr..|....rrrrrr....",
  tens: "NNNNNNNNNNNNNN|NssssssssssssN|NorNobNogNorsN|NssssssssssssN|NobNorNobNogsN|NssssssssssssN|NogNobNorNobsN|NssssssssssssN|NNNNNNNNNNNNNN",
  family: "......OO......|....OOOOOO....|..OOOOOOOOOO..|OOOOOOOOOOOOOO|..cccccccccc..|..cPPcPPcccc..|..PPPPPPPccc..|..cPPPPPcNNc..|..ccPPPccNNc..|..cccPccccNN..",
  middle: ".......s......|......sss.....|.NNNNNNNNNNNN.|.NvvvvvvvvvvN.|.NwwwvvvvvvvN.|.NwwwppppppPN.|.NppppppppppN.|.NNNNNNNNNNNN.|.NN........NN.",
  sides: "......NN......|nnnnnnNNnnnn..|ncccccNNccccn.|nnnnnnNNnnnn..|......NN......|..nnnnNNnnnnnn|.nccccNNcccccn|..nnnnNNnnnnnn|......NN......|......NN......",
  words: "bbbbbbbbbbbbbb|bwwwwwwwwwwwwb|bwwwkwwwwkwwwb|bwwkkkwwkwkwwb|bwwwkwwwkkkwwb|bwwkwkwwkwkwwb|bwwwwwwwwwwwwb|bbbbbbbbbbbbbb|...bb.........|...b..........",
  clothes: ".......s......|.....ss.s.....|.......s......|...PPPsPPP....|.PPPPPwwPPPPP.|PPPPPPPPPPPPPP|PP.PPPPPPPP.PP|...PPPPPPPP...|..PPPPPPPPPP..|.PPPPPPPPPPPP.",
  ramen: "........NN.NN.|.......NN.NN..|..w.w.NN.NN...|...w..NN......|rrrrrrrrrrrrrr|rggwwPPgkkggrr|rrrrrrrrrrrrrr|rrwwrrwwrrwwrr|.rrrrrrrrrrrr.|..rrrrrrrrrr..",
  souvenir: ".....rrrr.....|...rrrrrrrr...|..rrwwwwwwrr..|..rwkwwwwkwr..|..rwwwwwwwwr..|.rrrwkkkkwrrr.|.rrrrrrrrrrrr.|.rrgggggggrrr.|..rrrrrrrrrr..|...NNNNNNNN...",
  beach: "......ww......|....rrwwrr....|..rrrrwwrrrr..|.wrrrwwwwrrrw.|wwwrwwwwwwrwww|......NN......|......NN......|......NN......|..gggggggggg..",
  teahouse: "...w..w.......|....w..w......|..............|..NNNNNNNNN...|.cccccccccccc.|.cpcccccccccc.|.cccccccpcccc.|..cccccccccc..|...cccccccc...|....NNNNNN....",
  cafe: "..kk......kk..|.kppk....kppk.|.kwwwkkkkwwwk.|kwwwwwwwwwwwwk|kwwkwwwwwwkwwk|kwwkwwPPwwkwwk|kwwwwwkkwwwwwk|.wwwwwwwwwwww.|rrrrrrrrrrrrrr|rwwrrrrrrrrrrr",
  oldCoffee: "....NNNNNN....|...NnnnnnnN...|...ssssssss...|...NNNNNNNN...|...NwwwwwwNNN.|...NwwwwwwN..N|...NwwwwwwNNN.|....NNNNNN....|...ssssssss...",
  reuse: ".......g......|.....ggggg....|....ggggggg...|...ggggggggg..|.....ssss.....|......NN......|.....NNNN.....|....NNNNNN....|.nnnnnnnnnnnn.|.nWn......nWn.",
  shoyu: "......rr......|.....rrrr.....|......ww......|.....NNNN.....|....NNNNNN....|...NwwwwwwN...|...NwkkkkwN...|...NwwwwwwN...|...NNNNNNNN...",
  deer: ".N..N....N..N.|.NNNN....NNNN.|...N......N...|....NnnnnN....|...nnnnnnnn...|..nnknnnnknn..|..nnnnnnnnnn..|....nccccn....|.....ckkc.....",
  blooms: "..ooo....vvv..|.oogoo..vvgvv.|..ooo....vvv..|...W..ggg.W...|...W.ggoggW...|....W.ggg.W...|..nnnnnnnnnn..|...nnnnnnnn...|...nnnnnnnn...",
  cats: "..gg......gg..|..ggg....ggg..|..gggggggggg..|.gggggggggggg.|.ggkggggggkgg.|.gggggPPggggg.|gggggkggkggggg|.wwwwwwwwwwww.|..wwwwwwwwww..",
  stamp: ".....NNNN.....|.....NnnN.....|.....NnnN.....|....NNnnNN....|..NNNNNNNNNN..|..NrrrrrrrrN..|...rwwrrwwr...|...rrrwwrrr...|...rwwrrwwr...",
  brush: "............NN|...........NN.|..........NN..|.........NN...|wwwwwwwwggwwww|wkwkkwwggwwwww|wwwwwwkkwwwwww|wkkwkkkkwkkwww|wwwwwwwwwwwwww",
  kimono: "...PPPwwPPP...|PPPPPPwwPPPPPP|PPgPPwPPwPPgPP|PPPPPPPPPPPPPP|...ggggggggg..|...gggrrgggg..|...PPPPPPPP...|...PPgPPPPP...|...PPPPPgPP...",
  wagashi: "......w.......|...pp.....ww..|..pPPp...wwww.|..pppp..wwwwww|.......bb.....|..ggg.bbbb....|.gggggbbbb....|NNNNNNNNNNNNNN|.NNNNNNNNNNNN.",
  chashitsu: "........n.....|.......nnn....|.......n......|......n.......|..bbbbbbbbbb..|..bwwwwwwwwb..|..bbbbbbbbbb..|...bbbbbbbb...|....bbbbbb....",
  fan: "......rrr.....|..rrrrrrrrrr..|.rrrwwwwwwrrr.|rrrwwwrrwwwrrr|.rrwwwrrwwwrr.|..rrwwwwwwrr..|....rrrrrr....|......NN......|.....NN.......",
  dangoTea: "....pppp......|...pppppp.....|....pppp......|....wwww......|...wwwwww.....|....wwww......|....bbbb......|...bbbbbb.....|....bbbb......|.....n........|.....n........",
  mask: "....rrrrrr....|..rrrrrrrrrr..|..wwwwwwwwww..|.wwkkwwwwkkww.|.wwwwwwwwwwww.|.wPPwwkkwwPPw.|..wwwwkkwwww..|...wwwwwwww...|.....wwww.....",
  noodle: "......n..n....|.....n..n.....|..gggggggg....|bbbbbbbbbbbbbb|bggwwggwwggwwb|bbbbbbbbbbbbbb|.bbbbbbbbbbbb.|..bbbbbbbbbb..|....bbbbbb....",
  dough: ".....dddd.....|...ddggggdd...|..dggcggggdd..|..dggggggggd..|..dgggggcggd..|..ddggggggdd..|...ddddddddd..|.....dddd.....",
  blueIce: ".....ll.......|....llll......|...lwllll.....|..lllllllb....|.llllllllbb...|.wwwwwwwwww...|..bbbbbbbb....|...wwwwww.....|....bbbb......|.....ww.......",
  gifts: ".....rr.rr....|......rrr.....|.......r......|..vvvvvggvvvv.|..vvvvvggvvvv.|..ggggggggggg.|..vvvvvggvvvv.|..vvvvvggvvvv.|..vvvvvggvvvv.",
  shells: "......pp......|...pPpwwpPp...|..pwPpwwpPwp..|.ppwPpwwpPwpp.|.pPwPpwwpPwPp.|..pPPpwwpPPp..|...pPpwwpPp...|.....pppp.....|....gggggg....",
  boat: ".......N......|......wNo.....|.....wwNoo....|....wwwNooo...|.......N......|.rrrrrrrrrrrr.|..rrrrrrrrrr..|...rrrrrrrr...|llllllllllllll",
  hoto: "....w...w.....|.....w...w....|..ssssssssss..|.skkkkkkkkkks.|skggwwoowwggks|skkkkkkkkkkkks|.sssssssssss..|..ssssssssss..|.....ssss.....",
  grapes: "......N.......|.....NN.......|..VVvVVvVVv...|..VvVVvVVvV...|...VVvVVvV....|...VvVVvVV....|....VVvVV.....|....VvVVv.....|.....VVV......|......V.......",
  basket: "...dddddddd...|..dd......dd..|.dd........dd.|gggggggggggggg|gdgdgdgdgdgdgg|ggdgdgdgdgdgdg|gdgdgdgdgdgdgg|.ggdgdgdgdgdg.|..gggggggggg..",
  tofu: "....w...w.....|.....w...w....|..............|..wwwwwwwwww..|..wwwwwwwwwL..|..wwwwwwwwLL..|bbbbbbbbbbbbbb|.blllllllllb..|..bbbbbbbbbb..",
  trains: "..bbbbbbbbbb..|.bbbbbbbbbbbb.|.bwwwwwwwwwwb.|.bwllwwwwllwb.|.bwllwwwwllwb.|.bwwwwwwwwwwb.|.boooooooooob.|.bbwgbbbbgwbb.|..kk......kk..",
};
/** Which model goes on which room's roof. */
const ON_ROOF: Record<string, string> = {
  persimmon: "persimmon", sushi: "sushi", clock: "clock", butcher: "butcher", flower: "flower", riceCake: "riceCake", bird: "bird", book: "book", locksmith: "locksmith",
  toys: "toys", windows: "windows", bags: "bags", pudding: "pudding", wear: "wear", cake: "cake", iceCream: "iceCream", steak: "steak", tennis: "tennis", coffee: "coffee",
  phone: "phone", radio: "radio", guitar: "guitar", bananas: "bananas", bakery2: "bakery", bakery: "bakery", doors: "doors", dumplings: "dumplings", mountain: "mountain",
  pottery: "pottery", moon: "moon", photo: "photo", sevens: "sevens", tens: "tens", family: "family", middle: "middle", sides: "sides", words: "words", clothes: "clothes",
  ramen: "ramen", souvenir: "souvenir", beach: "beach", teahouse: "teahouse", east1_cafe: "cafe", east1_coffee: "oldCoffee", east1_reuse: "reuse", east1_chaya: "teahouse",
  east1_shoyu: "shoyu", "east3-deer": "deer", "east3-flower": "blooms", "east3-cats": "cats", old1_shuin: "stamp", old1_shakyo: "brush", old1_kimono: "kimono",
  old1_wagashi: "wagashi", old1_chashitsu: "chashitsu", old1_odori: "fan", "old2-tea": "dangoTea", "old2-costume": "mask", "isle2-noodle": "noodle", "isle2-dough": "dough",
  "isle2-ice": "blueIce", "isle2-gifts": "gifts", "isle2-shells": "shells", "isle2-boat": "boat", "lake1-hoto": "hoto", "lake1-grapes": "grapes", "lake1-basket": "basket", "lake1-tofu": "tofu",
};

function model(name: string) {
  const rows = MODELS[name].split("|"), wide = Math.max(...rows.map((row) => row.length));
  const full = (x: number, y: number) => !!INKS[rows[y]?.[x] ?? ""];
  return make(wide * 2 + 2, rows.length * 2 + 2, (_, r) => {
    for (let y = -1; y <= rows.length; y++) for (let x = -1; x <= wide; x++) {
      if (full(x, y)) continue;
      // The line round it: a dot of ink wherever an empty place touches a full one.
      if (full(x - 1, y)) r(x * 2 + 1, y * 2 + 1, 1, 2, INK);
      if (full(x + 1, y)) r(x * 2 + 2, y * 2 + 1, 1, 2, INK);
      if (full(x, y - 1)) r(x * 2 + 1, y * 2 + 1, 2, 1, INK);
      if (full(x, y + 1)) r(x * 2 + 1, y * 2 + 2, 2, 1, INK);
    }
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (INKS[c]) r(x * 2 + 1, y * 2 + 1, 2, 2, INKS[c]); }));
  });
}

/** Where the parts of the usual house are, counted from the top of the taller picture. */
interface Frame { w: number; /** Where the front wall starts. */ f: number; /** The last row. */ g: number; r: Draw; ctx: CanvasRenderingContext2D }
/** A box with an ink line round it. */
const box = (r: Draw, x: number, y: number, w: number, h: number, fill: string) => { r(x, y, w, h, INK); r(x + 1, y + 1, w - 2, h - 2, fill); };
/** A triangle roof or gable, row by row, `half` wide at its foot. */
const gable = (r: Draw, mid: number, top: number, rows: number, half: number, fill: string) => {
  for (let y = 0; y < rows; y++) { const s = Math.round((half * (y + 1)) / rows); r(mid - s - 1, top + y, s * 2 + 2, 1, INK); r(mid - s, top + y, s * 2, 1, y === rows - 1 ? INK : fill); }
};
/** The gold board for the name, where the usual one is. */
const board = ({ w, f, r }: Frame, wide: number) => { const x = Math.round((w - wide) / 2); r(x - 1, f - 18, wide + 2, 17, INK); r(x, f - 17, wide, 15, GOLD); r(x + 1, f - 16, wide - 2, 13, CREAM); };
/** The front wall afresh, with the door where the usual door is. */
function front(a: Frame, wall: string, door: string = DARK_WOOD, noren?: string) {
  const { w, f, g, r } = a;
  r(7, f, w - 14, g - f + 1, INK); r(8, f, w - 16, g - f, wall); r(8, f, w - 16, 2, "rgba(42,28,24,.28)");
  const dx = w - 31;
  box(r, dx, g - 21, 17, 22, door); r(dx + 8, g - 19, 1, 19, INK);
  if (noren) for (let i = 0; i < 3; i++) { r(dx + 2 + i * 5, g - 20, 4, 8, noren); r(dx + 3 + i * 5, g - 18, 2, 2, CREAM); }
}
const window_ = (r: Draw, x: number, y: number, w: number, h: number, glass = LIGHT_BLUE) => { box(r, x, y, w, h, glass); r(x + Math.floor(w / 2), y + 1, 1, h - 2, INK); r(x + 2, y + 2, 2, 2, WHITE); };

/** Public buildings have fronts of their own. `up` is how much taller than the usual house each one is. */
const FRONTS: Record<string, { up: number; wide: number; draw(a: Frame): void }> = {
  station: { up: 22, wide: 60, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, CREAM, LIGHT_BLUE);
    box(r, 3, f - 24, w - 6, 25, "#E4ECFA"); for (let x = 9; x < w - 12; x += 16) window_(r, x, f - 22, 11, 6);
    gable(r, mid, f - 52, 26, 30, DARK_CORAL);
    box(r, mid - 11, f - 45, 22, 20, WHITE); r(mid - 1, f - 42, 2, 9, INK); r(mid - 1, f - 35, 7, 2, INK); r(mid - 1, f - 44, 2, 1, RED);
    board(a, Math.min(a.w - 20, 60));
    r(2, g - 25, w - 4, 4, INK); r(3, g - 24, w - 6, 2, BLUE);
    window_(r, 12, g - 17, Math.min(34, w - 50), 13);
    // The rails in front, and the ticket gate.
    for (let x = 4; x < w - 36; x += 8) r(x, g - 2, 5, 2, STONE);
  } },
  school: { up: 30, wide: 62, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, "#FFF0E0", LIGHT_BLUE);
    box(r, 6, f - 36, w - 12, 37, "#FFF0E0");
    for (let x = 11; x < w - 16; x += 13) { window_(r, x, f - 32, 10, 9); }
    box(r, mid - 12, f - 56, 24, 22, "#FFF0E0"); r(mid - 12, f - 57, 24, 3, DARK_CORAL);
    box(r, mid - 7, f - 51, 14, 14, WHITE); r(mid - 1, f - 49, 2, 6, INK); r(mid - 1, f - 45, 5, 2, INK);
    r(w - 14, f - 56, 2, 20, INK); box(r, w - 13, f - 56, 11, 8, WHITE); r(w - 10, f - 54, 4, 4, RED);
    board(a, Math.min(w - 20, 70));
    window_(r, 12, g - 18, 13, 12); window_(r, 28, g - 18, 13, 12);
  } },
  hospital: { up: 30, wide: 62, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, WHITE, LIGHT_BLUE);
    box(r, 6, f - 38, w - 12, 39, WHITE); r(6, f - 38, w - 12, 3, INK);
    box(r, mid - 13, f - 55, 26, 24, WHITE); r(mid - 3, f - 52, 6, 18, RED); r(mid - 9, f - 46, 18, 6, RED);
    for (const x of [11, 25]) { window_(r, x, f - 32, 11, 10); window_(r, w - x - 11, f - 32, 11, 10); }
    board(a, Math.min(w - 20, 70));
    // The ambulance.
    box(r, 9, g - 15, 30, 13, WHITE); r(10, g - 8, 28, 2, RED); r(13, g - 13, 7, 4, LIGHT_BLUE); r(27, g - 13, 2, 5, RED); r(25, g - 11, 6, 2, RED); box(r, 16, g - 19, 6, 5, RED);
    for (const x of [12, 29]) box(r, x, g - 5, 7, 6, STONE);
  } },
  police: { up: 24, wide: 44, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, "#E4ECFA", LIGHT_BLUE);
    box(r, 8, f - 24, w - 16, 25, "#E4ECFA"); r(5, f - 27, w - 10, 5, INK); r(6, f - 26, w - 12, 3, DARK_WISTERIA);
    // The red lamp every police box has.
    box(r, mid - 3, f - 34, 6, 8, STONE); box(r, mid - 7, f - 46, 14, 13, RED); r(mid - 4, f - 43, 3, 4, PINK);
    board(a, Math.min(w - 20, 50));
    box(r, 12, g - 19, 30, 14, LIGHT_BLUE); r(18, g - 14, 8, 8, INK); r(19, g - 13, 6, 3, BLUE); r(19, g - 10, 6, 3, CREAM); r(17, g - 15, 10, 2, INK);
  } },
  konbini: { up: 4, wide: 58, draw(a) {
    const { w, f, g, r } = a;
    front(a, WHITE, LIGHT_BLUE);
    box(r, 4, f - 22, w - 8, 23, WHITE);
    r(5, f - 21, w - 10, 3, DARK_CORAL); r(5, g - 27, w - 10, 3, CORAL); r(5, g - 24, w - 10, 3, BLUE);
    board(a, Math.min(w - 20, 66));
    box(r, 9, g - 20, w - 44, 20, LIGHT_BLUE);
    for (let x = 12; x < w - 40; x += 9) { r(x, g - 15, 6, 4, [RED, GOLD, BLUE][x % 3]); r(x, g - 7, 6, 5, [CORAL, WHITE, PINK][x % 3]); r(x - 1, g - 10, 8, 1, INK); }
  } },
  supermarket: { up: 14, wide: 66, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, CREAM, LIGHT_BLUE);
    box(r, 3, f - 24, w - 6, 25, CORAL);
    for (let x = 4; x < w - 8; x += 8) { r(x, g - 26, 4, 5, WHITE); r(x + 4, g - 26, 4, 5, RED); }
    // A cart, large, on the roof.
    const x = mid - 14, y = f - 38;
    r(x - 5, y, 7, 2, INK); box(r, x, y, 28, 13, STONE); for (let i = 4; i < 26; i += 5) r(x + i, y + 1, 1, 11, INK); r(x + 3, y - 5, 8, 6, RED); r(x + 12, y - 7, 6, 8, GOLD); r(x + 19, y - 4, 7, 5, DEEP_PINK);
    for (const wx of [x + 3, x + 20]) box(r, wx, y + 14, 6, 6, COCOA);
    board(a, Math.min(w - 20, 70));
    box(r, 9, g - 19, w - 44, 19, LIGHT_BLUE);
    for (let sx = 11; sx < w - 42; sx += 12) { box(r, sx, g - 7, 11, 7, WOOD); r(sx + 2, g - 9, 3, 3, RED); r(sx + 6, g - 10, 3, 4, GOLD); }
  } },
  post: { up: 16, wide: 60, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, "#D63A4F", CREAM);
    box(r, 6, f - 24, w - 12, 25, "#D63A4F"); r(4, f - 26, w - 8, 3, INK);
    box(r, mid - 13, f - 41, 26, 22, WHITE); r(mid - 8, f - 37, 16, 3, RED); r(mid - 8, f - 31, 16, 3, RED); r(mid - 2, f - 28, 4, 7, RED);
    board(a, Math.min(w - 20, 76));
    // The round red post box.
    box(r, 14, g - 20, 15, 20, "#D63A4F"); r(16, g - 22, 11, 3, INK); r(17, g - 14, 9, 2, INK); r(17, g - 9, 9, 6, CREAM);
    window_(r, 36, g - 18, Math.max(12, w - 74), 12, CREAM);
  } },
  library: { up: 22, wide: 56, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, CREAM);
    box(r, 5, f - 22, w - 10, 23, STONE);
    gable(r, mid, f - 42, 21, Math.round(w / 2) - 4, "#EFE6E8");
    for (let i = 0; i < 6; i++) r(mid - 15 + i * 5, f - 33 + (i % 2), 4, 10 - (i % 2), [RED, BLUE, GOLD, DARK_WISTERIA, CORAL, WOOD][i]);
    board(a, Math.min(w - 20, 66));
    for (let x = 10; x < w - 36; x += 11) { r(x, g - 24, 6, 24, INK); r(x + 1, g - 23, 4, 22, WHITE); r(x - 1, g - 26, 8, 3, STONE); r(x - 1, g - 2, 8, 2, STONE); }
  } },
  bank: { up: 24, wide: 44, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, "#E9DFE1", COCOA);
    box(r, 5, f - 22, w - 10, 23, STONE);
    gable(r, mid, f - 44, 23, Math.round(w / 2) - 4, "#EFE6E8");
    box(r, mid - 9, f - 37, 18, 16, GOLD); r(mid - 5, f - 34, 2, 3, INK); r(mid + 3, f - 34, 2, 3, INK); r(mid - 3, f - 32, 6, 2, INK); r(mid - 1, f - 31, 2, 8, INK); r(mid - 4, f - 28, 8, 1, INK); r(mid - 4, f - 26, 8, 1, INK);
    board(a, Math.min(w - 20, 44));
    for (let x = 11; x < w - 36; x += 11) { r(x, g - 24, 7, 24, INK); r(x + 1, g - 23, 5, 22, WHITE); r(x + 3, g - 23, 1, 22, STONE); r(x - 1, g - 26, 9, 3, STONE); }
  } },
  castle: { up: 46, wide: 40, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, WHITE);
    for (let x = 8, i = 0; x < w - 36; x += 8, i++) for (let y = g - 9; y < g; y += 5) box(r, x + (y % 2 ? 3 : 0), y, 9, 6, i % 2 ? STONE : "#D0C6C9");
    window_(r, 16, g - 22, 9, 9, INK); window_(r, 34, g - 22, 9, 9, INK);
    const roof = (y: number, half: number) => { r(mid - half - 1, y, half * 2 + 2, 8, INK); r(mid - half + 2, y + 1, half * 2 - 4, 3, "#4E3F7A"); r(mid - half, y + 4, half * 2, 3, "#6A58A0"); r(mid - half - 3, y - 2, 5, 4, INK); r(mid + half - 2, y - 2, 5, 4, INK); };
    box(r, mid - 26, f - 34, 52, 17, WHITE); for (let x = mid - 20; x < mid + 18; x += 10) r(x, f - 30, 5, 6, INK);
    box(r, mid - 18, f - 52, 36, 16, WHITE); for (let x = mid - 12; x < mid + 10; x += 9) r(x, f - 48, 4, 5, INK);
    roof(f - 24, 36); board(a, Math.min(w - 20, 40)); roof(f - 40, 30); roof(f - 57, 22);
    gable(r, mid, f - 68, 11, 14, "#6A58A0");
    // The golden fish on the ridge.
    for (const x of [mid - 14, mid + 9]) { r(x, f - 72, 6, 5, INK); r(x + 1, f - 71, 4, 3, GOLD); }
  } },
  tower: { up: 70, wide: 46, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, "#FFF0E0", LIGHT_BLUE);
    r(0, 0, w, f, "clear");
    // A red and white lattice tower, standing on a low building.
    const top = 4, foot = f;
    for (let y = top + 14; y < foot; y++) {
      const k = (y - top - 14) / (foot - top - 14), half = Math.round(3 + k * k * 24), red = Math.floor((y - top) / 12) % 2 === 0;
      for (const x of [mid - half, mid + half - 3]) { r(x - 1, y, 5, 1, INK); r(x, y, 3, 1, red ? RED : WHITE); }
      if ((y - top) % 9 < 2) r(mid - half, y, half * 2, 1, red ? RED : WHITE);
      const zig = ((y - top) % 18) / 18, at = Math.round(-half + (zig < 0.5 ? zig * 4 * half : (1 - zig) * 4 * half));
      r(mid + at - 1, y, 2, 1, red ? RED : STONE);
    }
    r(mid - 1, top, 2, 14, INK); box(r, mid - 9, top + 14, 18, 8, WHITE); r(mid - 6, top + 17, 12, 2, BLUE);
    box(r, mid - 15, f - 42, 30, 10, WHITE); for (let x = mid - 11; x < mid + 10; x += 6) r(x, f - 39, 3, 4, BLUE);
    r(4, f - 22, w - 8, 23, INK); r(5, f - 21, w - 10, 21, "#FFF0E0");
    board(a, Math.min(w - 20, 46));
    window_(r, 12, g - 18, 26, 12);
  } },
  hours: { up: 52, wide: 56, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    box(r, mid - 17, f - 62, 34, 46, "#FFF0E0"); gable(r, mid, f - 76, 15, 22, DARK_CORAL);
    box(r, mid - 12, f - 57, 24, 24, WHITE); r(mid - 1, f - 54, 2, 10, INK); r(mid - 1, f - 46, 8, 2, INK);
    for (const [x, y] of [[0, -55], [0, -37], [-9, -46], [8, -46]]) r(mid + x, f + y, 2, 2, DARK_WISTERIA);
    box(r, mid - 5, f - 30, 10, 12, DARK_WOOD); r(mid - 3, f - 27, 6, 6, GOLD);
    board(a, Math.min(w - 20, 40)); void g;
  } },
  sizes: { up: 56, wide: 44, draw(a) {
    const { w, f, r } = a, mid = Math.round(w / 2);
    for (const x of [mid - 14, mid + 10]) { r(x, f - 58, 5, 46, INK); r(x + 1, f - 58, 3, 46, WOOD); }
    for (let y = f - 50; y < f - 18; y += 11) { r(mid - 12, y, 24, 2, DARK_WOOD); for (let i = 0; i < 11; i++) r(mid - 11 + i * 2, y + i, 2, 1, DARK_WOOD); }
    box(r, mid - 20, f - 64, 40, 6, WOOD); box(r, mid - 17, f - 74, 34, 11, COCOA); r(mid - 13, f - 71, 26, 6, "#FFE0A8"); r(mid - 1, f - 72, 2, 8, INK);
    gable(r, mid, f - 85, 12, 24, "#4E3F7A");
    board(a, Math.min(w - 20, 44));
  } },
  shrine: { up: 16, wide: 60, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2), dx = w - 31;
    front(a, "#FFF6E6");
    // The curved roof with crossed beams.
    for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 16; k++) r(mid + i * (k - 5) - 1, f - 24 - k - 8, 3, 2, k % 2 ? DARK_GOLD : COCOA);
    gable(r, mid, f - 30, 22, Math.round(w / 2) - 2, "#4E3F7A"); r(2, f - 9, w - 4, 4, INK); r(3, f - 8, w - 6, 2, RED);
    board(a, Math.min(w - 20, 56));
    // The red gate in front of the door.
    for (const x of [dx - 6, dx + 19]) { r(x, g - 30, 5, 31, INK); r(x + 1, g - 30, 3, 30, RED); }
    r(dx - 12, g - 33, 41, 5, INK); r(dx - 11, g - 32, 39, 3, RED); r(dx - 8, g - 25, 33, 4, INK); r(dx - 7, g - 24, 31, 2, RED);
    for (let x = 12; x < dx - 16; x += 10) { box(r, x, g - 14, 7, 14, STONE); box(r, x - 1, g - 19, 9, 7, "#FFE0A8"); }
  } },
  bath: { up: 40, wide: 56, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    // The tall chimney of a bath house, and its steam.
    const cx = 10;
    box(r, cx, f - 58, 12, 46, "#C96A50"); r(cx - 2, f - 60, 16, 5, INK); r(cx + 1, f - 46, 10, 3, WHITE);
    for (const [x, y, s] of [[cx + 6, -68, 9], [cx + 14, -76, 7], [cx + 24, -72, 5]] as const) { r(x, f + y, s, s - 2, WHITE); r(x + 1, f + y - 1, s - 2, s, WHITE); }
    gable(r, mid, f - 34, 20, Math.round(w / 2) - 16, "#4E3F7A");
    board(a, Math.min(w - 20, 44));
    for (let x = 9; x < w - 9; x += 8) { r(x, g - 27, 7, 7, x % 16 < 8 ? BLUE : DARK_WISTERIA); r(x + 2, g - 25, 3, 2, WHITE); }
    // A wooden tub.
    box(r, 13, g - 11, 17, 11, WOOD); r(14, g - 7, 15, 2, DARK_WOOD); r(15, g - 13, 13, 3, LIGHT_BLUE);
  } },
  aquarium: { up: 30, wide: 76, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2), half = Math.round(w / 2) - 4;
    front(a, "#D2E1FB", DARK_WISTERIA);
    for (let y = 0; y < 44; y++) { const s = Math.round(half * Math.sqrt(1 - ((43 - y) / 44) ** 2)); r(mid - s - 1, f - 44 + y, s * 2 + 2, 1, INK); if (y) r(mid - s, f - 44 + y, s * 2, 1, y % 8 < 2 ? LIGHT_BLUE : BLUE); }
    const fish = (x: number, y: number, c: string) => { box(r, x, y, 14, 8, c); r(x + 13, y + 1, 5, 2, c); r(x + 13, y + 5, 5, 2, c); r(x + 3, y + 2, 2, 2, INK); };
    fish(mid - 25, f - 30, GOLD); fish(mid + 6, f - 36, CORAL); fish(mid - 6, f - 24, PINK);
    board(a, Math.min(w - 20, 76));
    box(r, 9, g - 20, w - 44, 17, BLUE); fish(14, g - 16, GOLD); r(w - 46, g - 17, 2, 2, WHITE); r(w - 50, g - 12, 2, 2, WHITE);
  } },
  tyre: { up: 14, wide: 44, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    const tyre = (x: number, y: number, s: number) => { r(x + 2, y, s - 4, s, INK); r(x, y + 2, s, s - 4, INK); r(x + 1, y + 1, s - 2, s - 2, INK); r(x + s / 4, y + s / 4, s / 2, s / 2, STONE); r(x + s / 2 - 1, y + s / 2 - 1, 2, 2, INK); };
    box(r, 8, f - 24, w - 16, 25, STONE); r(5, f - 27, w - 10, 5, INK); r(6, f - 26, w - 12, 3, GOLD);
    tyre(mid - 13, f - 48, 26);
    board(a, Math.min(w - 20, 44));
    box(r, 10, g - 24, w - 46, 24, "#857A80"); for (let y = g - 20; y < g - 2; y += 4) r(11, y, w - 48, 1, INK);
    tyre(w - 45, g - 12, 12); tyre(w - 45, g - 23, 12);
    // A car, up to be mended.
    box(r, 15, g - 17, 24, 9, CORAL); box(r, 20, g - 23, 14, 7, LIGHT_BLUE); tyre(16, g - 10, 8); tyre(30, g - 10, 8);
  } },
  hotel: { up: 30, wide: 44, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    box(r, 8, f - 46, w - 16, 47, "#FFF0E0"); r(6, f - 48, w - 12, 4, INK);
    for (let y = f - 40; y < f - 20; y += 11) for (let x = 13; x < w - 26; x += 11) window_(r, x, y, 9, 8, (x + y) % 3 ? "#FFE0A8" : LIGHT_BLUE);
    // The bed that says people sleep here, and the word down the side.
    box(r, mid - 14, f - 59, 28, 12, WHITE); r(mid - 13, f - 54, 26, 5, BLUE); r(mid - 11, f - 57, 7, 4, PINK); r(mid - 14, f - 63, 3, 16, INK); r(mid + 11, f - 55, 3, 8, INK);
    box(r, w - 14, f - 42, 11, 40, DARK_WISTERIA);
    for (const [i, part] of ["x.x|xxx|x.x", "xxx|x.x|xxx", "xxx|.x.|.x.", "xxx|xx.|xxx", "x..|x..|xxx"].entries()) part.split("|").forEach((row, y) => [...row].forEach((c, x) => { if (c === "x") r(w - 11 + x * 2, f - 39 + i * 7 + y * 2, 2, 2, GOLD); }));
    board(a, Math.min(w - 20, 44)); void g;
  } },
  trains: { up: 22, wide: 56, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    front(a, "#A0685A");
    for (let y = 0; y < 30; y++) { const s = Math.round((w / 2 - 4) * Math.sqrt(1 - ((29 - y) / 31) ** 2)); r(mid - s - 1, f - 30 + y, s * 2 + 2, 1, INK); if (y) r(mid - s, f - 30 + y, s * 2, 1, y % 6 < 1 ? DARK_WOOD : "#8C7FB8"); }
    board(a, Math.min(w - 20, 44));
    // A train standing half out of the shed.
    box(r, 11, g - 25, 32, 24, "#FFF3DC"); r(12, g - 24, 30, 5, BLUE); window_(r, 14, g - 18, 12, 9); window_(r, 28, g - 18, 12, 9); r(12, g - 7, 30, 3, CORAL); r(14, g - 4, 4, 3, GOLD); r(36, g - 4, 4, 3, GOLD);
    for (let x = 6; x < 48; x += 6) r(x, g - 1, 4, 2, STONE);
  } },
  tama: { up: 16, wide: 40, draw(a) {
    const { w, f, g, r } = a, mid = Math.round(w / 2);
    // Ears on the roof, whiskers by the window: a cat lives here.
    for (const x of [14, w - 34]) { gable(r, x + 10, f - 48, 16, 10, CREAM); gable(r, x + 10, f - 42, 9, 5, PINK); }
    board(a, Math.min(w - 20, 40));
    r(14, g - 19, 24, 14, "#FFE0A8"); r(20, g - 14, 12, 9, INK); r(20, g - 17, 3, 4, INK); r(29, g - 17, 3, 4, INK); r(23, g - 11, 2, 2, GOLD); r(28, g - 11, 2, 2, GOLD);
    for (const y of [g - 12, g - 8]) { r(9, y, 6, 1, INK); r(37, y, 6, 1, INK); }
    void mid;
  } },
};
/** Rooms with a front of their own. */
const OWN: Record<string, string> = {
  "station-square": "station", "station-old": "station", "station-city": "station", "station-town": "station", "station-sea": "station",
  school: "school", "old-school": "school", hospital: "hospital", police: "police", konbini: "konbini", supermarket: "supermarket", post: "post", library: "library",
  bank: "bank", castle: "castle", tower: "tower", hours: "hours", sizes: "sizes", shrine: "shrine", bath: "bath", onsen: "bath", aquarium: "aquarium", tyre: "tyre",
  hotel: "hotel", trains: "trains", "tama-home": "tama",
};

/**
 * The house as `room` should look: `base` is the usual house, `front_` the height of its front wall, `signed` how wide its name is.
 * Null where the usual house is right.
 */
export function facade(base: HTMLCanvasElement, room: string, frontHigh: number): HTMLCanvasElement | null {
  const own = FRONTS[OWN[room]], roof = ON_ROOF[room];
  if (!own && !roof) return null;
  const top = roof ? model(roof) : null;
  const w = base.width, f = base.height - frontHigh - 1;
  // A model stands with its foot on the sign board's top edge, so the taller ones need room above the roof.
  const up = own ? own.up : Math.max(0, top!.height - (f - 17) + 1);
  return make(w, base.height + up, (ctx, plain) => {
    ctx.drawImage(base, 0, up);
    const r: Draw = (x, y, rw, rh, colour) => (colour === "clear" ? ctx.clearRect(x, y, rw, rh) : plain(x, y, rw, rh, colour));
    if (own) own.draw({ w, f: f + up, g: base.height + up - 1, r, ctx });
    else ctx.drawImage(top!, Math.round((w - top!.width) / 2), up + f - 17 - top!.height + 1);
  });
}

/** The airport: a glass terminal, its control tower and a plane waiting. The door is in the middle, the name over it. */
export function airportTerminal() {
  const w = 168, h = 112;
  return make(w, h, (_, r) => {
    const f = 72, g = h - 1, mid = w / 2;
    // The control tower.
    box(r, 14, 22, 14, f - 20, "#E4ECFA"); box(r, 6, 8, 30, 17, LIGHT_BLUE); for (let x = 12; x < 34; x += 6) r(x, 9, 1, 15, INK); r(5, 5, 32, 5, INK); r(6, 6, 30, 3, RED); r(20, 0, 2, 5, INK); r(19, 0, 4, 2, RED);
    // The plane, nose to the left, on the roof where it is seen from afar.
    const x = 56, y = 24;
    for (let i = 0; i < 14; i++) r(x + 56 + Math.floor(i / 2), y - 2 - i, 14 - Math.floor(i / 2), 1, i === 13 ? INK : DARK_CORAL);
    r(x + 55, y - 3, 1, 4, INK); box(r, x + 2, y, 82, 17, WHITE); r(x, y + 3, 3, 11, INK); r(x + 1, y + 4, 2, 9, WHITE);
    r(x + 3, y + 10, 80, 3, BLUE); r(x + 6, y + 3, 7, 5, INK); r(x + 7, y + 4, 5, 3, LIGHT_BLUE);
    for (let wx = x + 20; wx < x + 74; wx += 7) { r(wx, y + 4, 4, 4, INK); r(wx + 1, y + 5, 2, 2, LIGHT_BLUE); }
    for (let i = 0; i < 15; i++) { r(x + 32 + i, y + 12 + i, 20 - i, 1, STONE); r(x + 31 + i, y + 12 + i, 1, 1, INK); r(x + 52, y + 12 + i, 1, i < 2 ? 1 : 0, INK); } r(x + 46, y + 26, 7, 1, INK);
    box(r, x + 36, y + 20, 13, 7, DARK_WISTERIA);
    // The terminal: a long low roof over a wall of glass.
    for (let i = 0; i < 12; i++) r(10 - i / 2, f - 24 + i, w - 20 + i, 1, i === 0 ? INK : i < 4 ? "#C9B6EF" : "#8C7FB8");
    box(r, 2, f - 13, w - 4, g - f + 14, "#E4ECFA");
    for (let gx = 8; gx < w - 12; gx += 13) if (Math.abs(gx + 5 - mid) > 20) { box(r, gx, g - 24, 11, 22, LIGHT_BLUE); r(gx + 2, g - 22, 2, 8, WHITE); r(gx + 1, g - 13, 9, 1, BLUE); }
    box(r, mid - 17, g - 23, 34, 24, BLUE); r(mid, g - 22, 1, 22, INK); r(mid - 12, g - 20, 3, 9, LIGHT_BLUE); r(mid + 5, g - 20, 3, 9, LIGHT_BLUE);
    r(mid - 24, g - 27, 48, 4, INK); r(mid - 23, g - 26, 46, 2, GOLD);
    box(r, mid - 29, f - 12, 58, 17, GOLD); r(mid - 27, f - 10, 54, 13, CREAM);
  });
}
/** Where on that picture the name goes, counted from its top. */
export const AIRPORT_SIGN = 68;

// The airport, the same in every region: a ticket, check-in, the security gate, then the flight.
import { actor, make } from "./rooms/api";
import type { Game, Room, RoomMaker } from "./rooms/api";
import { REGIONS } from "./zones";

const INK = "#2A1C18", WHITE = "#fff", CORAL = "#FF7F5C", BLUE = "#4F7BD9", GOLD = "#FFB938", CREAM = "#FFF3DC", STEEL = "#9A93B0";
const FARE = 800;

const counter = (w: number, top: string) => make(w, 34, (_, r) => { r(0, 0, w, 34, INK); r(1, 1, w - 2, 10, top); r(1, 12, w - 2, 21, CREAM); r(4, 16, w - 8, 3, top); r(8, 3, 14, 6, STEEL); r(9, 4, 12, 4, BLUE); });
const gate = () => make(34, 44, (_, r) => { r(0, 0, 34, 6, INK); r(1, 1, 32, 4, STEEL); r(0, 0, 6, 44, INK); r(1, 1, 4, 42, STEEL); r(28, 0, 6, 44, INK); r(29, 1, 4, 42, STEEL); r(14, 2, 6, 2, CORAL); });
const board = () => make(110, 40, (_, r) => {
  r(0, 0, 110, 40, INK); r(2, 2, 106, 36, "#1B1230");
  for (let i = 0; i < 3; i++) { r(8, 7 + i * 11, 34, 4, GOLD); r(48, 7 + i * 11, 26, 4, WHITE); r(82, 7 + i * 11, 18, 4, i === 1 ? CORAL : BLUE); }
});
const plane = () => make(62, 30, (_, r) => { r(8, 11, 46, 9, INK); r(9, 12, 44, 7, WHITE); r(50, 8, 6, 8, INK); r(51, 2, 8, 10, CORAL); r(24, 18, 14, 10, INK); r(25, 18, 12, 9, STEEL); for (let x = 14; x < 46; x += 6) r(x, 14, 3, 2, BLUE); });
const seats = () => make(56, 20, (_, r) => { for (let i = 0; i < 4; i++) { r(i * 14, 2, 12, 14, INK); r(i * 14 + 1, 3, 10, 12, BLUE); r(i * 14 + 1, 16, 2, 4, INK); r(i * 14 + 9, 16, 2, 4, INK); } });

/** `here` says which region Tama is in; `fly` takes her to another. */
export function airport(here: () => number, fly: (to: number) => void, shutTo: (to: number) => boolean = () => false): RoomMaker {
  return (game: Game): Room => {
    let to = -1, checked = false, through = false;
    const say = (who: string, ja: string, romaji: string, en: string) => { game.closeMenu(); game.say(who, ja, romaji, en); };
    const tickets = () => game.menu("きっぷ (ticket)", REGIONS.map((r, i) => ({
      label: r.ja, sub: shutTo(i) ? `${r.name}: opens later in the story` : r.name, end: i === here() ? "ここ" : `¥${FARE}`, disabled: i === here() || shutTo(i),
      pick: () => {
        // Nobody is left stranded: with too little money, the ticket is a gift.
        const free = !game.pay(FARE);
        to = i; checked = false; through = false;
        say("Ticket counter", `こちら、${r.ja}いきの こうくうけんです。`, `Kochira, ${r.name} iki no koukuuken desu.`, free ? "Here is your ticket. This one is on the airline." : "Here is your ticket. Please check in next.");
      },
    })), "Where would you like to fly?", "tickets");
    return {
      name: "Airport", ja: "くうこう", w: 300, h: 210, floor: ["#E4DEF0", "#DAD2EA"], wall: "#C6D6F8",
      things: [
        { img: board(), x: 150, base: 50, flat: true }, { img: plane(), x: 252, base: 48, flat: true },
        { img: counter(56, CORAL), x: 46, base: 96, block: [56, 12] },
        { img: counter(56, BLUE), x: 130, base: 96, block: [56, 12] },
        { img: gate(), x: 214, base: 104 },
        { img: seats(), x: 58, base: 176, block: [56, 8] },
      ],
      // Someone behind each counter and at the gates, and travellers waiting.
      people: [actor("clerk", 46, 72), actor("stationWorker", 130, 72), actor("officer", 238, 112), actor("tourist", 168, 176), actor("granny", 252, 168)],
      spots: [
        { x: 46, y: 108, label: "Buy", name: "きっぷ", act: tickets },
        { x: 130, y: 108, label: "Use", name: "チェックイン", act: () => {
          if (to < 0) return say("Check-in", "さきに こうくうけんを かって ください。", "Saki ni koukuuken o katte kudasai.", "Please buy a ticket first.");
          game.menu("チェックイン", [
            { label: "まどがわの せきを おねがいします", sub: "madogawa no seki o onegai shimasu, a window seat please", pick: () => { checked = true; say("Check-in", "かしこまりました。まどがわの おせきです。", "Kashikomarimashita. Madogawa no oseki desu.", "Here you are, a window seat."); } },
            { label: "つうろがわの せきを おねがいします", sub: "tsuurogawa no seki o onegai shimasu, an aisle seat please", pick: () => { checked = true; say("Check-in", "かしこまりました。つうろがわの おせきです。", "Kashikomarimashita. Tsuurogawa no oseki desu.", "Here you are, an aisle seat."); } },
          ], "まどがわと つうろがわ、どちらの おせきが よろしいですか。(Window or aisle: which seat would you like?)");
        } },
        { x: 214, y: 112, label: "Use", name: "ほあんけんさ", act: () => {
          if (!checked) return say("Security", "さきに チェックインを おねがいします。", "Saki ni chekku-in o onegai shimasu.", "Please check in first.");
          game.menu("ほあんけんさ (security)", [
            { label: "のみものが あります", sub: "nomimono ga arimasu, I have a drink", pick: () => { through = true; game.chime("good"); say("Security", "ありがとうございます。おすすみ ください。", "Arigatou gozaimasu. Osusumi kudasai.", "Thank you. Please go through."); } },
            { label: "そのまま いきます", sub: "sono mama ikimasu, I walk straight in", pick: () => { game.chime("bad"); say("Security", "おのみものを かくにんさせて ください。", "Onomimono o kakunin sasete kudasai.", "Let me check your drink, please."); } },
          ], "おのみものは おもちですか。(Do you have any drinks?)");
        } },
        { x: 262, y: 112, label: "Go in", name: "とうじょうぐち", act: () => {
          if (!through) return say("Boarding gate", "さきに ほあんけんさを うけて ください。", "Saki ni hoan kensa o ukete kudasai.", "Please go through security first.");
          game.menu("ごとうじょうの ごあんない", [
            { label: "ひこうきに のる", sub: "hikouki ni noru, board the plane", pick: () => { game.closeMenu(); game.chime("bell"); fly(to); } },
          ], `${REGIONS[to].ja}いき、ただいまから ごとうじょうを かいし いたします。(Now boarding.)`);
        } },
      ],
    };
  };
}

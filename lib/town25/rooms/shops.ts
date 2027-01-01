/** The shops of the town: supermarket, konbini, clothes, ramen, bakery, souvenir, beach house and post office. */
import type { RoomMaker } from "./api";
import { OWN } from "./shops-kit";
import { withHints } from "./places-kit";
import { market } from "./shops-market";
import { food } from "./shops-food";
import { goods } from "./shops-goods";

/** Every shop tells the game about all the extra things, so the bag can show any of them. */
const shops: Record<string, RoomMaker> = Object.fromEntries(
  Object.entries({ ...market, ...food, ...goods }).map(([id, maker]): [string, RoomMaker] => [id, (game) => {
    for (const { id, ja, romaji, en, icon } of Object.values(OWN)) game.item(id, { ja, romaji, en, icon });
    return maker(game);
  }]),
);
export const rooms = withHints(shops, {
  supermarket: "かごを とって、かいものを しましょう (take a basket and shop)",
  konbini: "しなものを えらんで、レジへ (choose, then pay at the till)",
  ramen: "まず しょっけんを かいましょう (buy a meal ticket first)",
  bakery: "トレーを とって、パンを えらびましょう (tray first, then bread)",
  beach: "ちゅうもんするか、かいものを しましょう (order food or shop)",
  clothes: "ふくを えらびましょう (pick some clothes)",
  souvenir: "おみやげを えらびましょう (pick a souvenir)",
  post: "ばんごうふだを とりましょう (take a numbered ticket)",
});

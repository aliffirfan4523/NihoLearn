/** The shops of the town: supermarket, konbini, clothes, ramen, bakery, souvenir, beach house and post office. */
import type { RoomMaker } from "./api";
import { OWN } from "./shops-kit";
import { market } from "./shops-market";
import { food } from "./shops-food";
import { goods } from "./shops-goods";

/** Every shop tells the game about all the extra things, so the bag can show any of them. */
export const rooms: Record<string, RoomMaker> = Object.fromEntries(
  Object.entries({ ...market, ...food, ...goods }).map(([id, maker]): [string, RoomMaker] => [id, (game) => {
    for (const { id, ja, romaji, en, icon } of Object.values(OWN)) game.item(id, { ja, romaji, en, icon });
    return maker(game);
  }]),
);

/** Column x 2600 to 3200: the canal quarter above, the hot spring town below. */
import type { Area } from "./api";
import { city } from "./east2-city";
import { spa } from "./east2-spa";
import { cityRooms } from "./east2-rooms-city";
import { spaRooms } from "./east2-rooms-spa";

export const areas: Area[] = [{ ...city, rooms: cityRooms }, { ...spa, rooms: spaRooms }];

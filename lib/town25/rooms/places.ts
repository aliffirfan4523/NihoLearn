/** The public places: school, police box, library, hospital, aquarium, shrine, hot spring and tea house. */
import type { RoomMaker } from "./api";
import { rooms as school } from "./places-school";
import { rooms as sea } from "./places-sea";
import { rooms as tea } from "./places-tea";
import { rooms as town } from "./places-town";

export const rooms: Record<string, RoomMaker> = { ...school, ...town, ...sea, ...tea };

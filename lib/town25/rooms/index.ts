import type { RoomMaker } from "./api";
import { dressed } from "./dress";
import { rooms as home } from "./home";
import { rooms as houses } from "./houses";
import { rooms as places } from "./places";
import { rooms as shops } from "./shops";
import { rooms as station } from "./station";

export const ROOMS: Record<string, RoomMaker> = dressed({ ...home, ...houses, ...places, ...shops, ...station });

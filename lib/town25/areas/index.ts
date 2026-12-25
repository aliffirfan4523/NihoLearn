import type { Area } from "./api";
import { dressed } from "../rooms/dress";
import { areas as east1 } from "./east1";
import { areas as east2 } from "./east2";
import { areas as east3 } from "./east3";
import { areas as snow1 } from "./snow1";
import { areas as snow2 } from "./snow2";
import { areas as old1 } from "./old1";
import { areas as old2 } from "./old2";
import { areas as isle1 } from "./isle1";
import { areas as isle2 } from "./isle2";
import { areas as lake1 } from "./lake1";

export const EXTRA: Area[] = [...east1, ...east2, ...east3, ...snow1, ...snow2, ...old1, ...old2, ...isle1, ...isle2, ...lake1].map((area) => ({ ...area, rooms: dressed(area.rooms) }));

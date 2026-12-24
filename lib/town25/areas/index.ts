import type { Area } from "./api";
import { areas as east1 } from "./east1";
import { areas as east2 } from "./east2";
import { areas as east3 } from "./east3";

export const EXTRA: Area[] = [...east1, ...east2, ...east3];

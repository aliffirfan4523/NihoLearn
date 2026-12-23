import type { AreaId } from "@/lib/street/shops";
import { STALL_X, STATION_X } from "@/lib/street/street-map";

/** Where an event's host waits: on the first street and in the town. */
const HOSTS_AT: Partial<Record<AreaId, number>> = { street: Math.round((STALL_X + STATION_X) / 2) + 3, town: 590 };
export const eventStandX = (area: AreaId): number | null => HOSTS_AT[area] ?? null;
/** The decoration stands just left of the host, partly behind. */
export const STAND_ART = -11;

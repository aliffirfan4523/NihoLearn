import { PEOPLE } from "@/lib/street/people";
import type { LookId } from "@/lib/street/people-art";
import { TOWNS } from "@/lib/street/town";

/** Who stands out in the weather and has something to say about it. The boss has other things on his mind. */
export const OUTDOORS = new Set<LookId>([...PEOPLE.map((p) => p.id), ...Object.values(TOWNS).flatMap((town) => town.outside.map((p) => p.id))].filter((id) => id !== "kuroda"));

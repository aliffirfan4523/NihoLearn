import { HOSTS } from "@/lib/street/neighbours";
import { PEOPLE } from "@/lib/street/people";
import type { LookId } from "@/lib/street/people-art";
import type { HostShopId } from "@/lib/street/pixels";
import { TOWNSFOLK, type TownspersonId } from "@/lib/street/townsfolk";

/** What anyone in the street or the town is called, in the middle of a sentence. */
export const nameOf = (id: LookId): string =>
  id in TOWNSFOLK ? TOWNSFOLK[id as TownspersonId].name : id.startsWith("host-") ? HOSTS[id.slice(5) as HostShopId].name : PEOPLE.find((p) => p.id === id)!.name;

"use client";

import { GamePanel } from "@/components/street/walk/GamePanel";
import type { WalkHouse } from "@/components/street/walk/houses";
import { STOPS } from "@/lib/street/line";
import type { AreaId } from "@/lib/street/shops";
import { building } from "@/lib/street/town-art";

/** The map in the station: every stop on the line, and how far each street has come. */
export function TrainPanel({ here, houses, ride, close }: { here: AreaId; houses: WalkHouse[]; ride: (to: AreaId) => void; close: () => void }) {
  return (
    <GamePanel look={building("station").picture} title="Where to?" turn={0} turns={0} close={close}>
      <ul aria-label="Stops" className="grid gap-2.5 @[560px]:grid-cols-5 @[560px]:gap-2.5">
        {STOPS.map(({ id, sign, name, detail }) => {
          const street = houses.filter((house) => house.street === id);
          const open = street.filter((house) => house.open).length;
          return (
            <li key={id}>
              <button
                type="button"
                disabled={id === here}
                onClick={() => ride(id)}
                className="px-key flex min-h-14 w-full flex-col items-center justify-center bg-sheet px-2 pt-1.5 pb-2.5 text-center leading-tight disabled:bg-gold disabled:text-cocoa @[560px]:h-full"
              >
                <span lang="ja" className="font-kana text-[20px] font-semibold">{sign}</span>
                <span className="text-[15px] font-black">{name}</span>
                <span className="text-[14px]">{id === here ? "You are here" : street.length > 0 ? `${open} of ${street.length} open` : detail}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </GamePanel>
  );
}

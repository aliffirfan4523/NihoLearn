"use client";

import "@/components/street/street.css";
import "@/components/street/walk/walk.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { WalkHouse } from "@/components/street/walk/houses";
import { Room } from "@/components/street/walk/Room";
import { roomSpots, streetSpots, type Spot } from "@/components/street/walk/spots";
import { Stage } from "@/components/street/walk/Stage";
import { playJapaneseAudio } from "@/lib/audio";
import { DOOR_X, ROOM, ROOM_VIEW } from "@/lib/street/rooms";
import { GATE_X, houseX, STREET, VIEW } from "@/lib/street/street-map";

/** The street Tama walks along, and the houses she goes into. Which house she is in lives in the address, so Back works. */
export function Walk({ houses, start, title, sky, distance, street }: {
  houses: WalkHouse[];
  /** The house Tama starts next to. */
  start: string | null;
  title: ReactNode;
  sky: ReactNode;
  distance: ReactNode;
  street: ReactNode;
}) {
  const router = useRouter();
  const param = useSearchParams().get("house");
  const house = houses.find((h) => h.id === param) ?? null;
  // Coming out again, Tama stands at the door she went in by.
  const [last, setLast] = useState<{ place: string | null; door: string | null; moved: boolean }>({ place: house?.id ?? null, door: house?.id ?? null, moved: false });
  const place = house?.id ?? null;
  if (last.place !== place) setLast({ place, door: place ?? last.place, moved: true });

  const go = (id: string | null) => window.history.pushState(null, "", id ? `/street?house=${id}` : "/street");

  const act = (spot: Spot) => {
    if (spot.go !== undefined) go(spot.go);
    else if (spot.say) playJapaneseAudio(spot.say);
    else if (spot.href) router.push(spot.href);
  };

  if (house) {
    return (
      <Stage
        key={house.id}
        ground={ROOM}
        view={ROOM_VIEW}
        startX={DOOR_X + 8}
        spots={roomSpots(house)}
        act={act}
        arrived={last.moved}
        label={`Inside ${house.place}`}
        title={<h1 className="px mt-4 w-fit bg-white px-3 py-1.5 font-sign text-[20px] leading-tight text-cocoa lg:mt-6 lg:px-5 lg:py-2.5 lg:text-[28px]"><span lang="ja">{house.sign}</span>, {house.place}</h1>}
        world={<Room house={house} />}
      />
    );
  }
  const doorway = houses.find((h) => h.id === (last.door ?? start));
  return (
    <Stage
      key="street"
      ground={STREET}
      view={VIEW}
      startX={doorway ? houseX(doorway.id) : GATE_X}
      spots={streetSpots(houses)}
      act={act}
      arrived={last.moved}
      label="Your street"
      title={title}
      sky={sky}
      distance={distance}
      world={street}
    />
  );
}

"use client";

import "@/components/street/street.css";
import "@/components/street/walk/walk.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { WalkHouse } from "@/components/street/walk/houses";
import { Room } from "@/components/street/walk/Room";
import { HousesPanel } from "@/components/street/walk/HousesPanel";
import { roomSpots, streetSpots, type Spot } from "@/components/street/walk/spots";
import { fillScreen, PlayScreen, useSideways } from "@/components/street/walk/PlayScreen";
import { Stage, type Did } from "@/components/street/walk/Stage";
import { LESSONS, saveTutorial, Tutorial, useTutorialDone, type Lesson } from "@/components/street/walk/Tutorial";
import { playJapaneseAudio } from "@/lib/audio";
import { DOOR_X, ROOM, ROOM_DEPTH, ROOM_VIEW } from "@/lib/street/rooms";
import { DEPTH, GATE_X, houseX, STREET, VIEW } from "@/lib/street/street-map";

/** The street Tama walks along, and the houses she goes into. Which house she is in lives in the address, so Back works. */
export function Walk({ houses, start, title, sky, distance, street, list }: {
  houses: WalkHouse[];
  /** The house Tama starts next to. */
  start: string | null;
  title: ReactNode;
  sky: ReactNode;
  distance: ReactNode;
  street: ReactNode;
  /** Every house and the next lesson, for the panel. */
  list: ReactNode;
}) {
  const router = useRouter();
  const param = useSearchParams().get("house");
  const house = houses.find((h) => h.id === param) ?? null;
  // Coming out again, Tama stands at the door she went in by.
  const [last, setLast] = useState<{ place: string | null; door: string | null; moved: boolean }>({ place: house?.id ?? null, door: house?.id ?? null, moved: false });
  const place = house?.id ?? null;
  // Turning a phone sideways is enough to play. Leaving holds until it is turned back.
  const sideways = useSideways();
  const [pressed, setPressed] = useState(false);
  const [left, setLeft] = useState(false);
  if (left && !sideways) setLeft(false);
  const play = pressed || (sideways && !left);
  const leave = () => {
    setPressed(false);
    setLeft(sideways);
  };
  const [step, setStep] = useState(0);
  const learning = !useTutorialDone();
  const lesson = LESSONS[step];
  if (last.place !== place) setLast({ place, door: place ?? last.place, moved: true });

  const go = (id: string | null) => window.history.pushState(null, "", id ? `/street?house=${id}` : "/street");

  const did = (what: Did | Lesson) => {
    if (learning && what === lesson) setStep(step + 1);
  };

  const act = (spot: Spot) => {
    if (spot.go !== undefined) {
      // Going in teaches itself, even before the learner has tried to jump.
      if (spot.go && learning) setStep(LESSONS.indexOf("look"));
      if (spot.go === null && learning && lesson === "look") saveTutorial(true);
      go(spot.go);
    }
    else if (spot.say) playJapaneseAudio(spot.say);
    else if (spot.href) router.push(spot.href);
  };

  const overlay = (
    <>
      {learning && <Tutorial lesson={lesson} touch={play} />}
      {!play && <PlayPrompt start={() => { setPressed(true); void fillScreen({ lock: true }); }} />}
    </>
  );
  const buttons = (
    <>
        {!play && !house && <HousesPanel>{list}</HousesPanel>}
        {!learning && <CornerButton label="How to play" className={play ? "" : "walk-help"} onClick={() => { setStep(house ? LESSONS.indexOf("look") : 0); saveTutorial(false); }}>?</CornerButton>}
        {play && <CornerButton label="Leave the full screen" onClick={leave}>{"\u00d7"}</CornerButton>}
    </>
  );
  const shared = { houses, act, did, play, arrived: last.moved || play, overlay, children: buttons };

  const doorway = houses.find((h) => h.id === (last.door ?? start));
  const stage = house ? (
      <Stage
        key={house.id}
        ground={ROOM}
        view={ROOM_VIEW}
        tallView={96}
        depth={ROOM_DEPTH}
        inside={houseX(house.id)}
        startX={DOOR_X + 8}
        spots={roomSpots(house)}
        {...shared}
        label={`Inside ${house.place}`}
        title={<h1 className="px mt-4 w-fit bg-white px-3 py-1.5 font-sign text-[20px] leading-tight text-cocoa lg:mt-6 lg:px-5 lg:py-2.5 lg:text-[28px]"><span lang="ja">{house.sign}</span>, {house.place}</h1>}
        world={<Room house={house} />}
      />
  ) : (
    <Stage
      key="street"
      ground={STREET}
      view={VIEW}
      tallView={118}
      depth={DEPTH}
      inside={null}
      startX={doorway ? houseX(doorway.id) : GATE_X}
      spots={streetSpots(houses)}
      {...shared}
      label="Your street"
      // On a phone the map and the button need the room; the menu says where this is.
      title={<div className="max-[480px]:sr-only">{title}</div>}
      sky={sky}
      distance={distance}
      world={street}
    />
  );
  return play ? <PlayScreen opened={pressed} close={leave}>{stage}</PlayScreen> : stage;
}

/** On a phone: turn it sideways and play. */
function PlayPrompt({ start }: { start: () => void }) {
  return (
    <div data-controls className="walk-prompt px absolute bottom-6 left-1/2 w-max max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-4 bg-sheet py-2.5 pr-3 pl-4">
      <svg aria-hidden viewBox="0 0 24 24" shapeRendering="crispEdges" className="walk-turn size-11 shrink-0">
        <path fill="var(--edge)" d="M7 1h10v1h1v20h-1v1H7v-1H6V2h1z" />
        <path fill="var(--gold)" d="M8 4h8v14H8z" />
        <path fill="var(--sheet)" d="M11 20h2v1h-2z" />
      </svg>
      <p className="walk-upright text-[16px] leading-snug font-bold">Turn your phone sideways</p>
      <button type="button" onClick={start} className="px-key min-h-12 bg-start px-5 pt-1 pb-2.5 text-[18px] font-black text-on-start">Play</button>
    </div>
  );
}

function CornerButton({ label, className = "", onClick, children }: { label: string; className?: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} onClick={onClick} className={`px-key flex size-11 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black text-ink ${className}`}>{children}</button>;
}

"use client";

import "@/components/street/street.css";
import "@/components/street/walk/walk.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { WalkHouse } from "@/components/street/walk/houses";
import { Room } from "@/components/street/walk/Room";
import { HousesPanel } from "@/components/street/walk/HousesPanel";
import { saveJobs, useJobs } from "@/components/street/walk/jobs";
import { JobTag } from "@/components/street/walk/JobTag";
import { People } from "@/components/street/walk/People";
import { RoomChat } from "@/components/street/walk/RoomChat";
import { RoomTill } from "@/components/street/walk/RoomTill";
import { peopleSpots, roomSpots, streetSpots, type Answered, type Deed, type Spot } from "@/components/street/walk/spots";
import { fillScreen, PlayScreen, useSideways } from "@/components/street/walk/PlayScreen";
import { Stage, type Did } from "@/components/street/walk/Stage";
import { LESSONS, saveTutorial, Tutorial, useTutorialDone, type Lesson } from "@/components/street/walk/Tutorial";
import { playJapaneseAudio } from "@/lib/audio";
import { HOSTS } from "@/lib/street/neighbours";
import { askable, askFor, findThing, nextWant, PEOPLE } from "@/lib/street/people";
import { thingArt } from "@/lib/street/room-art";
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

  const jobs = useJobs();
  const job = jobs.now;
  const [answered, setAnswered] = useState<Answered | null>(null);
  // The house whose game is open.
  const [game, setGame] = useState<string | null>(null);
  if (game && game !== place) setGame(null);
  const busy = house !== null && game === house.id;

  const doDeed = (deed: Deed) => {
    setAnswered(null);
    switch (deed.kind) {
      case "ask": {
        // Whoever takes a job has found out how to walk.
        if (learning) saveTutorial(true);
        saveJobs({ ...jobs, now: { who: deed.who, word: deed.word, carrying: null } });
        playJapaneseAudio(askFor(findThing(deed.word)!.thing).spoken, { onError: () => {} });
        break;
      }
      case "take":
        if (job) saveJobs({ ...jobs, now: { ...job, carrying: deed.word } });
        break;
      case "putBack":
        if (job) saveJobs({ ...jobs, now: { ...job, carrying: null } });
        break;
      case "give": {
        if (!job?.carrying) break;
        const { word, carrying } = job;
        setAnswered({ who: deed.who, asked: word, given: carrying });
        if (carrying === word) {
          saveJobs({ done: { ...jobs.done, [word]: (jobs.done[word] ?? 0) + 1 }, now: null });
          playJapaneseAudio("ありがとう！", { onError: () => {} });
        } else saveJobs({ ...jobs, now: { ...job, carrying: null } });
        break;
      }
      case "game":
        setGame(place);
        break;
    }
  };

  const act = (spot: Spot) => {
    if (spot.deed) doDeed(spot.deed);
    else if (spot.go !== undefined) {
      // Going in teaches itself, even before the learner has tried to jump.
      if (spot.go && learning) setStep(LESSONS.indexOf("look"));
      if (spot.go === null && learning && lesson === "look") saveTutorial(true);
      go(spot.go);
    }
    else if (spot.say) playJapaneseAudio(spot.say);
    else if (spot.href) router.push(spot.href);
  };

  const goal = job && (job.carrying ? PEOPLE.find((p) => p.id === job.who)!.x : houseX(findThing(job.word)!.house));
  const words = askable(houses);
  const marked = job
    ? PEOPLE.filter((p) => p.id === job.who && job.carrying).map((p) => p.id)
    : PEOPLE.filter((p) => p.id !== answered?.who && nextWant(p, words, jobs.done)).map((p) => p.id);

  const overlay = busy ? (HOSTS[house.id].game === "till" ? <RoomTill house={house} close={() => setGame(null)} /> : <RoomChat house={house} close={() => setGame(null)} />) : (
    <>
      {job && <JobTag key={`${job.who} ${job.word}`} job={job} stop={() => saveJobs({ ...jobs, now: null })} />}
      {learning && !job && <Tutorial lesson={lesson} touch={play} />}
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
  const shared = { houses, goal, busy, carry: job?.carrying ? thingArt(findThing(job.carrying)!.thing.art, true) : null, act, did, play, arrived: last.moved || play, overlay, children: buttons };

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
        spots={roomSpots(house, job)}
        {...shared}
        label={`Inside ${house.place}`}
        title={<h1 className={`px mt-4 w-fit ${job ? "sr-only" : ""} bg-white px-3 py-1.5 font-sign text-[20px] leading-tight text-cocoa lg:mt-6 lg:px-5 lg:py-2.5 lg:text-[28px]`}><span lang="ja">{house.sign}</span>, {house.place}</h1>}
        world={<Room house={house} away={job?.carrying ?? null} />}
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
      spots={[...streetSpots(houses), ...peopleSpots(houses, jobs, answered)]}
      {...shared}
      label="Your street"
      // On a phone the map and the button need the room; the menu says where this is.
      title={<div className={job ? "sr-only" : "max-[480px]:sr-only"}>{title}</div>}
      sky={sky}
      distance={distance}
      world={<>{street}<People marked={marked} /></>}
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

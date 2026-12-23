"use client";

import "@/components/street/street.css";
import "@/components/street/walk/walk.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BagPanel, PurseButton } from "@/components/street/walk/Bag";
import { BossPanel } from "@/components/street/walk/BossPanel";
import { HiddenLetters } from "@/components/street/walk/HiddenLetters";
import type { WalkHouse } from "@/components/street/walk/houses";
import { HousesPanel } from "@/components/street/walk/HousesPanel";
import { saveJobs, useJobs } from "@/components/street/walk/jobs";
import { JobTag } from "@/components/street/walk/JobTag";
import { LetterPanel } from "@/components/street/walk/LetterPanel";
import { nameOf } from "@/components/street/walk/names";
import { People } from "@/components/street/walk/People";
import { PlaceRoom } from "@/components/street/walk/PlaceRoom";
import { fillScreen, PlayScreen, useSideways } from "@/components/street/walk/PlayScreen";
import { Room } from "@/components/street/walk/Room";
import { RoomTill } from "@/components/street/walk/RoomTill";
import { BuyPanel, GiftPanel } from "@/components/street/walk/ShopPanels";
import { letterSpots, peopleSpots, placeSpots, roomSpots, streetSpots, townSpots, type Answered, type Deed, type Spot } from "@/components/street/walk/spots";
import { Stage, type Did } from "@/components/street/walk/Stage";
import { TamaHousePanel } from "@/components/street/walk/TamaHousePanel";
import { TamaHouseRoom } from "@/components/street/walk/TamaHouseRoom";
import { tamaSpots } from "@/components/street/walk/tama-spots";
import { TalkPanel } from "@/components/street/walk/TalkPanel";
import { TrainPanel } from "@/components/street/walk/TrainPanel";
import { makeTownStore, useTown } from "@/components/street/walk/town-store";
import { LESSONS, saveTutorial, Tutorial, useTutorialDone, type Lesson } from "@/components/street/walk/Tutorial";
import { playJapaneseAudio } from "@/lib/audio";
import { yen } from "@/lib/practice/till";
import type { GoodId } from "@/lib/street/goods";
import { addressOf, areaOf, stopOf } from "@/lib/street/line";
import { findLetter, hiddenIn, type HiddenLetter } from "@/lib/street/hidden";
import { HOSTS, readingTalk } from "@/lib/street/neighbours";
import { askable, askFor, findThing, nextWant, PEOPLE, personOf } from "@/lib/street/people";
import type { LookId } from "@/lib/street/people-art";
import { thingArt } from "@/lib/street/room-art";
import { DOOR_X, ROOM, ROOM_DEPTH, ROOM_VIEW } from "@/lib/street/rooms";
import { argueBoss, buy, dayOf, didToday, finishErrand, finishJob, finishTalk, greetBoss, isAngry, isFriend, LETTER_PAY, levelOf, payLetters, type Gain, type TownSave } from "@/lib/street/save";
import type { AreaId, StreetId } from "@/lib/street/shops";
import { DEPTH, GATE_X, houseX, MAPS, TAMA_X, VIEW } from "@/lib/street/street-map";
import { isTown, placeOf, TOWNS } from "@/lib/street/town";
import { buyFurniture, freePlace, putFurniture, tamaRoom, teacherOf, type FurnitureId } from "@/lib/street/tama-house";
import { furnitureArt } from "@/lib/street/tama-house-art";
import { wornArt } from "@/lib/street/town-art";
import { thanksFor, TOWNSFOLK, type TownspersonId } from "@/lib/street/townsfolk";

/** What is open over the picture. */
type Panel = { kind: "game" } | { kind: "talk"; who: TownspersonId } | { kind: "buy"; good: GoodId } | { kind: "gift"; who: LookId } | { kind: "bag" } | { kind: "train" } | { kind: "furniture" } | { kind: "letter"; letter: HiddenLetter };

/** The streets Tama walks along, the town between them and every room in them. Where she is lives in the address, so Back works. */
export function Walk({ houses, start, title, sky, distances, worlds, lists, owner, account }: {
  /** The houses of every street. */
  houses: WalkHouse[];
  /** The house Tama starts next to on the first street. */
  start: string | null;
  title: ReactNode;
  sky: ReactNode;
  /** What goes by behind each place. */
  distances: Record<AreaId, ReactNode>;
  worlds: Record<AreaId, ReactNode>;
  /** Every house of a street and its next lesson, for the panel. */
  lists: Record<StreetId, ReactNode>;
  owner: string | null;
  /** The town save as the account has it. */
  account: TownSave | null;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const house = houses.find((h) => h.id === params.get("house")) ?? null;
  const shop = house ? null : placeOf(params.get("place"));
  const atHome = !house && !shop && params.get("home") === "tama";
  const area: AreaId = house?.street ?? (shop ? shop.area : atHome ? "street" : areaOf(params.get("at")));
  const town = isTown(area) ? TOWNS[area] : null;
  const street = isTown(area) ? null : area;
  // One name for wherever Tama is.
  const here = house?.id ?? shop?.id ?? (atHome ? "tama" : area);
  // Coming out again, Tama stands at the door she went in by; coming by train, at the station.
  const [last, setLast] = useState<{ here: string; area: AreaId; doors: Partial<Record<AreaId, string>>; moved: boolean }>({ here, area, doors: { [area]: house?.id ?? shop?.id ?? (atHome ? "tama" : undefined) }, moved: false });
  // What just came in is said once, not again in the next place.
  const [news, setNews] = useState<{ text: string; id: number } | null>(null);
  if (last.here !== here) {
    setNews(null);
    const door = house?.id ?? shop?.id ?? (atHome ? "tama" : last.area !== area ? "station" : last.doors[area]);
    setLast({ here, area, moved: true, doors: { ...last.doors, [area]: door } });
  }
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

  const go = (address: string) => window.history.pushState(null, "", address);

  const did = (what: Did | Lesson) => {
    if (learning && what === lesson) setStep(step + 1);
  };

  const [store] = useState(() => (typeof window === "undefined" ? null : makeTownStore(owner, account)));
  const save = useTown(store, account);
  const tell = (text: string) => setNews((before) => ({ text, id: (before?.id ?? 0) + 1 }));
  /** Applies what happened and says what came of it. */
  const settle = <G extends Gain>(change: (now: TownSave) => [TownSave, G]): G => {
    let gain!: G;
    store!.update((now) => {
      const [next, got] = change(now);
      gain = got;
      return next;
    });
    if (gain.yen) tell(`${gain.yen > 0 ? "+" : "\u2212"}${yen(Math.abs(gain.yen))}`);
    return gain;
  };
  const written = houses.reduce((sum, { letters }) => sum + letters.filter((l) => l.written).length, 0);
  useEffect(() => {
    if (!store) return;
    store.sync();
    const newly = written - store.read().letters;
    if (newly <= 0) return;
    store.update((now) => payLetters(now, written));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the purse lives outside React and has just changed
    setNews({ text: `+${yen(newly * LETTER_PAY)} for writing ${newly} new ${newly === 1 ? "letter" : "letters"}`, id: 1 });
  }, [store, written]);

  const jobs = useJobs();
  const job = jobs.now;
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [open, setOpen] = useState<{ here: string; panel: Panel } | null>(null);
  if (open && open.here !== here) setOpen(null);
  const panel = open?.here === here ? open.panel : null;
  const show = (next: Panel) => setOpen({ here, panel: next });
  const close = () => setOpen(null);

  // What Tama is moving about in her own house. Outside it is back in the box.
  const [moving, setMoving] = useState<FurnitureId | null>(null);
  if (moving && !atHome) setMoving(null);
  const room = useMemo(() => tamaRoom(save.home), [save.home]);
  const pickUp = (id: FurnitureId) => {
    store!.update((now) => putFurniture(now, id, null));
    setMoving(id);
    close();
  };

  const doDeed = (deed: Deed, x: number) => {
    setAnswered(null);
    switch (deed.kind) {
      case "place":
        store!.update((now) => putFurniture(now, deed.id, freePlace(now.home, deed.id, x)));
        setMoving(null);
        break;
      case "store":
        setMoving(null);
        break;
      case "ask": {
        // Whoever takes a job has found out how to walk.
        if (learning) saveTutorial(true);
        saveJobs({ ...jobs, now: { who: deed.who, word: deed.word, carrying: null } });
        playJapaneseAudio(askFor(findThing(deed.word)!.thing, isFriend(save, deed.who)).spoken, { speaker: deed.who, onError: () => {} });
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
        const right = carrying === word;
        setAnswered({ who: deed.who, asked: word, given: carrying, gain: right ? settle((now) => finishJob(now, deed.who)) : null });
        if (right) {
          saveJobs({ done: { ...jobs.done, [word]: (jobs.done[word] ?? 0) + 1 }, now: null });
          playJapaneseAudio(thanksFor(true).japanese, { speaker: deed.who, onError: () => {} });
        } else saveJobs({ ...jobs, now: { ...job, carrying: null } });
        break;
      }
      case "game":
      case "talk":
      case "buy":
      case "train":
      case "furniture":
      case "letter":
        show(deed);
        break;
    }
  };

  const act = (spot: Spot, x: number) => {
    if (spot.deed) doDeed(spot.deed, x);
    else if (spot.go !== undefined) {
      // Going in teaches itself, even before the learner has tried to jump.
      if (spot.id === "door") {
        if (learning && lesson === "look") saveTutorial(true);
      } else if (learning) setStep(LESSONS.indexOf("look"));
      go(spot.go);
    }
    else if (spot.say) playJapaneseAudio(spot.say, { speaker: spot.speaker });
    else if (spot.href) router.push(spot.href);
  };

  // Everyone asks for something from their own street. From anywhere else the job leads back to the train.
  const jobHere = job && personOf(job.who).street === area ? job : null;
  const stationX = street ? MAPS[street].stationX : town!.stationX;
  const goal = !job ? null : !jobHere ? stationX : job.carrying ? personOf(job.who).x : houseX(findThing(job.word)!.house);
  const neighbours = houses.filter((h) => h.street === area);
  const words = askable(neighbours);
  const known = houses.flatMap(({ letters }) => letters.filter((l) => l.written).map((l) => l.character));
  const hidden = hiddenIn(area, save, dayOf());
  const marked: LookId[] = town
    ? town.outside.filter(({ id }) => !didToday(save, `talk ${id}`, dayOf())).map(({ id }) => id)
    : job
      ? PEOPLE.filter((p) => p.id === job.who && job.carrying).map((p) => p.id)
      : PEOPLE.filter((p) => p.street === area && p.id !== answered?.who && nextWant(p, words, jobs.done)).map((p) => p.id);

  function openPanel(): ReactNode {
    switch (panel?.kind) {
      case "train":
        return (
          <TrainPanel
            here={area}
            houses={houses}
            close={close}
            ride={(to) => {
              if (learning) setStep(LESSONS.indexOf("enter"));
              go(addressOf(to));
            }}
          />
        );
      case "bag":
        return <BagPanel save={save} wear={(id) => store!.update((now) => ({ ...now, wearing: id }))} close={close} />;
      case "furniture":
        return (
          <TamaHousePanel
            save={save}
            written={new Set(houses.filter((h) => h.street === "street").flatMap(({ letters }) => letters.filter((l) => l.written).map((l) => l.character)))}
            buy={(id) => settle((now) => {
              const next = buyFurniture(now, id);
              return [next, { yen: next.money - now.money, points: 0 }];
            })}
            carry={pickUp}
            learn={(letter) => router.push(houses.find((h) => h.id === teacherOf(letter))!.lessonHref)}
            close={close}
          />
        );
      case "letter": {
        const { place, character } = panel.letter;
        return (
          <LetterPanel
            character={character}
            known={known.includes(character)}
            save={save}
            found={() => settle((now) => findLetter(now, place, character, dayOf()))}
            close={close}
          />
        );
      }
      case "gift":
        return <GiftPanel who={panel.who} name={nameOf(panel.who)} save={save} settle={settle} close={close} />;
      case "buy": {
        const seller = shop!.host;
        return <BuyPanel good={panel.good} seller={seller} name={nameOf(seller)} save={save} buy={() => settle((now) => buy(now, panel.good, seller))} close={close} />;
      }
      case "talk": {
        const { who } = panel;
        if (who === "kuroda") {
          return (
            <BossPanel
              level={levelOf(save, who)}
              angry={isAngry(save, who)}
              greeted={(right) => settle((now) => greetBoss(now, who, right, dayOf()))}
              argued={(won) => settle((now) => argueBoss(now, who, won, dayOf()))}
              close={close}
            />
          );
        }
        const { name, polite, casual } = TOWNSFOLK[who];
        return (
          <TalkPanel
            key={who}
            who={who}
            name={name}
            talk={isFriend(save, who) ? casual : polite}
            activity="street-chat"
            askCountry={who === "stationWorker" && !save.from ? (id) => store!.update((now) => ({ ...now, from: id })) : undefined}
            finish={(right) => settle((now) => finishTalk(now, who, right, dayOf()))}
            close={close}
          />
        );
      }
      case "game": {
        const host = HOSTS[house!.id];
        const who = `host-${house!.id}` as const;
        if (host.game === "till") return <RoomTill house={house!} finish={(right) => settle((now) => finishErrand(now, who, right, dayOf()))} close={close} />;
        const friend = isFriend(save, who);
        const talk = host.game === "read" ? readingTalk(house!.id, friend) : friend ? host.casual : host.polite;
        return <TalkPanel who={who} name={host.name} talk={talk} activity="street-chat" href={host.game === "read" ? "/practice/kanji-quiz" : "/practice/quick-reply"} finish={(right) => settle((now) => finishTalk(now, who, right, dayOf()))} close={close} />;
      }
      default:
        return null;
    }
  }

  const overlay = panel ? openPanel() : (
    <>
      {jobHere && job && <JobTag key={`${job.who} ${job.word}`} job={job} friend={isFriend(save, job.who)} stop={() => saveJobs({ ...jobs, now: null })} />}
      {learning && !job && <Tutorial lesson={lesson} touch={play} />}
      {!play && <PlayPrompt start={() => { setPressed(true); void fillScreen({ lock: true }); }} />}
    </>
  );
  const buttons = (
    <>
        {!play && here === street && <HousesPanel key={street}>{lists[street]}</HousesPanel>}
        {!learning && <CornerButton label="How to play" className={play ? "" : "walk-help"} onClick={() => { setStep(house || shop || atHome ? LESSONS.indexOf("look") : 0); saveTutorial(false); }}>?</CornerButton>}
        {play && <CornerButton label="Leave the full screen" onClick={leave}>{"\u00d7"}</CornerButton>}
    </>
  );
  const shared = {
    area, houses, goal, busy: panel !== null, act, did, play, overlay, children: buttons,
    carry: moving ? furnitureArt(moving) : job?.carrying ? thingArt(findThing(job.carrying)!.thing.art, true) : null,
    worn: save.wearing && wornArt(save.wearing),
    more: (spot: Spot) => {
      if (spot.move) pickUp(spot.move);
      else if (spot.more) show({ kind: "gift", who: spot.more });
    },
    purse: <PurseButton money={save.money} news={news} open={() => show({ kind: "bag" })} />,
    arrived: last.moved || play,
  } as const;
  const indoors = { ground: ROOM, view: ROOM_VIEW, tallView: 96, depth: ROOM_DEPTH, startX: DOOR_X + 8 };
  const outdoors = { view: VIEW, tallView: 118, depth: DEPTH, inside: null, sky, distance: distances[area] };

  const door = last.doors[area] ?? (area === "street" ? start : "station");
  const doorX = door === "station" ? stationX : door === "tama" ? TAMA_X : neighbours.some((h) => h.id === door) ? houseX(door as WalkHouse["id"]) : GATE_X;
  const stage = house ? (
    <Stage
      key={house.id}
      {...indoors}
      inside={houseX(house.id)}
      spots={roomSpots(house, jobHere, save)}
      {...shared}
      label={`Inside ${house.place}`}
      title={<RoomSign sign={house.sign} place={house.place} hidden={jobHere !== null} />}
      world={<Room house={house} away={job?.carrying ?? null} />}
    />
  ) : shop ? (
    <Stage
      key={shop.id}
      {...indoors}
      inside={shop.x}
      spots={placeSpots(shop, save)}
      {...shared}
      label={`Inside the ${shop.meaning}`}
      title={<RoomSign sign={shop.sign} place={`the ${shop.meaning}`} />}
      world={<PlaceRoom place={shop} />}
    />
  ) : atHome ? (
    <Stage
      key="tama"
      {...indoors}
      ground={room}
      inside={TAMA_X}
      spots={tamaSpots(save.home, moving, moving !== null && freePlace(save.home, moving, 0) === null)}
      {...shared}
      label="Inside Tama's house"
      title={<RoomSign sign="たまの いえ" place="Tama's house" hidden={job !== null} />}
      world={<TamaHouseRoom home={save.home} />}
    />
  ) : street ? (
    <Stage
      key={street}
      {...outdoors}
      ground={MAPS[street].ground}
      pastStart={street === "street" ? 46 : undefined}
      startX={doorX}
      spots={[...letterSpots(hidden, known, save), ...streetSpots(street, neighbours), ...peopleSpots(street, neighbours, jobs, answered, save)]}
      {...shared}
      label={street === "street" ? "Your street" : `The ${stopOf(street).name.toLowerCase()}`}
      // On a phone the map and the button need the room; the menu says where this is.
      title={<div className={jobHere ? "sr-only" : "max-[480px]:sr-only"}>{street === "street" ? title : <RoomSign sign={stopOf(street).sign} place={`the ${stopOf(street).name.toLowerCase()}`} />}</div>}
      world={<><HiddenLetters letters={hidden} known={known} width={MAPS[street].ground.width} />{worlds[street]}<People people={PEOPLE.filter((p) => p.street === street)} ground={MAPS[street].ground} marked={marked} /></>}
    />
  ) : (
    <Stage
      key={area}
      {...outdoors}
      ground={town!.ground}
      startX={placeOf(last.doors[area] ?? null)?.x ?? stationX}
      spots={[...letterSpots(hidden, known, save), ...townSpots(town!.id, save)]}
      {...shared}
      label={stopOf(area).name}
      title={<div className="max-[480px]:sr-only"><RoomSign sign={stopOf(area).sign} place={stopOf(area).name.toLowerCase()} /></div>}
      world={<><HiddenLetters letters={hidden} known={known} width={town!.ground.width} />{worlds[area]}<People people={town!.outside} ground={town!.ground} marked={marked} /></>}
    />
  );
  return play ? <PlayScreen opened={pressed} close={leave}>{stage}</PlayScreen> : stage;
}

const RoomSign = ({ sign, place, hidden = false }: { sign: string; place: string; /** The job tag has this corner. */ hidden?: boolean }) => (
  <h1 className={`px mt-4 w-fit ${hidden ? "sr-only" : ""} bg-white px-3 py-1.5 font-sign text-[20px] leading-tight text-cocoa lg:mt-6 lg:px-5 lg:py-2.5 lg:text-[28px]`}><span lang="ja">{sign}</span>, {place}</h1>
);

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

"use client";

import { MusicSwitch } from "@/components/street/ThemeMusic";
import "@/components/street/street.css";
import "@/components/street/walk/walk.css";
import { useSearchParams } from "next/navigation";
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { BagPanel, PurseButton } from "@/components/street/walk/Bag";
import { CatPanel } from "@/components/street/walk/CatPanel";
import { Cats } from "@/components/street/walk/Cats";
import { BossPanel } from "@/components/street/walk/BossPanel";
import { HiddenLetters } from "@/components/street/walk/HiddenLetters";
import type { WalkHouse } from "@/components/street/walk/houses";
import { HousesPanel } from "@/components/street/walk/HousesPanel";
import { saveJobs, useJobs } from "@/components/street/walk/jobs";
import { JobTag } from "@/components/street/walk/JobTag";
import { FishingPanel } from "@/components/street/walk/FishingPanel";
import { LetterPanel } from "@/components/street/walk/LetterPanel";
import { nameOf } from "@/components/street/walk/names";
import { SkyChip, useSky } from "@/components/street/walk/Sky";
import { People } from "@/components/street/walk/People";
import { PlaceRoom } from "@/components/street/walk/PlaceRoom";
import { fillScreen, PlayScreen, useSideways } from "@/components/street/walk/PlayScreen";
import { Room } from "@/components/street/walk/Room";
import { RoomTill } from "@/components/street/walk/RoomTill";
import { EventDecor } from "@/components/street/walk/EventDecor";
import { CalendarPanel, EventPanel } from "@/components/street/walk/EventPanel";
import { BuyPanel, GiftPanel } from "@/components/street/walk/ShopPanels";
import { catSpots, eventSpots, letterSpots, peopleSpots, placeSpots, roomSpots, streetSpots, townSpots, type Answered, type Deed, type Spot } from "@/components/street/walk/spots";
import { Stage, type Did } from "@/components/street/walk/Stage";
import { TamaHousePanel } from "@/components/street/walk/TamaHousePanel";
import { TamaHouseRoom } from "@/components/street/walk/TamaHouseRoom";
import { TAMA_HOME, tamaSpots } from "@/components/street/walk/tama-spots";
import type { TalkMenuProps } from "@/components/street/walk/TalkMenu";
import { TalkPanel } from "@/components/street/walk/TalkPanel";
import { TrainPanel } from "@/components/street/walk/TrainPanel";
import { makeTownStore, useTown } from "@/components/street/walk/town-store";
import { LESSONS, saveTutorial, Tutorial, useTutorialDone, type Lesson } from "@/components/street/walk/Tutorial";
import { useToday } from "@/components/street/walk/today";
import { Pixels } from "@/components/street/Pixels";
import { useOpenPage } from "@/components/ui/AheadLink";
import { playJapaneseAudio, playSound } from "@/lib/audio";
import { yen } from "@/lib/practice/till";
import { readSpot } from "@/lib/street/back";
import type { GoodId } from "@/lib/street/goods";
import { meowOf, type CatId } from "@/lib/street/cats";
import { addressOf, areaOf, stopOf } from "@/lib/street/line";
import { eventArt } from "@/lib/street/event-art";
import { eventOf, eventOn, yearFrom, type YearEvent } from "@/lib/street/events";
import { eventStandX } from "@/lib/street/event-places";
import { findLetter, hiddenIn, type HiddenLetter } from "@/lib/street/hidden";
import { hostIdOf, hostOf, readingTalk, type Exchange } from "@/lib/street/neighbours";
import { askable, askFor, findThing, nextWant, PEOPLE, personOf } from "@/lib/street/people";
import type { LookId } from "@/lib/street/people-art";
import { thingArt } from "@/lib/street/room-art";
import { OUTDOORS } from "@/lib/street/outdoors";
import { DOOR_X, ROOM, ROOM_DEPTH, ROOM_VIEW } from "@/lib/street/rooms";
import { argueBoss, buy, dayOf, didToday, dropQuest, finishChapter, finishErrand, finishFishing, finishJob, finishTalk, followQuest, greetBoss, isFriend, LETTER_PAY, meetCat, payLetters, walkAs, type Gain, type Talked, type TownSave } from "@/lib/street/save";
import type { AreaId, StreetId } from "@/lib/street/shops";
import { DEPTH, GATE_X, houseX, MAPS, TAMA_X, VIEW } from "@/lib/street/street-map";
import { isTown, placeOf, TOWNS } from "@/lib/street/town";
import { buyFurniture, freePlace, putFurniture, tamaRoom, teacherOf, type FurnitureId } from "@/lib/street/tama-house";
import { furnitureArt } from "@/lib/street/tama-house-art";
import { niceDay, TIME_WORDS, WEATHER_WORDS } from "@/lib/street/sky";
import { skyTalk } from "@/lib/street/talks/weather";
import { wornArt } from "@/lib/street/town-art";
import { thanksFor, TOWNSFOLK, type TownspersonId } from "@/lib/street/townsfolk";

/** What is open over the picture. */
type Panel = { kind: "game" } | { kind: "talk"; who: LookId } | { kind: "buy"; good: GoodId } | { kind: "gift"; who: LookId } | { kind: "bag" } | { kind: "train" } | { kind: "fish" } | { kind: "furniture" } | { kind: "event" } | { kind: "calendar" } | { kind: "letter"; letter: HiddenLetter } | /** Kept with the panel: finishing the last chapter ends the quest while its scene is still open. */ { kind: "quest"; quest: string; at: number } | { kind: "book" } | { kind: "cat"; id: CatId };


/** Every talk there is takes some room, so it comes after the street has opened. */
const loadTalks = () => import("@/components/street/walk/TalkMenu");
const TalkMenu = lazy(() => loadTalks().then(({ TalkMenu }) => ({ default: TalkMenu })).catch(() => ({ default: FirstTalk })));
/** The story quests are a lot of text too. */
const loadStories = () => import("@/components/street/walk/Quests");
/** Without a connection there is still the talk everyone starts with. */
function FirstTalk({ first, finish, ...shared }: TalkMenuProps) {
  if (!first) return null;
  return <TalkPanel {...shared} talk={first.lines} href={first.href} finish={(right, all) => finish({ right, all, topic: "first" })} />;
}

/** The streets Tama walks along, the town between them and every room in them. Where she is lives in the address, so Back works. */
export function Walk({ houses, start, title, sky, distances, worlds, lists, owner, account, way }: {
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
  /** A button under the purse, wherever Tama is. */
  way?: ReactNode;
}) {
  const openPage = useOpenPage();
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
  // Where this is, as an address.
  const address = house ? `/street?house=${house.id}` : shop ? `/street?place=${shop.id}` : atHome ? TAMA_HOME : addressOf(area);
  // Coming back to a street that filled the screen fills it again.
  // Read while drawing: the stage keeps its own place before any effect up here runs.
  const [before] = useState(() => (typeof window === "undefined" ? null : readSpot()));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows how the page was left
    if (before?.play && before.address === address) setPressed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the page opens
  }, []);
  // What is on today, by the learner's own calendar. ?event= in the address shows one ahead of time, without rewards.
  const today = useToday();
  const [asked] = useState(() => eventOf(params.get("event")));
  const event = asked ?? (today ? eventOn(today) : null);
  const preview = asked !== null && asked !== (today ? eventOn(today) : null);
  const [step, setStep] = useState(0);
  const learning = !useTutorialDone();
  const lesson = LESSONS[step];

  const go = (address: string) => window.history.pushState(null, "", address);

  const did = (what: Did | Lesson) => {
    if (learning && what === lesson) setStep(step + 1);
  };

  const [store] = useState(() => (typeof window === "undefined" ? null : makeTownStore(owner, account)));
  const save = useTown(store, account);
  const now = useSky();
  const outside = !house && !shop && !atHome;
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
  const written = houses.reduce((sum, { letters }) => sum + letters.filter((l) => l.written && !l.skipped).length, 0);
  useEffect(() => {
    if (!store) return;
    store.sync();
    const newly = written - store.read().letters;
    if (newly <= 0) return;
    store.update((now) => payLetters(now, written));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the purse lives outside React and has just changed
    setNews({ text: `+${yen(newly * LETTER_PAY)} for writing ${newly} new ${newly === 1 ? "letter" : "letters"}`, id: 1 });
  }, [store, written]);

  useEffect(() => void loadTalks().catch(() => {}), []);
  const [stories, setStories] = useState<Awaited<ReturnType<typeof loadStories>> | null>(null);
  useEffect(() => void loadStories().then(setStories).catch(() => {}), []);
  /** The chapter the learner asked for help with. */
  const [hinted, setHinted] = useState<string | null>(null);

  const jobs = useJobs();
  const job = jobs.now;
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [open, setOpen] = useState<{ here: string; panel: Panel } | null>(null);
  if (open && open.here !== here) setOpen(null);
  const panel = open?.here === here ? open.panel : null;
  const show = (next: Panel) => setOpen({ here, panel: next });
  const close = () => setOpen(null);

  const quest = stories?.questOf(save.story.now) ?? null;
  const at = quest ? (save.story.at[quest.id] ?? 0) : 0;
  const chapter = quest?.chapters[at] ?? null;
  const chapterKey = `${quest?.id} ${at}`;
  /** Whoever the story goes on with has something more to say. */
  const withStory = (spots: Spot[]): Spot[] => !chapter ? spots : spots.map((spot) => (spot.deed?.kind === "talk" && spot.deed.who === chapter.who
    ? { ...spot, detail: "Has something for your story.", action: "Story", deed: { kind: "quest" }, talk: chapter.who }
    : spot));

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
      case "fish":
        playJapaneseAudio("ふね", { onError: () => {} });
        show(deed);
        break;
      case "game":
      case "event":
      case "talk":
      case "buy":
      case "train":
      case "furniture":
      case "letter":
        show(deed);
        break;
      case "cat":
        playSound(meowOf(deed.id));
        store!.update((now) => meetCat(now, deed.id));
        show(deed);
        break;
      case "quest":
        if (quest) show({ kind: "quest", quest: quest.id, at });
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
    else if (spot.href) openPage(spot.href);
  };

  // Everyone asks for something from their own street. From anywhere else the job leads back to the train.
  const jobHere = job && personOf(job.who).street === area ? job : null;
  const stationX = street ? MAPS[street].stationX : town!.stationX;
  // Only a hint shows the way through a story.
  const quarry = chapter && hinted === chapterKey ? stories!.whereIs(chapter.who) : null;
  const goal = !job ? (!quarry ? null : quarry.area === area ? quarry.x : stationX) : !jobHere ? stationX : job.carrying ? personOf(job.who).x : houseX(findThing(job.word)!.house);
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
      case "book":
        return stories && (
          <stories.QuestBook
            save={save}
            follow={(id, chapters) => {
              store!.update((now) => followQuest(now, id, chapters));
              setHinted(null);
              close();
            }}
            drop={() => store!.update(dropQuest)}
            close={close}
          />
        );
      case "quest": {
        const scene = stories?.questOf(panel.quest);
        return stories && scene && (
          <stories.QuestScene
            key={`${scene.id} ${panel.at}`}
            quest={scene}
            at={panel.at}
            name={nameOf(scene.chapters[panel.at].who)}
            finish={(chapterAt, who, clean) => settle((now) => finishChapter(now, scene.id, chapterAt, scene.chapters.length, who, clean))}
            close={close}
          />
        );
      }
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
      case "fish":
        return (
          <FishingPanel
            known={new Set(known)}
            finish={(game, right) => settle((now) => finishFishing(now, game, right, dayOf()))}
            close={close}
          />
        );
      case "bag":
        return <BagPanel save={save} wear={(id) => store!.update((now) => ({ ...now, wearing: id }))} walk={(id) => store!.update((now) => walkAs(now, id))} close={close} />;
      case "cat":
        return <CatPanel id={panel.id} as={save.as} walk={(id) => { store!.update((now) => walkAs(now, id)); close(); }} close={close} />;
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
            learn={(letter) => openPage(houses.find((h) => h.id === teacherOf(letter))!.lessonHref)}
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
      case "event":
        return event && <EventPanel event={event} day={dayOf()} save={save} settle={settle} preview={preview} close={close} />;
      case "calendar":
        return <CalendarPanel day={dayOf()} save={save} go={() => { close(); go(addressOf("town")); }} close={close} />;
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
              save={save}
              Menu={TalkMenu}
              greeted={(talk) => settle((now) => greetBoss(now, who, talk, dayOf()))}
              argued={(won) => settle((now) => argueBoss(now, who, won, dayOf()))}
              close={close}
            />
          );
        }
        const townsperson = who in TOWNSFOLK ? TOWNSFOLK[who as TownspersonId] : null;
        // Children talk casually with everyone, and the formal ones never do.
        const casual = townsperson?.child || (!townsperson?.formal && isFriend(save, who));
        return (
          <TalkMenu
            key={who}
            who={who}
            name={nameOf(who)}
            manner={townsperson ?? undefined}
            first={townsperson ? firstTalk(townsperson, isFriend(save, who)) : undefined}
            save={save}
            weather={now && outside && OUTDOORS.has(who) ? skyTalk(now, casual) : undefined}
            stale={now !== null && !niceDay(now)}
            activity="street-chat"
            askCountry={who === "stationWorker" && !save.from ? (id) => store!.update((now) => ({ ...now, from: id })) : undefined}
            finish={(talk) => settle((now) => finishTalk(now, who, talk, dayOf()))}
            close={close}
          />
        );
      }
      case "game": {
        const host = hostOf(house!.id);
        const who = `host-${hostIdOf(house!.id)}` as const;
        if (host.game === "till") return <RoomTill house={house!} finish={(right) => settle((now) => finishErrand(now, who, right, dayOf()))} close={close} />;
        const friend = isFriend(save, who);
        const finish = (talk: Talked) => settle((now) => finishTalk(now, who, talk, dayOf()));
        const shared = { who, name: host.name, activity: "street-chat", close };
        if (host.game === "read") return <TalkPanel {...shared} talk={readingTalk(house!.id, friend)} href="/practice/kanji-quiz" finish={(right) => finish({ right, all: false, topic: "kanji" })} />;
        return <TalkMenu {...shared} first={{ ...firstTalk(host, friend), href: "/practice/quick-reply" }} save={save} finish={finish} />;
      }
      default:
        return null;
    }
  }

  const overlay = panel ? <Suspense fallback={null}>{openPanel()}</Suspense> : (
    <>
      {!job && !learning && stories && quest && chapter && <stories.QuestTag key={chapterKey} quest={quest} at={at} hinted={hinted === chapterKey} hint={() => setHinted(chapterKey)} />}
      {jobHere && job && <JobTag key={`${job.who} ${job.word}`} job={job} friend={isFriend(save, job.who)} stop={() => saveJobs({ ...jobs, now: null })} />}
      {learning && !job && <Tutorial lesson={lesson} touch={play} />}
      {!play && <PlayPrompt start={() => { setPressed(true); void fillScreen({ lock: true }); }} />}
    </>
  );
  // The corner buttons arrive one by one and push each other along, so a tap could land on the wrong
  // one. They are shown together, or after a moment if something never comes (no connection).
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), 3000);
    return () => clearTimeout(timer);
  }, []);
  const settled = waited || (now !== null && (learning || (stories !== null && today !== null)));
  const buttons = (
    <>
        {!play && here === street && <HousesPanel key={street}>{lists[street]}</HousesPanel>}
        {!learning && stories && <button type="button" onClick={() => show({ kind: "book" })} className="px-key flex h-11 items-center justify-center bg-sheet px-2.5 pb-1 text-[16px] font-black text-ink">Quests</button>}
        {!learning && today && <CornerButton label="Events of the year" onClick={() => show({ kind: "calendar" })}><Pixels picture={eventArt((event ?? yearFrom(today)[0].event).id)} className="h-7 w-auto" /></CornerButton>}
        {!learning && <CornerButton label="How to play" className={play ? "" : "walk-help"} onClick={() => { setStep(house || shop || atHome ? LESSONS.indexOf("look") : 0); saveTutorial(false); }}>?</CornerButton>}
        {play && <CornerButton label="Leave the full screen" onClick={leave}>{"\u00d7"}</CornerButton>}
    </>
  );
  const shared = {
    area, cat: save.as, now, houses, goal, busy: panel !== null, settled, act, did, play, overlay, children: buttons,
    way,
    carry: moving ? furnitureArt(moving) : job?.carrying ? thingArt(findThing(job.carrying)!.thing.art, true) : null,
    worn: save.wearing && wornArt(save.wearing),
    more: (spot: Spot) => {
      if (spot.move) pickUp(spot.move);
      else if (spot.more) show({ kind: "gift", who: spot.more });
    },
    talk: (spot: Spot) => spot.talk && show({ kind: "talk", who: spot.talk }),
    purse: (
      <div className="flex items-start justify-end gap-2">
        {now && <SkyChip sky={now} say={() => {
          const [time, weather] = [TIME_WORDS[now.time], WEATHER_WORDS[now.weather]];
          playJapaneseAudio(`${time.kana}。${weather.kana}。`, { onError: () => {} });
          tell(`${time.romaji}, ${time.english} \u00b7 ${weather.romaji}, ${weather.english}`);
        }} />}
        <PurseButton money={save.money} news={news} open={() => show({ kind: "bag" })} />
      </div>
    ),
    arrived: last.moved || play,
    address, resume: !last.moved,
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
      spots={withStory(placeSpots(shop, save))}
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
      spots={[...catSpots(area, save), ...letterSpots(hidden, known, save), ...streetSpots(street, neighbours), ...peopleSpots(street, neighbours, jobs, answered, save), ...eventSpots(event, area, save)]}
      {...shared}
      label={street === "street" ? "Your street" : `The ${stopOf(street).name.toLowerCase()}`}
      // On a phone the map and the button need the room; the menu says where this is.
      title={<div className={jobHere ? "sr-only" : "max-[480px]:sr-only"}>{street === "street" ? title : <RoomSign sign={stopOf(street).sign} place={`the ${stopOf(street).name.toLowerCase()}`} />}</div>}
      world={<><HiddenLetters letters={hidden} known={known} width={MAPS[street].ground.width} />{worlds[street]}{event && <EventDecor event={event} area={area} />}<People people={[...PEOPLE.filter((p) => p.street === street), ...hostAt(event, area)]} ground={MAPS[street].ground} marked={marked} /><Cats area={area} as={save.as} ground={MAPS[street].ground} /></>}
    />
  ) : (
    <Stage
      key={area}
      {...outdoors}
      ground={town!.ground}
      startX={placeOf(last.doors[area] ?? null)?.x ?? stationX}
      spots={withStory([...catSpots(area, save), ...letterSpots(hidden, known, save), ...townSpots(town!.id, save), ...eventSpots(event, area, save)])}
      {...shared}
      label={stopOf(area).name}
      title={<div className="max-[480px]:sr-only"><RoomSign sign={stopOf(area).sign} place={stopOf(area).name.toLowerCase()} /></div>}
      world={<><HiddenLetters letters={hidden} known={known} width={town!.ground.width} />{worlds[area]}{event && <EventDecor event={event} area={area} />}<People people={[...town!.outside, ...hostAt(event, area)]} ground={town!.ground} marked={marked} /><Cats area={area} as={save.as} ground={town!.ground} /></>}
    />
  );
  return play ? <PlayScreen opened={pressed} close={leave}>{stage}</PlayScreen> : stage;
}

/** The event's host, where they wait on this street. */
function hostAt(event: YearEvent | null, area: AreaId) {
  const x = event && eventStandX(area);
  return event && x ? [{ id: event.host, x }] : [];
}

const firstTalk = ({ polite, casual }: { polite: Exchange[]; casual: Exchange[] }, friend: boolean) =>
  friend ? { title: "Catch up", lines: casual } : { title: "Get to know each other", lines: polite };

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
      <MusicSwitch />
      <button type="button" onClick={start} className="px-key min-h-12 bg-start px-5 pt-1 pb-2.5 text-[18px] font-black text-on-start">Play</button>
    </div>
  );
}

function CornerButton({ label, className = "", onClick, children }: { label: string; className?: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} onClick={onClick} className={`px-key flex size-11 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black text-ink ${className}`}>{children}</button>;
}

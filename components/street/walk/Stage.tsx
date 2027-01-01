"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { Joystick } from "@/components/street/walk/Joystick";
import type { WalkHouse } from "@/components/street/walk/houses";
import { Unseen, useUnseen } from "@/components/street/walk/listening";
import { MAP_WIDTH, MiniMap, mapLeft } from "@/components/street/walk/MiniMap";
import { Hearts } from "@/components/street/walk/Reward";
import type { Spot } from "@/components/street/walk/spots";
import { SkyLayer } from "@/components/street/walk/Sky";
import { Tail } from "@/components/street/walk/Tail";
import { PixelLayers } from "@/components/street/PixelLayers";
import { MusicSwitch } from "@/components/street/ThemeMusic";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { catStep, mapFace } from "@/lib/street/cat-art";
import type { CatId } from "@/lib/street/cats";
import { noteCorner } from "@/lib/street/note-place";
import { tamaStep, WALKER_HEIGHT, WALKER_WIDTH, type TamaStep } from "@/lib/street/room-art";
import { keepSpot, readSpot } from "@/lib/street/back";
import type { Picture } from "@/lib/street/scenery";
import type { Sky } from "@/lib/street/sky";
import type { AreaId } from "@/lib/street/shops";
import { cameraX, moveCat, placeCat, within, type Cat, type Ground, SPEED } from "@/lib/street/walk";

const STEPS: TamaStep[] = ["stand", "step", "stride", "jump"];
const CAT_SCALE = 0.86;
const CAT_WIDTH = WALKER_WIDTH * CAT_SCALE;
const CAT_HEIGHT = WALKER_HEIGHT * CAT_SCALE;
/** Room for what she carries. */
const CARRY = 8;
/** Width of the buttons on the right of a phone, in pixels. */
const THUMBS = 215;
/** How fast the woods go by, compared with the street. */
const DISTANCE = 0.45;

/** Where something is inside the stage. Not from the screen: the stage is drawn turned on an upright phone. */
function placeIn(piece: HTMLElement, box: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let at: HTMLElement | null = piece; at && at !== box; at = at.offsetParent as HTMLElement | null) {
    left += at.offsetLeft;
    top += at.offsetTop;
  }
  return { left, top, right: left + piece.offsetWidth, bottom: top + piece.offsetHeight };
}

/** Where a layer starts, worked out by the browser, so the first picture is right before any code runs. */
const startLayer = (width: number, x: number, part = 1) =>
  `translateX(calc(${part} * (max(100cqw - var(--u) * ${width}, 0px) / 2 + min(0px, max(50cqw - var(--u) * ${x}, 100cqw - var(--u) * ${width})))))`;

export type Pad = "left" | "right" | "jump" | "drop";
export type Did = "walk" | "jump";
interface Walking { cat: Cat; camera: number; keys: Set<Pad>; jump: boolean; drop: boolean; target: { x: number; spot: Spot | null } | null; travelled: number }

const KEYS: Record<string, Pad> = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "jump", KeyW: "jump", Space: "jump", ArrowDown: "drop", KeyS: "drop" };

export function Stage({ address, resume, ground, view, tallView, depth, startX, spots, act, arrived, label, title, sky, distance, world, play, did, houses, inside, goal, carry, worn, area, cat: as, now: today, purse, way, more, talk, busy, settled, overlay, pastStart = 0, children }: {
  /** Where this place is, for finding the way back to it. */
  address: string;
  /** The page has only just opened, so Tama may still belong where she was left. */
  resume: boolean;
  ground: Ground;
  /** Height of the picture, in scene units. */
  view: number;
  /** The same on a tall screen, which shows more sky and earth instead of a bigger cat. */
  tallView: number;
  /** Height of the drawing, in scene units: it goes on below what is in view. */
  depth: number;
  startX: number;
  spots: Spot[];
  /** With the place where Tama is. */
  act: (spot: Spot, x: number) => void;
  /** The learner walked here from another place, so the keys should work at once. */
  arrived: boolean;
  label: string;
  title: ReactNode;
  sky?: ReactNode;
  distance?: ReactNode;
  world: ReactNode;
  /** Filling the screen of a phone held sideways, with a joystick and buttons. */
  play: boolean;
  /** Tells the tutorial what the learner has just managed to do. */
  did: (what: Did) => void;
  /** For the little map in the corner. */
  houses: WalkHouse[];
  /** Where on the street this place is, when Tama is in a house. */
  inside: number | null;
  /** Where on the street the job leads next. */
  goal: number | null;
  /** What Tama carries on her back. */
  carry: Picture | null;
  /** What Tama has on, drawn over her. */
  worn: Picture | null;
  /** Which map belongs here. */
  area: AreaId;
  /** The cat the learner walks as. Null is Tama. */
  cat: CatId | null;
  /** The time and weather, once the browser has said what time it is. */
  now: Sky | null;
  /** Under the map. */
  purse: ReactNode;
  /** A button under the purse. */
  way?: ReactNode;
  /** The second thing to do at a spot. */
  more: (spot: Spot) => void;
  /** A chat with someone who has something else to do as well. */
  talk: (spot: Spot) => void;
  /** A game is open over the room, so nothing else takes a press. */
  busy: boolean;
  /** Everything for the top corner has arrived, so its buttons will stay where they are. */
  settled: boolean;
  overlay?: ReactNode;
  /** How much of the left end the thumb of a phone player covers, in scene units: the picture goes on that far. */
  pastStart?: number;
  /** Buttons beside the map. */
  children?: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const worldLayer = useRef<HTMLDivElement>(null);
  const distanceLayer = useRef<HTMLDivElement>(null);
  const catBox = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const mapTama = useRef<SVGGElement>(null);
  const walking = useRef<Walking | null>(null);
  const wake = useRef<(forget?: boolean) => void>(() => {});
  // On a phone held upright the corner's buttons stack over the boxes at the top left, so those hang lower (walk.css).
  // A quest is one long sentence and goes under every button. A job only under those that reach its first buttons,
  // which end 125px across. 56px is the foot of one row, so with nothing wrapped both stay where they were.
  const measureButtons = useCallback((row: HTMLDivElement) => {
    const sizes = new ResizeObserver(() => {
      const corner = row.offsetParent as HTMLElement | null;
      if (!corner) return;
      const buttons = [...row.querySelectorAll<HTMLElement>(":scope > button")].filter((button) => button.offsetWidth);
      const under = (reach: number) => Math.max(56, ...buttons.filter((button) => corner.offsetLeft + button.offsetLeft < reach).map((button) => corner.offsetTop + button.offsetTop + button.offsetHeight)) + 12;
      stage.current?.style.setProperty("--job-top", `${under(125)}px`);
      stage.current?.style.setProperty("--quest-top", `${under(Infinity)}px`);
      wake.current();
    });
    sizes.observe(row);
    return () => sizes.disconnect();
  }, []);
  const [first] = useState(() => placeCat(ground, startX));
  const [nearId, setNearId] = useState(() => within(spots, first.x, first.y)?.id ?? null);
  const near = spots.find((s) => s.id === nearId) ?? null;

  const reached = useEffectEvent((spot: Spot) => {
    // A tap on a house goes in. Leaving the street for another page takes a press on the button.
    if (spot.go !== undefined || spot.say || spot.deed?.kind === "train") act(spot, walking.current!.cat.x);
  });
  const nearest = useEffectEvent(({ x, y }: Cat) => within(spots, x, y));
  const tell = useEffectEvent(did);
  const pressEnter = useEffectEvent(() => {
    if (near) act(near, walking.current!.cat.x);
  });

  const pressTalk = useEffectEvent(() => {
    if (near?.talk) talk(near);
  });
  const pressMore = useEffectEvent(() => {
    if (near?.more || near?.move) more(near);
  });

  useEffect(() => {
    const box = stage.current!;
    // Furniture has moved: Tama stays where she is.
    const left = !walking.current && resume ? readSpot() : null;
    const from = left?.address === address ? placeCat(ground, left.x) : first;
    const now: Walking = { cat: walking.current?.cat ?? from, camera: NaN, keys: new Set(), jump: false, drop: false, target: null, travelled: 0 };
    walking.current = now;
    // Kept at once too, so a street left full screen is forgotten as soon as it no longer is.
    keepSpot({ address, x: now.cat.x, play });
    // A room shows some earth beyond its ends, so the door and whoever is home are clear of the thumbs.
    const past = (unit: number) => (play && !distanceLayer.current ? Math.max(36, THUMBS / unit - 8) : 0);
    let frame = 0;
    let before = 0;
    let shown: string | null | undefined = nearest(now.cat)?.id ?? null;
    let hasWalked = false;

    function draw(seconds: number) {
      const unit = worldLayer.current!.clientHeight / depth;
      const goal = cameraX(ground.width, box.clientWidth / unit, now.cat.x, past(unit), play && pastStart ? pastStart : past(unit));
      const settled = Number.isNaN(now.camera) || Math.abs(goal - now.camera) < 0.05;
      now.camera = settled ? goal : now.camera + (goal - now.camera) * (1 - Math.exp(-9 * seconds));
      const { cat, camera } = now;
      worldLayer.current!.style.transform = `translate3d(${-camera * unit}px, 0, 0)`;
      if (distanceLayer.current) distanceLayer.current.style.transform = `translate3d(${-camera * unit * DISTANCE}px, 0, 0)`;
      catBox.current!.style.transform = `translate3d(${(cat.x - CAT_WIDTH / 2) * unit}px, ${(cat.y - CAT_HEIGHT + 0.6) * unit}px, 0) scaleX(${cat.facing})`;
      catBox.current!.dataset.now = !cat.standing ? "jump" : cat.moving ? (Math.floor(now.travelled / 4) % 2 ? "step" : "stride") : "stand";
      mapTama.current?.setAttribute("transform", `translate(${Math.round(cat.x / 4) * 4} ${Math.round(cat.y / 4) * 4})`);
      if (ground.width > MAP_WIDTH) moveMap(cat.x);
      placeNote(unit);
      placeSpeaker(unit);
      return settled;
    }

    /** A place too long for the map: it follows Tama, and the way to a job stays at its edge. */
    function moveMap(x: number) {
      const map = mapTama.current?.ownerSVGElement;
      if (!map) return;
      const left = mapLeft(ground.width, x);
      const { y, height } = map.viewBox.baseVal;
      map.setAttribute("viewBox", `${left} ${y} ${MAP_WIDTH} ${height}`);
      const goal = map.querySelector<SVGGElement>("[data-goal]");
      goal?.setAttribute("transform", `translate(${Math.min(left + MAP_WIDTH - 16, Math.max(left + 16, Number(goal.dataset.goal)))} 0)`);
    }

    /** Tells the balloon of a talk where the head of whoever Tama stands by is. */
    function placeSpeaker(unit: number) {
      const spot = nearest(now.cat);
      if (spot?.head === undefined) return;
      const top = worldLayer.current!.offsetTop;
      box.style.setProperty("--head-x", `${Math.round((spot.x - now.camera) * unit)}px`);
      box.style.setProperty("--head-y", `${Math.round(top + spot.head * unit)}px`);
      box.style.setProperty("--foot-y", `${Math.round(top + spot.foot * unit)}px`);
    }

    function placeNote(unit: number) {
      const spot = nearest(now.cat);
      if (!note.current || !spot) return;
      const { offsetWidth: width, offsetHeight: height } = note.current;
      const tama = now.cat.y - CAT_HEIGHT - (catBox.current!.dataset.carries ? CARRY : 0);
      const above = worldLayer.current!.offsetTop;
      // The tutorial, the Play button or the job may hold the left corner; the buttons, map and purse the right one.
      const held = [...box.querySelectorAll<HTMLElement>(`${play ? "[data-tutorial]" : ".walk-prompt"}, [data-job], [data-corner] > :not([data-column]), [data-column] > *`)]
        .filter((piece) => piece.offsetWidth)
        .map((piece) => ({ ...placeIn(piece, box), corner: piece.closest("[data-corner]") ? "right" as const : "left" as const }));
      const { left, top } = noteCorner({
        wanted: ((spot.follow ? now.cat.x : spot.x) - now.camera) * unit - width / 2,
        top: Math.max(10, above + Math.min(spot.top, tama) * unit - height - 10),
        lowest: above + Math.min(spot.head ?? spot.top, tama) * unit - height - 12,
        width,
        height,
        box: box.clientWidth,
        held,
      });
      note.current.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      note.current.style.setProperty("--tail", `${Math.round(Math.min(width - 20, Math.max(20, (spot.x - now.camera) * unit - left)))}px`);
      // On a small screen the note may need the place where the sign hangs.
      const sign = heading.current?.firstElementChild as HTMLElement | null | undefined;
      if (sign && left < (sign.offsetParent as HTMLElement).offsetLeft + sign.offsetLeft + sign.offsetWidth && top < heading.current!.offsetHeight) box.dataset.walked = "";
    }

    function step(time: number) {
      const seconds = before ? Math.min((time - before) / 1000, 0.1) : 1 / 60;
      before = time;
      const { keys, target, cat } = now;
      let way: -1 | 0 | 1 = keys.has("left") === keys.has("right") ? 0 : keys.has("left") ? -1 : 1;
      let done: Spot | null = null;
      if (way) now.target = null;
      else if (target) {
        if (Math.abs(target.x - cat.x) < 1) {
          now.target = null;
          done = target.spot;
        } else way = target.x > cat.x ? 1 : -1;
      }
      // No further than the spot: a slow phone would otherwise step past it, back and forth, for ever.
      const walked = now.target && cat.standing ? Math.min(seconds, Math.abs(now.target.x - cat.x) / SPEED) : seconds;
      now.cat = moveCat(ground, cat, { way, jump: now.jump || keys.has("jump"), drop: now.drop }, walked);
      if (cat.standing && now.cat.fall < 0) tell("jump");
      now.jump = false;
      now.drop = false;
      now.travelled += Math.abs(now.cat.x - cat.x);
      // The sign makes room once Tama is on her way.
      if (now.travelled > 12 && !hasWalked) {
        hasWalked = true;
        box.dataset.walked = "";
        tell("walk");
      }

      const spot = nearest(now.cat)?.id ?? null;
      if (spot !== shown) setNearId((shown = spot));
      const settled = draw(seconds);
      frame = 0;
      // Nothing left to move: stop until the next key or tap.
      if (now.keys.size || now.target || now.cat.moving || !now.cat.standing || !settled) frame = requestAnimationFrame(step);
      else before = 0;
      if (done) reached(done);
    }

    wake.current = (forget) => {
      if (forget) shown = undefined;
      if (!frame) frame = requestAnimationFrame(step);
    };

    function keyDown(event: KeyboardEvent) {
      // The list of houses or a game is open.
      if (document.querySelector("dialog[open], [data-street-game]")) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const on = event.target instanceof Element ? event.target : null;
      if (on?.closest("input, textarea, select, [contenteditable]")) return;
      const dialog = on?.closest("[role=dialog]");
      if (dialog && !dialog.contains(box)) return;
      const control = on?.closest("a, button, summary");
      const seen = box.getBoundingClientRect();
      // Further down the page the arrows and the space bar scroll, as anywhere else.
      if (seen.bottom < box.clientHeight / 2) return;
      if (event.code === "Enter" || event.code === "KeyE") {
        if (control || event.repeat) return;
        event.preventDefault();
        pressEnter();
        return;
      }
      if (event.code === "KeyG") {
        if (!event.repeat) pressMore();
        return;
      }
      if (event.code === "KeyT") {
        if (!event.repeat) pressTalk();
        return;
      }
      const pad = KEYS[event.code];
      if (!pad || (event.code === "Space" && control)) return;
      event.preventDefault();
      if (pad === "jump" || pad === "drop") {
        if (!event.repeat) now[pad] = true;
      } else now.keys.add(pad);
      wake.current();
    }
    function keyUp(event: KeyboardEvent) {
      const pad = KEYS[event.code];
      if (pad) now.keys.delete(pad);
    }
    const letGo = () => now.keys.clear();

    const size = new ResizeObserver(() => {
      now.camera = NaN;
      draw(0);
    });
    size.observe(box);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", letGo);
    return () => {
      keepSpot({ address, x: now.cat.x, play });
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", letGo);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- where she was left is looked up once, as the page opens
  }, [first, ground, depth, play, pastStart]);

  // Something was put down, taken away or picked up: look again at what is near, and let Tama fall if she stood on it.
  const around = spots.map((s) => s.id).join();
  useEffect(() => wake.current(true), [around, ground]);

  // A new note has a new size, so it is placed again.
  const setNote = useCallback((element: HTMLDivElement | null) => {
    note.current = element;
    if (element) wake.current();
  }, []);

  useEffect(() => {
    if (arrived) stage.current!.focus({ preventScroll: true });
  }, [arrived]);

  const wasBusy = useRef(false);
  useEffect(() => {
    if (busy) {
      // The stick is gone without being let go.
      walking.current?.keys.clear();
      if (walking.current) walking.current.target = null;
    } else if (wasBusy.current) {
      stage.current!.focus({ preventScroll: true });
      // Whatever Tama stood by may be gone.
      wake.current();
    }
    wasBusy.current = busy;
  }, [busy]);

  function press(pad: Pad, down: boolean) {
    const now = walking.current;
    if (!now) return;
    if (pad === "jump") now.jump = down;
    else if (down) now.keys.add(pad);
    else now.keys.delete(pad);
    if (down) now.target = null;
    wake.current();
  }

  /** The page is drawn turned a quarter when a phone will not turn it by itself. */
  const isSideways = () => play && matchMedia("(orientation: portrait)").matches;

  function walkTo(x: number, spot: Spot | null = null) {
    if (!walking.current) return;
    walking.current.target = { x: Math.min(ground.width - 6, Math.max(6, x)), spot };
    wake.current();
  }

  function tap(event: MouseEvent<HTMLDivElement>) {
    const now = walking.current;
    if (!now || (event.target as Element).closest("a, button, [data-note], [data-tutorial], [data-controls], [data-corner], [data-job], [data-street-game], dialog")) return;
    const box = event.currentTarget.getBoundingClientRect();
    const layer = worldLayer.current!;
    const unit = layer.clientHeight / depth;
    const turned = isSideways();
    const x = (turned ? event.clientY - box.top : event.clientX - box.left) / unit + now.camera;
    const y = ((turned ? box.right - event.clientX : event.clientY - box.top) - layer.offsetTop) / unit;
    const spot = spots.find((s) => !s.follow && Math.abs(s.x - x) <= s.reach && y >= s.top - 2 && y <= s.foot + 2) ?? null;
    walkTo(spot ? spot.x : x, spot);
  }

  return (
    <div
      ref={stage}
      tabIndex={0}
      role="group"
      aria-label={`${label}. Use the arrow keys or W, A, S and D to walk, jump and drop down, and Enter to go in.`}
      className={arrived ? "walk walk-open" : "walk"}
      data-time={today?.time}
      data-weather={sky ? today?.weather : undefined}
      style={{ "--short": view, "--tall": tallView, "--depth": depth, background: sky ? undefined : "var(--soil)" } as React.CSSProperties}
      onClick={tap}
    >
      {sky && <div className="absolute inset-0">{sky}</div>}
      {distance && <div ref={distanceLayer} className="walk-layer" style={{ transform: startLayer(ground.width, first.x, DISTANCE) }}>{distance}</div>}
      <div ref={worldLayer} className="walk-layer" style={{ transform: startLayer(ground.width, first.x) }}>
        {world}
        <div
          ref={catBox}
          data-testid="tama"
          data-cat={as ?? "tama"}
          data-now="stand"
          data-carries={carry ? "" : undefined}
          className="walk-cat"
          style={{
            width: `calc(var(--u) * ${CAT_WIDTH})`,
            height: `calc(var(--u) * ${CAT_HEIGHT})`,
            transform: `translate(calc(var(--u) * ${first.x - CAT_WIDTH / 2}), calc(var(--u) * ${first.y - CAT_HEIGHT + 0.6}))`,
          }}
        >
          <svg aria-hidden viewBox={`0 0 ${WALKER_WIDTH} ${WALKER_HEIGHT}`} shapeRendering="crispEdges" className="block size-full">
            {STEPS.map((step) => <g key={step} data-step={step}><PixelLayers layers={(as ? catStep(as, step) : tamaStep(step)).layers} /></g>)}
            {worn && <g data-testid="worn"><PixelLayers layers={worn.layers} /></g>}
          </svg>
          {carry && (
            <svg aria-hidden data-testid="carried" viewBox={`0 0 ${carry.width} ${carry.height}`} preserveAspectRatio="xMidYMax meet" shapeRendering="crispEdges" className="absolute" style={{ width: `calc(var(--u) * 12)`, height: `calc(var(--u) * ${CARRY})`, left: 0, bottom: "calc(var(--u) * 6.4)" }}>
              <PixelLayers layers={carry.layers} />
            </svg>
          )}
        </div>
      </div>

      {today && <SkyLayer weather={sky ? today.weather : null} />}

      <div className="walk-title pointer-events-none absolute inset-x-5 top-0 lg:inset-x-16"><div ref={heading} className="mx-auto max-w-[1040px]">{play ? <div className="sr-only">{title}</div> : title}</div></div>

      <div aria-live="polite">
        {near && !busy && <Note key={`${near.id} ${near.action} ${near.text}`} ref={setNote} spot={near} act={play ? undefined : () => act(near, walking.current!.cat.x)} more={() => more(near)} talk={() => talk(near)} />}
      </div>

      {play && !busy && (
        <div data-controls className="pointer-events-none absolute inset-x-5 bottom-4 flex items-end justify-between">
          <Joystick press={press} isSideways={isSideways} />
          <div className="pointer-events-auto flex items-end gap-4">
            {/* Down here full screen: the top corner has no room left beside the talk buttons. */}
            <MusicSwitch />
            <button
              type="button"
              disabled={!near}
              onClick={() => near && act(near, walking.current!.cat.x)}
              className="px-key flex h-16 max-w-32 min-w-16 touch-manipulation items-center justify-center bg-start px-3 pb-1.5 text-[16px] leading-tight font-black text-on-start disabled:bg-tint disabled:text-muted"
            >
              {near?.action ?? "Go in"}
            </button>
            <button
              type="button"
              onPointerDown={() => press("jump", true)}
              onClick={(event) => event.detail === 0 && press("jump", true)}
              onContextMenu={(event) => event.preventDefault()}
              className="px-key flex h-20 min-w-20 touch-none items-center justify-center bg-gold px-3 pb-1.5 text-[17px] font-black text-cocoa"
            >
              Jump
            </button>
          </div>
        </div>
      )}
      {/* Only what is drawn takes a press: the empty parts of this box lie over the job and the street. */}
      {!busy && <div data-corner className={`${settled ? "" : "invisible "}pointer-events-none absolute top-3 right-3 flex max-w-[calc(100%-24px)] items-start gap-3 lg:top-5 lg:right-5`}>
        {/* On a narrow phone these stack, so none is pushed off the left of the screen. */}
        <div ref={measureButtons} className="flex min-w-0 flex-wrap justify-end gap-3 *:pointer-events-auto">{children}</div>
        <div data-column className="flex shrink-0 flex-col items-end gap-2 *:pointer-events-auto">
          {/* The note keeps clear of each of these, and a drawing has no box of its own to measure. */}
          <div><MiniMap area={area} houses={houses} inside={inside} colours={as && mapFace(as)} tama={mapTama} goal={goal} walkTo={walkTo} /></div>
          {purse}
          {way && <div>{way}</div>}
          {/* With a mouse only. A phone has no room up here: its switch is beside Play, and at the bottom when full screen. */}
          {!play && <div className="pointer-coarse:hidden"><MusicSwitch /></div>}
        </div>
      </div>}
      {overlay}
    </div>
  );
}

function Note({ spot, act, more, talk, ref }: { spot: Spot; more: () => void; talk: () => void; /** Left out when there is a button for it on the screen already. */ act?: () => void; ref: React.Ref<HTMLDivElement> }) {
  // A request is the line of a note that has to be understood, so it can be listened to first.
  const request = spot.deed?.kind === "ask" ? spot.say : undefined;
  const { hidden, show, noSound } = useUnseen(request === undefined);
  const { speaker } = spot;
  useEffect(() => {
    if (hidden) playJapaneseAudio(request!, { speaker, onError: noSound });
  }, [hidden, request, speaker, noSound]);
  return (
    <div ref={ref} data-note className="walk-note px absolute top-0 left-0 flex w-max max-w-[min(300px,calc(100%-20px))] flex-col items-center gap-2 bg-sheet px-4 pt-2.5 pb-3 text-center select-text" style={{ transform: "translate(-200vw, 0)" }}>
      <div>
        {hidden && (
          <div className="mb-1 flex items-center justify-center gap-3">
            <SoundButton small speaker={speaker} text={request!} label="Hear it again" />
            <Unseen who={speaker!} text={request!} show={show} />
          </div>
        )}
        <p className="text-[17px] leading-snug font-black">
          {!hidden && <>
          {spot.japanese && <span lang="ja" className="block font-kana text-[28px] leading-tight font-semibold">{spot.japanese}</span>}
          {spot.kana && <span lang="ja" className="walk-kana block font-kana text-[16px] leading-tight font-semibold">{spot.kana}</span>}
          {spot.romaji && <span data-romaji>{spot.romaji}{/[!?]$/.test(spot.romaji) ? " " : ", "}</span>}
          </>}
          {spot.text}
          {spot.level !== undefined && <span className="ml-2 inline-block align-middle"><Hearts level={spot.level} /></span>}
        </p>
        {spot.detail && <p className="text-[15px] leading-snug text-muted"><Ja>{spot.detail}</Ja></p>}
      </div>
      {(act || spot.talk || spot.more || spot.move) && <div className="flex flex-wrap justify-center gap-2.5">
        {act && <button type="button" onClick={act} className="px-key inline-flex min-h-11 items-center gap-2 bg-start px-4 pt-1.5 pb-2.5 text-[16px] font-black text-on-start">
          {spot.action}
          <span aria-hidden className="walk-key-hint border-2 border-current px-1 text-[12px] leading-tight">Enter</span>
        </button>}
        {spot.talk && <button type="button" onClick={talk} className="px-key inline-flex min-h-11 items-center gap-2 bg-sheet px-3 pt-1.5 pb-2.5 text-[16px] font-black">
          Talk
          <span aria-hidden className="walk-key-hint border-2 border-current px-1 text-[12px] leading-tight">T</span>
        </button>}
        {(spot.more || spot.move) && <button type="button" onClick={more} className="px-key inline-flex min-h-11 items-center gap-2 bg-gold px-3 pt-1.5 pb-2.5 text-[16px] font-black text-cocoa">
          {spot.move ? "Pick up" : "Give"}
          <span aria-hidden className="walk-key-hint border-2 border-current px-1 text-[12px] leading-tight">G</span>
        </button>}
      </div>}
      {spot.head !== undefined && <Tail className="top-full left-(--tail) text-sheet" />}
    </div>
  );
}

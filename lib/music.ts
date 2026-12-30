// Music in the app: the theme on the street, mixed by Aliff, and the songs that some stories have. It plays quietly,
// gets much quieter while anyone speaks, and is silent while the microphone listens or the page is out of sight.
// A story's song stays back until the reading has stopped for a while, so that it does not swell between lines.
// Browsers keep a song for a while: a new mix needs a new name.
import { voicePlaying } from "@/lib/audio";

export interface Loudness {
  loud: number;
  underVoice: number;
  /** How long, in ms, it stays that quiet after the last voice. */
  staysSoft?: number;
}
export const THEME: Loudness = { loud: 0.21, underVoice: 0.045 };
/** A learner reading a story has come for its song too, so that one is louder than the theme. */
export const STORY: Loudness = { loud: 0.7, underVoice: 0.07, staysSoft: 20_000 };

/** How loud the music is to be. `quietFor` is how long, in ms, since a voice was last heard. */
export function songLevel({ loud, underVoice, staysSoft = 0 }: Loudness, { held, speaking, quietFor }: { held: boolean; speaking: boolean; quietFor: number }): number {
  if (held) return 0;
  return speaking || quietFor < staysSoft ? underVoice : loud;
}

const GESTURES = ["pointerup", "keydown"] as const;

let holds = 0;

/** Silences the music until the returned function is called. */
export function holdMusic(): () => void {
  holds += 1;
  let held = true;
  return () => {
    if (held) holds -= 1;
    held = false;
  };
}

/** A song that keeps out of the way of voices. */
function openPlayer(loudness: Loudness) {
  const context = new AudioContext();
  const volume = context.createGain();
  volume.gain.value = 0;
  volume.connect(context.destination);
  // Played as it arrives, not unpacked into memory first: the songs are long. The gain node, unlike the element's own
  // volume, also works on iPhones.
  const song = new Audio();
  song.preload = "none";
  context.createMediaElementSource(song).connect(volume);
  let target = -1;
  /** When a voice was last heard. */
  let heard = -Infinity;

  const follow = () => {
    const speaking = voicePlaying();
    if (speaking) heard = Date.now();
    const next = songLevel(loudness, { held: holds > 0, speaking, quietFor: Date.now() - heard });
    if (next === target || context.state !== "running") return;
    // Out of a voice's way at once, and back gently. Silence for the microphone cannot wait.
    volume.gain.cancelScheduledValues(context.currentTime);
    if (next === 0) volume.gain.setValueAtTime(0, context.currentTime);
    else volume.gain.setTargetAtTime(next, context.currentTime, next < target ? 0.08 : 0.6);
    target = next;
  };
  const watch = setInterval(follow, 150);

  return {
    song,
    context,
    /** Refused until there has been a tap or a key. */
    play() {
      if (context.state !== "running") void context.resume().catch(() => {});
      return song.play();
    },
    /** For when the song is asked for: it is to be heard, however lately a line was read. */
    forget() {
      heard = -Infinity;
    },
    sleep() {
      song.pause();
      void context.suspend().catch(() => {});
    },
    close() {
      clearInterval(watch);
      song.pause();
      song.removeAttribute("src");
      void context.close().catch(() => {});
    },
  };
}

/** Starts the theme, at once or on the first tap or key if the browser wants one. Returns the way to stop it. */
export function startTheme(): () => void {
  if (typeof AudioContext === "undefined") return () => {};
  const player = openPlayer(THEME);
  const { song, context } = player;
  // It fades out at the end, so it can simply start again.
  song.loop = true;
  let stopped = false;

  const wake = () => {
    if (stopped || document.hidden) return;
    if (context.state !== "running") void context.resume().catch(() => {});
    // Refused until there has been a tap or a key, and then the next one tries again.
    if (song.src && song.paused) void player.play().catch(() => {});
  };
  const sight = () => (document.hidden ? player.sleep() : wake());
  // The page comes first.
  const load = () => {
    song.src = "/music/theme.mp3";
    wake();
  };
  for (const gesture of GESTURES) window.addEventListener(gesture, wake, { capture: true });
  document.addEventListener("visibilitychange", sight);
  if (document.readyState === "complete") load();
  else window.addEventListener("load", load, { once: true });

  return () => {
    stopped = true;
    for (const gesture of GESTURES) window.removeEventListener(gesture, wake, { capture: true });
    window.removeEventListener("load", load);
    document.removeEventListener("visibilitychange", sight);
    player.close();
  };
}

export interface SongState {
  /** Whether it is being heard. */
  playing: boolean;
  /** Seconds into the song. */
  at: number;
  failed: boolean;
}

const SILENT: SongState = { playing: false, at: 0, failed: false };

/** Marks a button that works the song itself, so that tapping it is not also the first tap that starts the music. */
export const SONG_KEY = "data-song-key";

/** The song of a story. Nothing is fetched until it is played. */
export function storySong(file: string) {
  let state = SILENT;
  let player: ReturnType<typeof openPlayer> | null = null;
  /** Whether it should be playing, even if the browser has not let it yet or the page is out of sight. */
  let wanted = false;
  /** Where to start once the song has begun to arrive. */
  let from: number | null = null;
  const listeners = new Set<() => void>();

  const say = (next: Partial<SongState>) => {
    const { playing, at, failed } = { ...state, ...next };
    if (playing === state.playing && at === state.at && failed === state.failed) return;
    state = { playing, at, failed };
    listeners.forEach((tell) => tell());
  };
  const look = () => {
    if (!player) return;
    const { song, context } = player;
    say({ playing: !song.paused && !song.ended && context.state === "running", at: from ?? song.currentTime });
  };

  function open() {
    const opened = openPlayer(STORY);
    const { song, context } = opened;
    song.src = `/music/${file}.mp3`;
    for (const event of ["play", "playing", "pause", "timeupdate", "seeked"]) song.addEventListener(event, look);
    context.addEventListener("statechange", look);
    song.addEventListener("loadedmetadata", () => {
      if (from !== null) song.currentTime = from;
      from = null;
    });
    song.addEventListener("ended", () => {
      wanted = false;
      // Back to the start, ready to be played again.
      song.currentTime = 0;
      say({ playing: false, at: 0 });
    });
    song.addEventListener("error", () => {
      // Closing it is not a failure.
      if (player !== opened) return;
      drop();
      wanted = false;
      say({ playing: false, failed: true });
    });
    for (const gesture of GESTURES) window.addEventListener(gesture, touched, { capture: true });
    document.addEventListener("visibilitychange", sight);
    return opened;
  }

  function drop() {
    const closing = player;
    player = null;
    from = null;
    for (const gesture of GESTURES) window.removeEventListener(gesture, touched, { capture: true });
    document.removeEventListener("visibilitychange", sight);
    closing?.close();
  }

  function wake() {
    if (!wanted || document.hidden || typeof AudioContext === "undefined") return;
    player ??= open();
    if (player.song.paused || player.context.state !== "running") void player.play().catch(() => {});
  }
  // Refused until there has been a tap or a key, and then the next one tries again.
  function touched({ target }: Event) {
    if (!(target instanceof Element && target.closest(`[${SONG_KEY}]`))) wake();
  }
  function sight() {
    if (document.hidden) player?.sleep();
    else wake();
  }

  return {
    state: () => state,
    subscribe(tell: () => void) {
      listeners.add(tell);
      return () => void listeners.delete(tell);
    },
    /** Plays from this many seconds in, or from where it was left. */
    play(at?: number) {
      wanted = true;
      player ??= typeof AudioContext === "undefined" ? null : open();
      if (!player) return say({ failed: true });
      player.forget();
      if (at !== undefined) {
        if (player.song.readyState > 0) player.song.currentTime = at;
        else from = at;
      }
      say({ failed: false, at: at ?? state.at });
      wake();
    },
    pause() {
      wanted = false;
      player?.song.pause();
    },
    /** Plays by itself, at once or on the first tap or key if the browser wants one. */
    startAlone() {
      wanted = true;
      wake();
    },
    close() {
      wanted = false;
      drop();
      say(SILENT);
    },
  };
}
export type StorySong = ReturnType<typeof storySong>;

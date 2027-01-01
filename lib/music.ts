// Music in the app: the theme on the street, mixed by Aliff, and the songs that some stories have. It plays quietly,
// gets much quieter while anyone speaks, and is silent while the microphone listens. The theme stops when the page is
// out of sight. A story's song plays on, as a song in any player would, and can be paused from the lock screen.
// A story's song stays back until the reading has stopped for a while, so that it does not swell between lines.
// Browsers keep a song for a while: a new mix needs a new name.
import { claimSound, voicePlaying } from "@/lib/audio";
import { useStore } from "@/lib/store";

export interface Loudness {
  loud: number;
  underVoice: number;
  /** How long, in ms, it stays that quiet after the last voice. */
  staysSoft?: number;
}
export const THEME: Loudness = { loud: 0.21, underVoice: 0.045 };
/** A learner reading a story has come for its song too, so that one is louder than the theme. */
export const STORY: Loudness = { loud: 0.7, underVoice: 0.07, staysSoft: 20_000 };

/** How loud the music is to be. `quietFor` is how long, in ms, since a voice was last heard. `scale` is the learner's choice. */
export function songLevel({ loud, underVoice, staysSoft = 0 }: Loudness, { held, speaking, quietFor, scale = 1 }: { held: boolean; speaking: boolean; quietFor: number; scale?: number }): number {
  if (held) return 0;
  return Math.min(1, (speaking || quietFor < staysSoft ? underVoice : loud) * scale);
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

/** Whether a player's own volume can be set. An iPhone's cannot. */
function volumeCanBeSet(player: HTMLAudioElement): boolean {
  player.volume = 0;
  return player.volume === 0;
}

/** Sets a song's volume through a gain node, which works on every phone. */
function throughGain(song: HTMLAudioElement) {
  const context = new AudioContext();
  const volume = context.createGain();
  volume.gain.value = 0;
  volume.connect(context.destination);
  context.createMediaElementSource(song).connect(volume);
  let target = -1;
  return {
    context,
    to(level: number) {
      if (level === target || context.state !== "running") return;
      // Out of a voice's way at once, and back gently. Silence for the microphone cannot wait.
      volume.gain.cancelScheduledValues(context.currentTime);
      if (level === 0) volume.gain.setValueAtTime(0, context.currentTime);
      else volume.gain.setTargetAtTime(level, context.currentTime, level < target ? 0.08 : 0.6);
      target = level;
    },
  };
}

/** Sets a song's volume on its own player. The browser then treats it as any song, and lets it play in the background. */
function throughPlayer(song: HTMLAudioElement) {
  return {
    context: null,
    to(level: number) {
      // The same manners as the gain node, a step at a time. Out of sight the steps come too seldom to be taken.
      const left = level - song.volume;
      const share = level === 0 || document.hidden || Math.abs(left) < 0.005 ? 1 : left < 0 ? 0.85 : 0.25;
      song.volume = share === 1 ? level : song.volume + left * share;
    },
  };
}

/** A song that keeps out of the way of voices. `scale` makes it louder or softer than the app would have it. */
function openPlayer(loudness: Loudness, { inBackground = false, scale = (): number => 1, beingRead = (): boolean => false } = {}) {
  // Played as it arrives, not unpacked into memory first: the songs are long.
  const song = new Audio();
  song.preload = "none";
  const volume = inBackground && volumeCanBeSet(song) ? throughPlayer(song) : throughGain(song);
  const { context } = volume;
  /** When a voice was last heard. */
  let heard = -Infinity;

  const follow = () => {
    const speaking = beingRead() || voicePlaying();
    if (speaking) heard = Date.now();
    volume.to(songLevel(loudness, { held: holds > 0, speaking, quietFor: Date.now() - heard, scale: scale() }));
  };
  const watch = setInterval(follow, 150);

  return {
    song,
    context,
    /** Refused until there has been a tap or a key. */
    play() {
      if (context && context.state !== "running") void context.resume().catch(() => {});
      return song.play();
    },
    /** For when the song is asked for: it is to be heard, however lately a line was read. */
    forget() {
      heard = -Infinity;
    },
    sleep() {
      song.pause();
      void context?.suspend().catch(() => {});
    },
    close() {
      clearInterval(watch);
      song.pause();
      song.removeAttribute("src");
      void context?.close().catch(() => {});
    },
  };
}

/** Starts the theme, at once or on the first tap or key if the browser wants one. Returns the way to stop it. */
export function startTheme(): () => void {
  if (typeof AudioContext === "undefined") return () => {};
  const player = openPlayer(THEME);
  const { song } = player;
  const context = player.context!;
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

/**
 * The song of a story, called `title` on a lock screen. Nothing is fetched until it is played. A story read in one
 * take has its song at one `level` all the way, as the two were mixed. The others move it out of the reading's way.
 */
export function storySong(file: string, title: string, level?: number) {
  const loudness = level === undefined ? STORY : { loud: level, underVoice: level };
  let state = SILENT;
  let player: ReturnType<typeof openPlayer> | null = null;
  /** Whether it should be playing, even if the browser has not let it yet or the page is out of sight. */
  let wanted = false;
  /** Where to start once the song has begun to arrive. */
  let from: number | null = null;
  /** Whether the story is being read, line after line. */
  let read = false;
  const listeners = new Set<() => void>();
  const pausedOutside = new Set<() => void>();
  const playedOutside = new Set<() => void>();

  const say = (next: Partial<SongState>) => {
    const { playing, at, failed } = { ...state, ...next };
    if (playing === state.playing && at === state.at && failed === state.failed) return;
    state = { playing, at, failed };
    listeners.forEach((tell) => tell());
  };
  const look = () => {
    if (!player) return;
    const { song, context } = player;
    say({ playing: !song.paused && !song.ended && (!context || context.state === "running"), at: from ?? song.currentTime });
  };

  /** The name and picture on the lock screen, and its play and pause keys, or those of headphones. */
  function show(on: boolean) {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    session.metadata = on ? new MediaMetadata({ title, artist: "NihoLearn", artwork: [{ src: `/music/covers/${file}.webp`, type: "image/webp" }] }) : null;
    session.setActionHandler("play", on ? () => {
      controls.play();
      playedOutside.forEach((tell) => tell());
    } : null);
    session.setActionHandler("pause", on ? () => {
      controls.pause();
      pausedOutside.forEach((tell) => tell());
    } : null);
  }

  function open() {
    // The setting says how loud the song is when nobody speaks, as a share of the file's own loudness.
    const opened = openPlayer(loudness, { inBackground: true, scale: () => useStore.getState().songVolume / STORY.loud, beingRead: () => read });
    const { song, context } = opened;
    song.src = `/music/${file}.mp3`;
    song.loop = read;
    for (const event of ["play", "playing", "pause", "timeupdate", "seeked"]) song.addEventListener(event, look);
    context?.addEventListener("statechange", look);
    song.addEventListener("play", () => {
      if (context) claimSound("song", true);
      show(true);
    });
    song.addEventListener("pause", () => context && claimSound("song", false));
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
    if (!closing) return;
    for (const gesture of GESTURES) window.removeEventListener(gesture, touched, { capture: true });
    document.removeEventListener("visibilitychange", sight);
    closing.close();
    if (closing.context) claimSound("song", false);
    show(false);
  }

  function wake() {
    if (!wanted || typeof AudioContext === "undefined") return;
    player ??= open();
    if (player.song.paused || (player.context && player.context.state !== "running")) void player.play().catch(() => {});
  }
  // Refused until there has been a tap or a key, and then the next one tries again.
  function touched({ target }: Event) {
    if (!(target instanceof Element && target.closest(`[${SONG_KEY}]`))) wake();
  }
  // The song plays on out of sight. Back in front, it may need waking.
  function sight() {
    if (!document.hidden) wake();
  }

  const controls = {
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
    /** While the story is read, the song stays soft, and starts over if it ends before the story does. */
    reading(on: boolean) {
      read = on;
      if (player) player.song.loop = on;
    },
    /** Hears of a pause that did not come from the page: the lock screen or headphones. */
    onPausedOutside(tell: () => void) {
      pausedOutside.add(tell);
      return () => void pausedOutside.delete(tell);
    },
    /** Hears of a play that did not come from the page. */
    onPlayedOutside(tell: () => void) {
      playedOutside.add(tell);
      return () => void playedOutside.delete(tell);
    },
    close() {
      wanted = false;
      drop();
      say(SILENT);
    },
  };
  return controls;
}
export type StorySong = ReturnType<typeof storySong>;

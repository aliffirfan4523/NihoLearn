import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { songLevel, storySong, STORY, THEME } from "./music";
import { useStore } from "./store";

let speaking = false;
vi.mock("@/lib/audio", async (original) => ({ ...(await original<typeof import("@/lib/audio")>()), voicePlaying: () => speaking }));

const now = { held: false, speaking: false, quietFor: Infinity };

describe("how loud the music is", () => {
  it("is much quieter while someone speaks", () => {
    for (const music of [THEME, STORY]) expect(songLevel(music, { ...now, speaking: true, quietFor: 0 })).toBe(music.underVoice);
  });

  // Aliff, on the sound of a story: the song swelling back between lines clashed with the reading.
  it("stays soft under a story until nothing has been read for twenty seconds", () => {
    expect(songLevel(STORY, { ...now, quietFor: 1000 })).toBe(STORY.underVoice);
    expect(songLevel(STORY, { ...now, quietFor: 19_900 })).toBe(STORY.underVoice);
    expect(songLevel(STORY, { ...now, quietFor: 20_000 })).toBe(STORY.loud);
    expect(songLevel(STORY, now)).toBe(STORY.loud);
    expect(STORY.underVoice).toBeLessThanOrEqual(0.07);
  });

  it("comes straight back on the street", () => {
    expect(songLevel(THEME, { ...now, quietFor: 200 })).toBe(THEME.loud);
  });

  it("is silent while the microphone listens", () => {
    for (const music of [THEME, STORY]) expect(songLevel(music, { held: true, speaking: true, quietFor: 0 })).toBe(0);
  });

  // Aliff: "also i want the volume customizable".
  it("goes up and down with the song volume the learner chose, and never past full", () => {
    expect(songLevel(STORY, { ...now, scale: 0.5 })).toBeCloseTo(STORY.loud / 2);
    expect(songLevel(STORY, { ...now, speaking: true, quietFor: 0, scale: 0.5 })).toBeCloseTo(STORY.underVoice / 2);
    expect(songLevel(STORY, { ...now, scale: 3 })).toBe(1);
    expect(songLevel(STORY, { ...now, scale: 0 })).toBe(0);
  });
});

/** Enough of a browser for a song: its player, the page going out of sight, and the lock screen. */
function browser({ volumeCanBeSet = true } = {}) {
  const gain = { value: 0, cancelScheduledValues() {}, setValueAtTime(to: number) { this.value = to; }, setTargetAtTime(to: number) { this.value = to; } };
  const made = { contexts: 0 };
  const songs: FakeSong[] = [];
  class FakeSong {
    paused = true;
    ended = false;
    loop = false;
    currentTime = 0;
    readyState = 1;
    src = "";
    private level = 1;
    private heard = new Map<string, (() => void)[]>();
    constructor() {
      songs.push(this);
    }
    // An iPhone's player is always at 1, whatever it is told.
    get volume() {
      return volumeCanBeSet ? this.level : 1;
    }
    set volume(to: number) {
      this.level = to;
    }
    addEventListener(event: string, then: () => void) {
      this.heard.set(event, [...(this.heard.get(event) ?? []), then]);
    }
    removeAttribute() {}
    play() {
      this.paused = false;
      this.heard.get("play")?.forEach((then) => then());
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
      this.heard.get("pause")?.forEach((then) => then());
    }
  }
  const events = new Map<string, Set<() => void>>();
  const page = {
    hidden: false,
    addEventListener: (event: string, then: () => void) => void events.set(event, (events.get(event) ?? new Set()).add(then)),
    removeEventListener: (event: string, then: () => void) => void events.get(event)?.delete(then),
  };
  const lockScreen = {
    metadata: null as { title: string } | null,
    keys: new Map<string, () => void>(),
    setActionHandler(key: string, then: (() => void) | null) {
      if (then) this.keys.set(key, then);
      else this.keys.delete(key);
    },
  };
  const audioSession = { type: "auto" };
  vi.stubGlobal("AudioContext", class {
    constructor() {
      made.contexts++;
    }
    state = "running";
    currentTime = 0;
    destination = {};
    createGain = () => ({ gain, connect() {} });
    createMediaElementSource = () => ({ connect() {} });
    addEventListener() {}
    resume = () => Promise.resolve();
    suspend = () => Promise.resolve();
    close = () => Promise.resolve();
  });
  vi.stubGlobal("Audio", FakeSong);
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal("document", page);
  vi.stubGlobal("navigator", { mediaSession: lockScreen, audioSession });
  vi.stubGlobal("MediaMetadata", class {
    title: string;
    constructor(shown: { title: string }) {
      this.title = shown.title;
    }
  });
  return {
    gain,
    made,
    lockScreen,
    audioSession,
    player: () => songs[0],
    /** The learner minimises the window or changes tab, or comes back. */
    goOutOfSight(hidden = true) {
      page.hidden = hidden;
      events.get("visibilitychange")?.forEach((then) => then());
    },
  };
}

/** How loud it is after this long, in ms. */
const after = (ms: number, level: () => number) => {
  vi.advanceTimersByTime(ms);
  return level();
};

describe("the song of a story", () => {
  beforeEach(() => {
    speaking = false;
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  for (const volumeCanBeSet of [true, false]) {
    it(`stays soft after a line, and is loud again as soon as it is asked for (${volumeCanBeSet ? "its own volume" : "an iPhone"})`, () => {
      const page = browser({ volumeCanBeSet });
      const song = storySong("a-song", "A song");
      const level = () => (volumeCanBeSet ? page.player().volume : page.gain.value);
      const listen = (ms: number) => after(ms, level);

      song.play();
      expect(listen(3000)).toBeCloseTo(STORY.loud);
      speaking = true;
      expect(listen(600)).toBeCloseTo(STORY.underVoice);
      speaking = false;
      expect(listen(5000)).toBeCloseTo(STORY.underVoice);
      song.play();
      expect(listen(3000)).toBeCloseTo(STORY.loud);
      speaking = true;
      listen(600);
      speaking = false;
      expect(listen(19_000)).toBeCloseTo(STORY.underVoice);
      expect(listen(4000)).toBeCloseTo(STORY.loud);
      song.close();
    });
  }

  it("follows the song volume while it plays", () => {
    const page = browser();
    useStore.setState({ songVolume: 0.35 });
    const song = storySong("a-song", "A song");
    song.play();
    const level = () => page.player().volume;
    expect(after(3000, level)).toBeCloseTo(0.35);
    useStore.setState({ songVolume: 1 });
    expect(after(3000, level)).toBeCloseTo(1);
    speaking = true;
    expect(after(600, level)).toBeCloseTo(STORY.underVoice / STORY.loud);
    useStore.setState({ songVolume: STORY.loud });
    song.close();
  });

  // Aliff: "i want the song playable when minimize or change tab".
  it("plays on when the page goes out of sight", () => {
    const page = browser();
    const song = storySong("a-song", "A song");
    song.play();
    page.goOutOfSight();
    expect(page.player().paused).toBe(false);
    expect(song.state().playing).toBe(true);
    song.close();
  });

  // While the story is still being read, its song must not be over before it.
  it("stays soft and goes round again for as long as the story is being read", () => {
    const page = browser();
    const song = storySong("a-song", "A song");
    song.reading(true);
    song.play();
    expect(page.player().loop).toBe(true);
    // Soft from the first moment, before the first line has been heard, and in every breath after it.
    expect(after(30_000, () => page.player().volume)).toBeCloseTo(STORY.underVoice);
    song.reading(false);
    expect(page.player().loop).toBe(false);
    expect(after(25_000, () => page.player().volume)).toBeCloseTo(STORY.loud);
    song.close();
  });

  it("tells the story when it is paused from the lock screen", () => {
    const page = browser();
    const song = storySong("a-song", "A song");
    let told = 0;
    const stopListening = song.onPausedOutside(() => told++);
    song.play();
    song.pause();
    expect(told).toBe(0);
    song.play();
    page.lockScreen.keys.get("pause")!();
    expect(told).toBe(1);
    stopListening();
    song.close();
  });

  it("is an ordinary song to the browser where its volume can be set, so that it can carry on in the background", () => {
    const page = browser();
    const song = storySong("a-song", "A song");
    song.play();
    expect(page.made.contexts).toBe(0);
    song.close();
  });

  it("on an iPhone asks to be heard behind other things, for as long as it plays", () => {
    const page = browser({ volumeCanBeSet: false });
    const song = storySong("a-song", "A song");
    song.play();
    expect(page.audioSession.type).toBe("playback");
    song.pause();
    expect(page.audioSession.type).toBe("auto");
    song.play();
    expect(page.audioSession.type).toBe("playback");
    song.close();
    expect(page.audioSession.type).toBe("auto");
  });

  it("can be paused from the lock screen, and then stays paused", () => {
    const page = browser();
    const song = storySong("a-song", "A song");
    song.play();
    expect(page.lockScreen.metadata?.title).toBe("A song");
    page.goOutOfSight();
    page.lockScreen.keys.get("pause")!();
    expect(page.player().paused).toBe(true);
    page.goOutOfSight(false);
    expect(page.player().paused).toBe(true);
    song.close();
    expect(page.lockScreen.metadata).toBeNull();
    expect(page.lockScreen.keys.size).toBe(0);
  });

  it("can be started again from the lock screen", () => {
    const page = browser();
    const song = storySong("a-song", "A song");
    song.play();
    page.goOutOfSight();
    page.lockScreen.keys.get("pause")!();
    page.lockScreen.keys.get("play")!();
    expect(page.player().paused).toBe(false);
    song.close();
  });
});

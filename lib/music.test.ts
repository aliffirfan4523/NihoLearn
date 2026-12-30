import { afterEach, describe, expect, it, vi } from "vitest";
import { songLevel, storySong, STORY, THEME } from "./music";

let speaking = false;
vi.mock("@/lib/audio", () => ({ voicePlaying: () => speaking }));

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
});

describe("the song of a story", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("stays soft after a line, and is loud again as soon as the song is asked for", () => {
    const gain = { value: 0, cancelScheduledValues() {}, setValueAtTime(to: number) { this.value = to; }, setTargetAtTime(to: number) { this.value = to; } };
    vi.stubGlobal("AudioContext", class {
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
    vi.stubGlobal("Audio", class {
      paused = true;
      ended = false;
      currentTime = 0;
      readyState = 1;
      addEventListener() {}
      removeAttribute() {}
      play() {
        this.paused = false;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
    });
    vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} });
    vi.stubGlobal("document", { hidden: false, addEventListener() {}, removeEventListener() {} });
    vi.useFakeTimers();
    const song = storySong("a-song");
    const listen = (ms: number) => {
      vi.advanceTimersByTime(ms);
      return gain.value;
    };

    song.play();
    expect(listen(200)).toBe(STORY.loud);
    speaking = true;
    expect(listen(200)).toBe(STORY.underVoice);
    speaking = false;
    expect(listen(5000)).toBe(STORY.underVoice);
    song.play();
    expect(listen(200)).toBe(STORY.loud);
    speaking = true;
    listen(200);
    speaking = false;
    expect(listen(19_000)).toBe(STORY.underVoice);
    expect(listen(1500)).toBe(STORY.loud);
    song.close();
  });
});

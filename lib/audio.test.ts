import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

class FakeAudio {
  static made: FakeAudio[] = [];
  static fails = false;
  volume = 1;
  playbackRate = 1;
  currentTime = 0;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public src: string) {
    FakeAudio.made.push(this);
  }
  pause() {}
  play() {
    return FakeAudio.fails ? Promise.reject(new Error("no sound")) : Promise.resolve();
  }
}

const settle = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  FakeAudio.made = [];
  FakeAudio.fails = false;
  vi.resetModules();
  // A browser with no Japanese voice, so lines come from the online stream.
  vi.stubGlobal("window", { addEventListener() {} });
  vi.stubGlobal("Audio", FakeAudio);
});
afterEach(() => vi.unstubAllGlobals());

describe("playJapaneseAudio, online stream", () => {
  it("plays at the speed it was asked for", async () => {
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("ねこ", { rate: 0.6 });
    expect(FakeAudio.made[0].playbackRate).toBe(0.6);
  });

  it("keeps normal speed when no speed is given", async () => {
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("ねこ");
    expect(FakeAudio.made[0].playbackRate).toBe(1);
  });

  it("reports once when both online voices fail", async () => {
    FakeAudio.fails = true;
    const { playJapaneseAudio } = await import("./audio");
    const onError = vi.fn();
    playJapaneseAudio("ねこ", { onError });
    await settle();
    FakeAudio.made.forEach((a) => a.onerror?.());
    await settle();
    expect(FakeAudio.made).toHaveLength(2);
    expect(onError).toHaveBeenCalledTimes(1);
  });
});

describe("stopJapaneseAudio", () => {
  it("silences the line and drops its end callback", async () => {
    const { playJapaneseAudio, stopJapaneseAudio } = await import("./audio");
    const onEnd = vi.fn();
    playJapaneseAudio("ねこ", { onEnd });
    const pause = vi.spyOn(FakeAudio.made[0], "pause");
    stopJapaneseAudio();
    FakeAudio.made[0].onended?.();
    expect(pause).toHaveBeenCalled();
    expect(onEnd).not.toHaveBeenCalled();
  });
});

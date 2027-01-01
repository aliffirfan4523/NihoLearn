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

/** Where a line is recorded. Nowhere, unless a test says so. */
let recorded: (who: string, text: string) => string | null = () => null;
const settle = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  FakeAudio.made = [];
  FakeAudio.fails = false;
  recorded = () => null;
  vi.resetModules();
  // A browser with no Japanese voice, so lines come from the online stream.
  vi.stubGlobal("window", { addEventListener() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  vi.doMock("@/lib/voices/recording", async (original) => ({ ...(await original<typeof import("@/lib/voices/recording")>()), findRecording: (who: string, text: string) => recorded(who, text) }));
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

describe("recordings", () => {
  it("come before any other voice, in the voice the learner picked", async () => {
    recorded = (who, text) => `/voices/${who}/${text}`;
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("ねこ");
    expect(FakeAudio.made.map((a) => a.src)).toEqual(["/voices/sora/ねこ"]);
  });

  it("are in someone's own voice when they speak, also when the learner picked the device", async () => {
    recorded = (who, text) => `/voices/${who}/${text}`;
    const { useStore } = await import("./store");
    useStore.setState({ voice: "device" });
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("おい。", { speaker: "kuroda" });
    playJapaneseAudio("ねこ");
    expect(FakeAudio.made.map((a) => a.src)).toEqual(["/voices/kuroda/おい。", "/api/tts?p=google&q=%E3%81%AD%E3%81%93"]);
  });

  it("of a story line are the story narrator's, whatever voice is picked", async () => {
    const { useStore } = await import("./store");
    useStore.setState({ voice: "device" });
    const { playJapaneseAudio } = await import("./audio");
    const { storyRecordingOf } = await import("./voices/recording");
    playJapaneseAudio("「こんにちは。」", { story: true });
    expect(FakeAudio.made.map((a) => a.src)).toEqual([storyRecordingOf("こんにちは。")]);
  });

  it("of a story line give way to the learner's voice when the narrator's file does not load", async () => {
    recorded = (who, text) => `/voices/${who}/${text}`;
    FakeAudio.fails = true;
    const { playJapaneseAudio } = await import("./audio");
    const { storyRecordingOf } = await import("./voices/recording");
    playJapaneseAudio("ねこ", { story: true, onError: () => {} });
    await settle();
    expect(FakeAudio.made.slice(0, 2).map((a) => a.src)).toEqual([storyRecordingOf("ねこ"), "/voices/sora/ねこ"]);
  });

  it("go by the word where two words are only stressed differently", async () => {
    recorded = (who, text) => `/voices/${who}/${text}`;
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("はし", { word: "箸" });
    playJapaneseAudio("あめ", { word: "雨" });
    expect(FakeAudio.made.map((a) => a.src)).toEqual(["/voices/sora/箸", "/voices/sora/あめ"]);
  });

  it("give way to the next voice when the file does not load", async () => {
    recorded = (who, text) => `/voices/${who}/${text}`;
    FakeAudio.fails = true;
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("ねこ", { onError: () => {} });
    await settle();
    expect(FakeAudio.made[1].src).toContain("/api/tts?p=google");
  });
});

/** An iPhone's player: it is at full volume whatever it is told. */
class PhoneAudio extends FakeAudio {
  constructor(src: string) {
    super(src);
    Object.defineProperty(this, "volume", { get: () => 1, set: () => {} });
  }
}

function webAudio() {
  const made = { contexts: 0, gains: [] as { gain: { value: number }; connect(): void }[], resumed: 0 };
  vi.stubGlobal("AudioContext", class {
    state = "suspended";
    destination = {};
    constructor() {
      made.contexts++;
    }
    createGain() {
      const node = { gain: { value: 1 }, connect() {} };
      made.gains.push(node);
      return node;
    }
    createMediaElementSource = () => ({ connect() {} });
    resume = () => {
      made.resumed++;
      return Promise.resolve();
    };
  });
  const audioSession = { type: "auto" };
  vi.stubGlobal("navigator", { audioSession });
  return { made, audioSession };
}

// Aliff: "also i want the volume customizable".
describe("how loud a voice is", () => {
  it("is what was asked for, and full when nothing was", async () => {
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("ねこ", { volume: 0.4 });
    expect(FakeAudio.made[0].volume).toBe(0.4);
    playJapaneseAudio("いぬ");
    expect(FakeAudio.made[1].volume).toBe(1);
  });

  it("can be changed while the line is heard", async () => {
    const { playJapaneseAudio, changeVoiceVolume } = await import("./audio");
    playJapaneseAudio("ねこ");
    changeVoiceVolume(0.2);
    expect(FakeAudio.made[0].volume).toBe(0.2);
  });

  it("goes through a gain node where the player's own cannot be set, as on an iPhone", async () => {
    const sound = webAudio();
    vi.stubGlobal("Audio", PhoneAudio);
    const { playJapaneseAudio, changeVoiceVolume, stopJapaneseAudio } = await import("./audio");
    const player = new Audio("") as HTMLAudioElement;
    playJapaneseAudio("ねこ", { volume: 0.4, player });
    expect(sound.made.gains[0].gain.value).toBe(0.4);
    expect(sound.made.resumed).toBe(1);
    // Heard behind other things, and with the silent switch on, as a voice from the player itself would be.
    expect(sound.audioSession.type).toBe("playback");
    // The same player keeps its gain node, also back at full volume.
    changeVoiceVolume(1);
    expect(sound.made.gains).toHaveLength(1);
    expect(sound.made.gains[0].gain.value).toBe(1);
    stopJapaneseAudio();
    expect(sound.audioSession.type).toBe("auto");
  });

  it("needs no gain node at full volume", async () => {
    const sound = webAudio();
    vi.stubGlobal("Audio", PhoneAudio);
    const { playJapaneseAudio } = await import("./audio");
    playJapaneseAudio("ねこ", { volume: 1 });
    expect(sound.made.contexts).toBe(0);
  });
});

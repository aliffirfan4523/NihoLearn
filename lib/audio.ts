// ─── High-Fidelity Japanese Audio Player Utility ─────────────────────────────
// Recordings made ahead of time come first (lib/voices): everyone on the street has a voice of
// their own, the stories have a narrator, and the learner picks one for the rest. Lines without a recording use SpeechSynthesis (with ja-JP voice auto-detection) and online fallback
// streaming (Google Japanese Studio Voice / Youdao JP Voice) with automatic text cleaning.

import { useStore } from "@/lib/store";
import type { Speaker, VoiceChoice } from "@/lib/voices/cast";
import { findRecording, storyRecordingOf, WORDS_APART } from "@/lib/voices/recording";

/**
 * Strips non-Japanese annotations, brackets, translation notes, and punctuation.
 * e.g. "本を読む (ほんをよむ)" -> "本を読む"
 *      "雨 / 飴" -> "雨"
 *      "と as in とり" -> "とり"
 */
export function cleanJapaneseText(raw: string): string {
  if (!raw) return "";

  // 1. Remove bracketed / parenthetical text: (something), （something）, [something]
  let text = raw.replace(/[\(\（\[][^\)\）\]]*[\)\）\]]/g, "").trim();

  // 2. If text contains slashes like "雨 / 飴", take the primary word
  if (text.includes("/")) {
    text = text.split("/")[0].trim();
  }

  // 3. Remove punctuation / symbols
  text = text.replace(/^[「『"'·・\s]+|[」』"'·・\s]+$/g, "").trim();

  // 4. Remove leading Latin phrases like "as in ", "like "
  text = text.replace(/^[a-zA-Z\s]+/, "").trim();

  return text || raw.trim();
}

/** Sent to the window when a sound could not be played and the caller gave no onError. */
export const NO_SOUND_EVENT = "niholearn:no-sound";

let activeAudioElement: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let lastPlayTimestamp = 0;
let lastPlayText = "";

// ── Autoplay-policy bridge ──────────────────────────────────────────────────
// Browsers block audio that starts before the first user gesture (games often
// auto-play on load). When that happens we park the play and flush it on the
// first pointer/key interaction.
let gestureRetry: (() => void) | null = null;

function flushGestureRetry() {
  const retry = gestureRetry;
  gestureRetry = null;
  retry?.();
}

if (typeof window !== "undefined") {
  const opts = { capture: true } as AddEventListenerOptions;
  window.addEventListener("pointerdown", flushGestureRetry, opts);
  window.addEventListener("keydown", flushGestureRetry, opts);
}

// ── How loud ────────────────────────────────────────────────────────────────
const claims = new Set<string>();

/**
 * An iPhone silences sound that goes through a gain node when the page is out of sight or the silent switch is on,
 * unless the page says that sound is what it is for. A sound from a player itself needs no such word, and other
 * browsers have no such thing.
 */
export function claimSound(who: "song" | "voice", claim: boolean): void {
  if (claim) claims.add(who);
  else claims.delete(who);
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = claims.size ? "playback" : "auto";
}

let gains: { context: AudioContext; of: WeakMap<HTMLAudioElement, GainNode> } | null = null;

/** Sets how loud a voice is, on an iPhone too. */
export function setAudioVolume(audio: HTMLAudioElement, volume: number) {
  let gain = gains?.of.get(audio);
  if (!gain) {
    audio.volume = volume;
    // An iPhone's player stays at full volume, so there a quieter voice goes through a gain node.
    if (audio.volume === volume || typeof AudioContext === "undefined") return;
    gains ??= { context: new AudioContext(), of: new WeakMap() };
    gain = gains.context.createGain();
    gain.connect(gains.context.destination);
    gains.context.createMediaElementSource(audio).connect(gain);
    gains.of.set(audio, gain);
  }
  claimSound("voice", true);
  if (gains!.context.state !== "running") void gains!.context.resume().catch(() => {});
  gain.gain.value = volume;
}

/** Turns whoever is being heard up or down. */
export function changeVoiceVolume(volume: number): void {
  if (activeAudioElement) setAudioVolume(activeAudioElement, volume);
}

/** Whether someone is being heard just now. */
export function voicePlaying(): boolean {
  return Boolean(activeUtterance) || Boolean(activeAudioElement && !activeAudioElement.paused && !activeAudioElement.ended);
}

/** Plays a sound that is not speech, such as a meow, in place of whoever was talking. */
export function playSound(src: string): void {
  if (typeof window === "undefined") return;
  stopJapaneseAudio();
  const audio = new Audio(src);
  activeAudioElement = audio;
  // Without a sound there is still the word on the screen.
  audio.play().catch(() => {});
}

/** Stops whatever is playing. Its onEnd callback will not run. */
export function stopJapaneseAudio(): void {
  gestureRetry = null;
  lastPlayText = "";
  const audio = activeAudioElement;
  activeAudioElement = null;
  audio?.pause();
  if (typeof navigator !== "undefined") claimSound("voice", false);
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    activeUtterance = null;
    window.speechSynthesis.cancel();
  }
}

/**
 * Plays clean Japanese pronunciation with multi-tier fallback and duplicate prevention.
 */
export interface PlayOptions {
  rate?: number;
  onEnd?: () => void;
  onError?: () => void;
  /** Who says it, when it is someone on the street. */
  speaker?: Speaker;
  /** A line of a story, which its narrator reads. The voice in the settings is the second choice. */
  story?: boolean;
  /** The word that `text` is the reading of, for words that are read alike but stressed differently. */
  word?: string;
  /**
   * The player to use, for lines that follow one another by themselves: an iPhone lets a player
   * that a tap once started carry on, and refuses a new one.
   */
  player?: HTMLAudioElement;
  /** A voice to try out, instead of the one in the settings. */
  voice?: VoiceChoice;
  /** From 0 to 1. Full unless said otherwise. */
  volume?: number;
}

export function playJapaneseAudio(
  text: string,
  options?: PlayOptions
): void {
  if (typeof window === "undefined") return;

  const cleanText = cleanJapaneseText(text);
  if (!cleanText) return;

  // Debounce guard: prevent duplicate simultaneous audio triggers within 350ms for same word
  const now = Date.now();
  if (cleanText === lastPlayText && now - lastPlayTimestamp < 350) {
    return;
  }
  lastPlayTimestamp = now;
  lastPlayText = cleanText;

  // 1. Stop any currently playing audio stream immediately
  activeUtterance = null;
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {}
    activeAudioElement = null;
  }

  // 2. Helper to play the first of these files that works.
  const playFrom = (sources: string[], otherwise: () => void) => {
    const [source, ...rest] = sources;
    if (!source) {
      activeAudioElement = null;
      otherwise();
      return;
    }

    const audio = options?.player ?? new Audio();
    audio.src = source;
    activeAudioElement = audio;
    setAudioVolume(audio, options?.volume ?? 1);
    audio.playbackRate = options?.rate ?? 1;

    // A failed stream both fires onerror and rejects play(), so react once.
    // A newer line, or a stop, also makes this one no longer active.
    const tryNext = () => {
      if (activeAudioElement === audio) playFrom(rest, otherwise);
    };

    audio.onended = () => {
      if (activeAudioElement !== audio) return;
      activeAudioElement = null;
      options?.onEnd?.();
    };
    audio.onerror = tryNext;
    audio.play().catch((err) => {
      if (activeAudioElement !== audio) return;
      if (err?.name === "NotAllowedError") {
        // Autoplay policy: no user gesture yet. Park the audio; the bridge
        // above replays it on the first interaction.
        activeAudioElement = null;
        gestureRetry = () => playJapaneseAudio(cleanText, options);
        return;
      }
      tryNext();
    });
  };

  // High-quality online Japanese TTS. Both providers are streamed through our /api/tts proxy
  // (same-origin) to avoid browser-side referer/extension blocks on the raw endpoints.
  const playOnlineStream = () =>
    playFrom(["google", "youdao"].map((provider) => `/api/tts?p=${provider}&q=${encodeURIComponent(cleanText)}`), () => {
      if (options?.onError) options.onError();
      else window.dispatchEvent(new Event(NO_SOUND_EVENT));
    });

  // 3. The voice of the device or, without a Japanese one, the online stream.
  const playDeviceVoice = () => {
    // Try Web Speech API (SpeechSynthesis) first if a Japanese voice is installed
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();

        const voices = window.speechSynthesis.getVoices();
        const jaVoice = voices.find(
          (v) =>
            v.lang.toLowerCase().includes("ja") ||
            v.lang.toLowerCase().includes("jp") ||
            v.name.toLowerCase().includes("japanese") ||
            v.name.toLowerCase().includes("kyoko") ||
            v.name.toLowerCase().includes("otoya") ||
            v.name.toLowerCase().includes("ayumi") ||
            v.name.toLowerCase().includes("haruka")
        );

        // If a native Japanese voice is available on device, use it
        if (jaVoice) {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.voice = jaVoice;
          utterance.lang = "ja-JP";
          utterance.rate = options?.rate ?? 0.85;
          utterance.volume = options?.volume ?? 1;

          activeUtterance = utterance;

          let hasStarted = false;
          let hasEnded = false;

          // Watchdog: speechSynthesis can be blocked by autoplay policy or stall
          // silently (no error event). If it never starts, fall to the online stream.
          const watchdog = setTimeout(() => {
            if (hasStarted || hasEnded || activeUtterance !== utterance) return;
            activeUtterance = null;
            try {
              window.speechSynthesis.cancel();
            } catch {}
            playOnlineStream();
          }, 900);

          const clearWatchdog = () => clearTimeout(watchdog);

          utterance.onstart = () => {
            hasStarted = true;
            clearWatchdog();
          };

          utterance.onend = () => {
            hasEnded = true;
            clearWatchdog();
            if (activeUtterance !== utterance) return;
            activeUtterance = null;
            options?.onEnd?.();
          };

          utterance.onerror = (e) => {
            clearWatchdog();
            // Ignore cancelled or interrupted events (happens when user clicks again)
            if (e.error === "canceled" || e.error === "interrupted") {
              return;
            }
            if (!hasStarted && !hasEnded && activeUtterance === utterance) {
              activeUtterance = null;
              playOnlineStream();
            }
          };

          window.speechSynthesis.speak(utterance);
          return;
        }
      } catch (err) {
        console.warn("SpeechSynthesis error:", err);
      }
    }

    // If no Japanese voice is found on the client OS, use online streaming TTS
    playOnlineStream();
  };

  // 4. A recording, if there is one.
  const voice = options?.voice ?? useStore.getState().voice;
  const who = options?.speaker ?? (voice === "device" ? null : voice);
  const line = options?.word && WORDS_APART.has(options.word) ? options.word : cleanText;
  const recordings = [options?.story ? storyRecordingOf(cleanText) : null, who ? findRecording(who, line) : null].filter((file) => file !== null);
  if (!recordings.length) return playDeviceVoice();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  playFrom(recordings, playDeviceVoice);
}

// The theme song on the street (scripts/music/theme.py makes it). It plays quietly, gets much quieter while anyone
// speaks, and is silent while the microphone listens or the page is out of sight.
import { voicePlaying } from "@/lib/audio";

const FILE = "/music/theme.mp3";
/** The file repeats a second of the song on each side, so the loop never touches what an mp3 adds at its ends. */
const LOOP_FROM = 1;
const LOOP_LENGTH = (24 * 4 * 60) / 72;
const LOUD = 0.3;
const UNDER_VOICE = 0.06;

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

/** Starts the music, at once or on the first tap or key if the browser wants one. Returns the way to stop it. */
export function startTheme(): () => void {
  if (typeof AudioContext === "undefined") return () => {};
  const context = new AudioContext();
  const volume = context.createGain();
  volume.gain.value = 0;
  volume.connect(context.destination);
  let stopped = false;
  let target = -1;

  const follow = () => {
    const next = holds > 0 ? 0 : voicePlaying() ? UNDER_VOICE : LOUD;
    if (next === target || context.state !== "running") return;
    // Out of a voice's way at once, and back gently. Silence for the microphone cannot wait.
    volume.gain.cancelScheduledValues(context.currentTime);
    if (next === 0) volume.gain.setValueAtTime(0, context.currentTime);
    else volume.gain.setTargetAtTime(next, context.currentTime, next < target ? 0.08 : 0.6);
    target = next;
  };
  const wake = () => {
    if (!stopped && !document.hidden && context.state !== "running") void context.resume().catch(() => {});
  };
  const sight = () => {
    if (document.hidden) void context.suspend().catch(() => {});
    else wake();
  };
  const gestures = ["pointerup", "keydown"] as const;
  for (const gesture of gestures) window.addEventListener(gesture, wake, { capture: true });
  document.addEventListener("visibilitychange", sight);
  const watch = setInterval(follow, 150);
  wake();

  fetch(FILE)
    .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(response.status)))
    .then((bytes) => context.decodeAudioData(bytes))
    .then((buffer) => {
      if (stopped) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = LOOP_FROM;
      source.loopEnd = LOOP_FROM + LOOP_LENGTH;
      source.connect(volume);
      source.start(0, LOOP_FROM);
    })
    // No music is not worth a message.
    .catch(() => {});

  return () => {
    stopped = true;
    clearInterval(watch);
    for (const gesture of gestures) window.removeEventListener(gesture, wake, { capture: true });
    document.removeEventListener("visibilitychange", sight);
    void context.close().catch(() => {});
  };
}

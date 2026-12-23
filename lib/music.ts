// The theme song on the street, mixed by Aliff. It plays quietly, gets much quieter while anyone speaks, and is
// silent while the microphone listens or the page is out of sight.
import { voicePlaying } from "@/lib/audio";

/** It fades out at the end, so it can simply start again. Browsers keep it for a while: a new mix needs a new name. */
const FILE = "/music/theme.mp3";
const LOUD = 0.21;
const UNDER_VOICE = 0.045;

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
  // Played as it arrives, not unpacked into memory first: the song is long. The gain node, unlike the element's own
  // volume, also works on iPhones.
  const song = new Audio();
  song.loop = true;
  song.preload = "none";
  context.createMediaElementSource(song).connect(volume);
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
    if (stopped || document.hidden) return;
    if (context.state !== "running") void context.resume().catch(() => {});
    // Refused until there has been a tap or a key, and then the next one tries again.
    if (song.src && song.paused) void song.play().catch(() => {});
  };
  const sight = () => {
    if (!document.hidden) return wake();
    song.pause();
    void context.suspend().catch(() => {});
  };
  // The page comes first.
  const load = () => {
    song.src = FILE;
    wake();
  };
  const gestures = ["pointerup", "keydown"] as const;
  for (const gesture of gestures) window.addEventListener(gesture, wake, { capture: true });
  document.addEventListener("visibilitychange", sight);
  const watch = setInterval(follow, 150);
  if (document.readyState === "complete") load();
  else window.addEventListener("load", load, { once: true });

  return () => {
    stopped = true;
    clearInterval(watch);
    for (const gesture of gestures) window.removeEventListener(gesture, wake, { capture: true });
    window.removeEventListener("load", load);
    document.removeEventListener("visibilitychange", sight);
    song.pause();
    song.removeAttribute("src");
    void context.close().catch(() => {});
  };
}

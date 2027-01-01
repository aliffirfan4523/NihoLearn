// The player of a story that is read in one take: see performances.ts.
import { claimSound, setAudioVolume } from "@/lib/audio";

export interface Listener {
  /** Seconds into the recording, a few times a second. */
  time: (seconds: number) => void;
  /** It came to the end it was given. */
  end: () => void;
  /** Something outside the page stopped it: a call, headphones, the browser. */
  stopped: () => void;
  failed: () => void;
}

export function openTake(src: string) {
  const audio = new Audio();
  audio.preload = "none";
  let listener: Listener | null = null;
  let until = Infinity;
  /** Where to start once it has begun to arrive. */
  let from: number | null = null;

  const done = () => {
    const was = listener;
    stop();
    was?.end();
  };
  function stop() {
    listener = null;
    audio.pause();
    claimSound("voice", false);
  }
  audio.addEventListener("loadedmetadata", () => {
    if (from !== null) audio.currentTime = from;
    from = null;
  });
  audio.addEventListener("timeupdate", () => {
    if (!listener || from !== null) return;
    if (audio.currentTime >= until) return done();
    listener.time(audio.currentTime);
  });
  audio.addEventListener("ended", done);
  audio.addEventListener("pause", () => {
    // A pause of our own has let go of its listener first, and a newer start is playing again.
    if (!listener || !audio.paused || audio.ended) return;
    const was = listener;
    stop();
    was.stopped();
  });
  const fail = () => {
    const was = listener;
    if (!was) return;
    stop();
    // The next try asks for the file again.
    audio.removeAttribute("src");
    was.failed();
  };
  audio.addEventListener("error", fail);

  return {
    /** Plays from `at` seconds, and to `end` if one is given. */
    play(at: number, volume: number, next: Listener, end = Infinity) {
      listener = next;
      until = end;
      claimSound("voice", true);
      if (!audio.getAttribute("src")) audio.src = src;
      if (audio.readyState > 0) audio.currentTime = at;
      else from = at;
      setAudioVolume(audio, volume);
      audio.play().catch((error) => {
        // Stopped or started again before it had begun is not a failure.
        if (error?.name !== "AbortError") fail();
      });
    },
    volume(volume: number) {
      setAudioVolume(audio, volume);
    },
    pause: stop,
  };
}
export type Take = ReturnType<typeof openTake>;

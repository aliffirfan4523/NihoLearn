"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { NO_SOUND_EVENT } from "@/lib/audio";

function watchConnection(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** A bar that says when the learner is offline, or when a sound could not be played. */
export function ConnectionNotice({ soundOnly = false }: { soundOnly?: boolean }) {
  const connected = useSyncExternalStore(watchConnection, () => navigator.onLine, () => true);
  const online = connected || soundOnly;
  const [noSound, setNoSound] = useState(false);

  useEffect(() => {
    const show = () => setNoSound(true);
    window.addEventListener(NO_SOUND_EVENT, show);
    return () => window.removeEventListener(NO_SOUND_EVENT, show);
  }, []);

  const message = !online
    ? "You are offline. Keep writing: your answers are saved on this device and sent when you reconnect."
    : noSound
      ? "We could not play that sound. Check your connection, then try it again."
      : null;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mb-[84px] flex justify-center px-3 playing:top-2 playing:bottom-auto playing:mb-0 lg:mb-5">
      {message && (
        <div className="pointer-events-auto flex max-w-[560px] items-center gap-3 px bg-cocoa px-4 py-3 text-on-cocoa">
          <p>{message}</p>
          {online && (
            <button type="button" onClick={() => setNoSound(false)} className="min-h-11 shrink-0 px-2 font-bold underline underline-offset-4">
              Close
            </button>
          )}
        </div>
      )}
    </div>
  );
}

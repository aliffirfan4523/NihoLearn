"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// The parts of YouTube's player API used here. https://developers.google.com/youtube/iframe_api_reference
interface Player {
  getCurrentTime(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  pauseVideo(): void;
  destroy(): void;
}

declare global {
  interface Window {
    YT?: { Player?: new (element: HTMLElement, options: object) => Player };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const SCRIPT = "https://www.youtube.com/iframe_api";
let api: Promise<void> | null = null;

function loadApi() {
  api ??= new Promise<void>((resolve, reject) => {
    if (window.YT?.Player) return resolve();
    window.onYouTubeIframeAPIReady = () => resolve();
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onerror = () => {
      script.remove();
      api = null;
      reject(new Error("YouTube did not load"));
    };
    document.head.append(script);
  });
  return api;
}

/** YouTube's own player in the element given `holder`, telling where the video is. */
export function useYouTube(videoId: string, title: string, onTime: (seconds: number) => void) {
  const holder = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let gone = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    let made: Player | undefined;
    loadApi().then(
      () => {
        if (gone || !holder.current) return;
        // The API replaces the element it is given, so it gets one React does not manage.
        const element = document.createElement("div");
        holder.current.replaceChildren(element);
        made = new window.YT!.Player!(element, {
          videoId,
          host: "https://www.youtube-nocookie.com",
          playerVars: { playsinline: 1, rel: 0, hl: "en" },
          events: {
            onReady: () => {
              if (gone) return;
              player.current = made!;
              holder.current?.querySelector("iframe")?.setAttribute("title", title);
              setReady(true);
              timer = setInterval(() => onTime(made!.getCurrentTime()), 250);
            },
            onError: () => setFailed(true),
          },
        });
      },
      () => !gone && setFailed(true)
    );
    return () => {
      gone = true;
      clearInterval(timer);
      player.current = null;
      made?.destroy();
    };
  }, [videoId, title, onTime]);

  const pause = useCallback(() => player.current?.pauseVideo(), []);
  const playFrom = useCallback(
    (seconds: number) => {
      player.current?.seekTo(seconds, true);
      player.current?.playVideo();
      onTime(seconds);
    },
    [onTime]
  );

  return { holder, ready, failed, pause, playFrom };
}

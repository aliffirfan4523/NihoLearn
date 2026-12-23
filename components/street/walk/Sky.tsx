"use client";

import { useSyncExternalStore } from "react";
import { skyOf, TIME_WORDS, WEATHER_WORDS, type Sky, type Time, type Weather } from "@/lib/street/sky";
import "@/components/street/walk/sky.css";

const subscribe = (changed: () => void) => {
  const timer = setInterval(changed, 30_000);
  return () => clearInterval(timer);
};
const read = () => Object.values(skyOf(new Date())).join(" ");

/** The time and weather now. Nothing until the browser has its say, because the server does not know the learner's clock. */
export function useSky(): Sky | null {
  const key = useSyncExternalStore(subscribe, read, () => null);
  if (!key) return null;
  const [time, weather] = key.split(" ") as [Time, Weather];
  return { time, weather };
}

/** Over the picture and under the buttons: the dusk, and what is falling. */
export function SkyLayer({ weather }: { weather: Weather | null }) {
  return (
    <div aria-hidden className="sky-layer">
      <div className="sky-shade" />
      {(weather === "rain" || weather === "snow") && <div data-testid="falling" className={`sky-${weather}`} />}
    </div>
  );
}

const ICONS: Record<Weather | "moon", [string, string][]> = {
  sunny: [["#FF7F5C", "M4 2h4v1h1v1h1v4H9v1H8v1H4V9H3V8H2V4h1V3h1z"]],
  moon: [["#FFB938", "M5 1h4v1H7v1H6v1H5v4h1v1h1v1h3v1H9v1H5v-1H3V9H2V4h1V3h1V2h1z"]],
  cloudy: [["#A98BEB", "M4 4h4v1h2v1h1v3h-1v1H2V9H1V7h1V6h2z"]],
  rain: [["#A98BEB", "M4 1h4v1h2v1h1v3H1V4h1V3h2z"], ["#4F7BD9", "M3 7h1v2H3zM6 8h1v2H6zM9 7h1v2H9zM2 10h1v1H2zM5 11h1v1H5zM8 10h1v1H8z"]],
  snow: [["#4F7BD9", "M5 1h2v3h1V3h2v2H9v1h2v1H9v1h1v2H8V8H7v3H5V8H4v1H2V7h1V6H1V5h2V3h2v1h0z"]],
};

/** What the sky is, in Japanese. A press says it. */
export function SkyChip({ sky: { time, weather }, say }: { sky: Sky; say: () => void }) {
  const [when, what] = [TIME_WORDS[time], WEATHER_WORDS[weather]];
  return (
    <button type="button" onClick={say} data-sky aria-label={`${what.kana}, ${what.romaji}: it is ${when.english} and ${what.english}. Say it in Japanese.`} className="px-key flex h-11 items-center gap-1.5 bg-sheet px-2 pb-1 text-ink">
      <svg aria-hidden viewBox="0 0 12 12" shapeRendering="crispEdges" className="size-6 shrink-0">
        {ICONS[weather === "sunny" && time === "night" ? "moon" : weather].map(([fill, d]) => <path key={fill} fill={fill} d={d} />)}
      </svg>
      <span lang="ja" className="font-kana text-[15px] leading-none font-semibold whitespace-nowrap">{what.kana}</span>
    </button>
  );
}

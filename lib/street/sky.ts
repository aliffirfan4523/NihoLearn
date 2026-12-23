/** The time of day in town follows the learner's own clock. The weather is made up: no place or forecast is asked for. */

export type Time = "morning" | "day" | "evening" | "night";
export type Weather = "sunny" | "cloudy" | "rain" | "snow";
export interface Sky { time: Time; weather: Weather }

export const timeOf = (now: Date): Time => {
  const hour = now.getHours();
  return hour >= 5 && hour < 10 ? "morning" : hour >= 10 && hour < 17 ? "day" : hour >= 17 && hour < 19 ? "evening" : "night";
};

/** How often each weather comes, out of 20, by the season in Japan. */
type Odds = [Weather, number][];
const WINTER: Odds = [["sunny", 9], ["cloudy", 5], ["rain", 2], ["snow", 4]];
const RAINY_SEASON: Odds = [["sunny", 5], ["cloudy", 6], ["rain", 9]];
const REST: Odds = [["sunny", 11], ["cloudy", 5], ["rain", 4]];

/** The same for everyone at the same hour, and it changes at most every three hours. */
export function weatherOf(now: Date): Weather {
  const month = now.getMonth() + 1;
  const odds = month === 12 || month <= 2 ? WINTER : month === 6 ? RAINY_SEASON : REST;
  let hash = 2166136261;
  for (const part of `${now.getFullYear()}-${month}-${now.getDate()}-${Math.floor(now.getHours() / 3)}`) hash = Math.imul(hash ^ part.charCodeAt(0), 16777619);
  let left = ((hash >>> 0) >>> 7) % 20;
  return odds.find(([, share]) => (left -= share) < 0)![0];
}

/** Whether "nice weather today" would be true. */
export const niceDay = ({ time, weather }: Sky) => weather === "sunny" && (time === "morning" || time === "day");
export const skyOf = (now: Date): Sky => ({ time: timeOf(now), weather: weatherOf(now) });

export interface Word { kana: string; romaji: string; english: string }
export const TIME_WORDS: Record<Time, Word> = {
  morning: { kana: "あさ", romaji: "asa", english: "morning" },
  day: { kana: "ひる", romaji: "hiru", english: "daytime" },
  evening: { kana: "ゆうがた", romaji: "yuugata", english: "evening" },
  night: { kana: "よる", romaji: "yoru", english: "night" },
};
export const WEATHER_WORDS: Record<Weather, Word> = {
  sunny: { kana: "はれ", romaji: "hare", english: "sunny" },
  cloudy: { kana: "くもり", romaji: "kumori", english: "cloudy" },
  rain: { kana: "あめ", romaji: "ame", english: "rain" },
  snow: { kana: "ゆき", romaji: "yuki", english: "snow" },
};

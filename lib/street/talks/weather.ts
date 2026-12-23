import type { TalkLine } from "@/lib/street/neighbours";
import type { Sky, Time, Weather } from "@/lib/street/sky";
import { readTalks } from "./read";

/**
 * What the people outside say about the sky: one line about the weather, then one about the time of day.
 * The replies that do not fit talk about another sky. Written by Claude, so the Japanese needs a fluent speaker's check.
 */
const POLITE: Record<Weather | Time, string> = {
  sunny: `いい てんきです_ね。 = Nice weather, isn't it?
+ ええ、きもちが いい_です_ね。 = Yes, it feels lovely.
- ええ、よく ふります_ね。 = Yes, it's really coming down.
- ええ、ゆき_が きれい_です_ね。 = Yes, the snow is pretty.`,
  cloudy: `きょう_は くもりです_ね。 = It's cloudy today, isn't it?
+ ええ、そら_が しろい_です_ね。 = Yes, the sky is white.
- ええ、いい はれ_です_ね。 = Yes, it's nice and sunny.
- ええ、ゆき_が きれい_です_ね。 = Yes, the snow is pretty.`,
  rain: `よく ふります_ね。 = It's really coming down, isn't it?
+ ええ、かさ_が いります_ね。 = Yes, you need an umbrella.
- ええ、いい てんき_です_ね。 = Yes, nice weather.
- ええ、あつい_です_ね。 = Yes, it's hot.`,
  snow: `ゆきです_ね。さむい_です_ね。 = Snow! It's cold, isn't it?
+ ええ、とても さむい_です。 = Yes, very cold.
- ええ、とても あつい_です。 = Yes, very hot.
- ええ、いい はれ_です_ね。 = Yes, it's nice and sunny.`,
  morning: `おはよう ございます。はやい_です_ね。 = Good morning. You're up early.
+ おはよう ございます。 = Good morning.
- おやすみなさい。 = Good night.
- こんばんは。 = Good evening.`,
  day: `こんにちは。おひる_は たべました_か。 = Hello. Have you had lunch?
+ はい、たべました。 = Yes, I have.
- おやすみなさい。 = Good night.
- いいえ、まだ あさ_です。 = No, it's still morning.`,
  evening: `もう ゆうがたです_ね。 = It's evening already.
+ ええ、はやい_です_ね。 = Yes, that went fast.
- ええ、まだ あさ_です_ね。 = Yes, it's still morning.
- おはよう ございます。 = Good morning.`,
  night: `こんばんは。おそい_です_ね。 = Good evening. You're out late.
+ はい、もう かえります。 = Yes, I'm going home now.
- おはよう ございます。 = Good morning.
- ええ、いい あさ_です_ね。 = Yes, it's a lovely morning.`,
};

const CASUAL: Record<Weather | Time, string> = {
  sunny: `いい てんきだ_ね！ = Great weather!
+ うん、きもちいい_ね！ = Yeah, it feels great!
- うん、すごい あめ_だ_ね。 = Yeah, what heavy rain.
- うん、ゆき_が きれい_だ_ね。 = Yeah, the snow is pretty.`,
  cloudy: `きょう_は くもりだ_ね。 = Cloudy today, huh.
+ うん、そら_が しろい_ね。 = Yeah, the sky's all white.
- うん、いい はれ_だ_ね。 = Yeah, nice and sunny.
- うん、ゆき_が きれい_だ_ね。 = Yeah, the snow is pretty.`,
  rain: `あめだ_ね。かさ、ある？ = It's raining. Got an umbrella?
+ うん、ある_よ。 = Yeah, I do.
- ううん、いい はれ_だ_よ。 = No, it's nice and sunny.
- うん、たべる_よ。 = Yeah, I'll eat it.`,
  snow: `ゆきだ_よ！さむい_ね！ = It's snowing! So cold!
+ うん、すごく さむい_ね！ = Yeah, freezing!
- うん、すごく あつい_ね！ = Yeah, so hot!
- うん、いい はれ_だ_ね。 = Yeah, nice and sunny.`,
  morning: `おはよう！はやい_ね。 = Morning! You're up early.
+ おはよう！ = Morning!
- おやすみ！ = Good night!
- こんばんは。 = Good evening.`,
  day: `ねえ、おひる たべた？ = Hey, had lunch?
+ うん、たべた_よ。 = Yeah, I have.
- おやすみ！ = Good night!
- ううん、まだ あさ_だ_よ。 = No, it's still morning.`,
  evening: `もう ゆうがただ_ね。 = Evening already.
+ うん、はやい_ね。 = Yeah, that went fast.
- うん、まだ あさ_だ_ね。 = Yeah, still morning.
- おはよう！ = Good morning!`,
  night: `こんばんは。おそい_ね。 = Evening. You're out late.
+ うん、もう かえる_よ。 = Yeah, I'm heading home.
- おはよう！ = Good morning!
- うん、いい あさ_だ_ね。 = Yeah, lovely morning.`,
};

const line = (source: string): TalkLine => readTalks(`# 0 | The sky\n${source}`)[0].lines[0];

export const skyTalk = ({ weather, time }: Sky, casual: boolean): TalkLine[] => [weather, time].map((key) => line((casual ? CASUAL : POLITE)[key]));

/** Every sky line someone can say, for the recordings. */
export const SKY_LINES = [POLITE, CASUAL].flatMap((all) => Object.values(all).map((source) => line(source).text.japanese));

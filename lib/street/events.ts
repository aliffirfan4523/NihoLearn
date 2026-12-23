import { readTalks } from "@/lib/street/talks/read";
import type { TalkLine } from "@/lib/street/neighbours";
import type { TownspersonId } from "@/lib/street/townsfolk";

/**
 * The year in Japan: what is on, when, and what there is to say and write. Each event has someone from the town who
 * stands out on the street for it. Written by Claude, so the Japanese needs a fluent speaker's check.
 * The talks are written as in lib/street/talks/read.ts.
 */

export type EventId =
  | "new-year" | "setsubun" | "valentine" | "hinamatsuri" | "hanami" | "kodomo" | "ajisai"
  | "tanabata" | "matsuri" | "tsukimi" | "halloween" | "momiji" | "christmas" | "omisoka";

/** Month and day, both from 1. */
type Day = [month: number, day: number];

export interface EventWord { word: string; romaji: string; meaning: string; note: string }

export interface YearEvent {
  id: EventId;
  sign: string;
  romaji: string;
  meaning: string;
  /** When it is, in words. */
  when: string;
  about: string;
  /** First and last day, or the day of the autumn moon, which moves. */
  from: Day | "moon";
  to: Day | "moon";
  host: TownspersonId;
  /** Written letter by letter for the stamp. */
  write: { word: string; romaji: string; meaning: string };
  words: [EventWord, EventWord, EventWord];
  talk: string;
}

/** 十五夜, the night for moon viewing, by year (from the Japanese calendar). */
const FULL_MOON: Record<number, Day> = { 2026: [9, 25], 2027: [9, 15], 2028: [10, 3], 2029: [9, 22], 2030: [9, 12], 2031: [10, 1], 2032: [9, 19] };
/** How many days before the moon night its event starts. */
const BEFORE_MOON = 6;

const word = (word: string, romaji: string, meaning: string, note: string): EventWord => ({ word, romaji, meaning, note });

export const EVENTS: YearEvent[] = [
  {
    id: "new-year", sign: "おしょうがつ", romaji: "oshougatsu", meaning: "New Year", when: "1 to 7 January", from: [1, 1], to: [1, 7], host: "miko",
    about: "The biggest holiday of the year. People visit a shrine, eat special food and draw a paper fortune.",
    write: { word: "もち", romaji: "mochi", meaning: "rice cake" },
    words: [
      word("はつもうで", "hatsumoude", "first shrine visit", "The first visit of the year, to wish for good things."),
      word("おせち", "osechi", "New Year food", "Food in stacked boxes. Each dish stands for a wish."),
      word("おとしだま", "otoshidama", "New Year money", "Children get it in small envelopes."),
    ],
    talk: `
# 0 | New Year
あけまして おめでとう ございます。 = Happy New Year.
+ おめでとう ございます。 = Happy New Year.
- おやすみなさい。 = Good night.
- ごちそうさまでした。 = Said after eating.
ことし_も よろしく おねがいします。 = I look forward to another year with you.
+ こちらこそ よろしく おねがいします。 = Same here.
- ことし_は きのう_です。 = This year is yesterday.
- いってきます。 = I'm off.
おもち_は すき_です_か。 = Do you like rice cakes?
* はい、だいすき_です。 = Yes, I love them. > よく かんで たべて_ね。 = Chew them well.
* まだ たべた こと_が ありません。 = I have never had any. > ぜひ たべて みて ください。 = Do try some.`,
  },
  {
    id: "setsubun", sign: "せつぶん", romaji: "setsubun", meaning: "Bean throwing", when: "early February", from: [2, 1], to: [2, 3], host: "teacher",
    about: "The day before spring begins. People throw beans to chase bad luck out of the house.",
    write: { word: "まめ", romaji: "mame", meaning: "beans" },
    words: [
      word("おに", "oni", "ogre", "Someone wears an ogre mask and everyone throws beans at them."),
      word("まめまき", "mamemaki", "bean throwing", "Roasted soya beans."),
      word("えほうまき", "ehoumaki", "lucky long roll", "Eaten in silence, facing the lucky direction of the year."),
    ],
    talk: `
# 0 | Bean throwing
まめ_を どうぞ。 = Here are your beans.
+ ありがとう ございます。 = Thank you very much.
- おやすみなさい。 = Good night.
- ただいま。 = I'm home.
なんと いって なげます_か。 = What do you say as you throw?
+ おに_は そと、ふく_は うち！ = Out with the ogres, in with luck!
- おに_は うち、ふく_は そと！ = In with the ogres, out with luck!
- いただきます。 = Said before eating.
まめ_は いくつ たべます_か。 = How many beans will you eat?
* としの かず_だけ たべます。 = As many as my age. > それ_が きまり_です_ね。 = That is the custom.
* たくさん たべます。 = I'll eat lots. > おなか_を こわさない_で_ね。 = Don't upset your stomach.`,
  },
  {
    id: "valentine", sign: "バレンタイン", romaji: "barentain", meaning: "Valentine's Day", when: "10 to 14 February", from: [2, 10], to: [2, 14], host: "nakamura",
    about: "In Japan people often give chocolate, to someone they like and also to friends and workmates.",
    write: { word: "あい", romaji: "ai", meaning: "love" },
    words: [
      word("チョコレート", "chokoreeto", "chocolate", "The usual present on this day."),
      word("ぎりチョコ", "girichoko", "duty chocolate", "A small one for workmates."),
      word("ホワイトデー", "howaito dee", "White Day", "A month later, on 14 March, people give something back."),
    ],
    talk: `
# 0 | Valentine's Day
チョコ_を つくりました。どうぞ。 = I made chocolate. Here you are.
+ わあ、ありがとう ございます。 = Oh, thank you very much.
- わあ、さようなら。 = Oh, goodbye.
- おだいじに。 = Get well soon.
あまい もの_は すき_です_か。 = Do you like sweet things?
* はい、だいすき_です。 = Yes, I love them. > よかった_です。 = I'm glad.
* すこし だけ すき_です。 = Only a little. > じゃ、すこし だけ どうぞ。 = Then have just a little.
ホワイトデー、たのしみ_に して います。 = I'm looking forward to White Day.
+ はい、おかえし_を します。 = Yes, I'll give something back.
- はい、ねます。 = Yes, I'll sleep.
- はい、なくします。 = Yes, I'll lose it.`,
  },
  {
    id: "hinamatsuri", sign: "ひなまつり", romaji: "hinamatsuri", meaning: "Doll Festival", when: "1 to 3 March", from: [3, 1], to: [3, 3], host: "fujita",
    about: "A day to wish girls good health. Families set out dolls dressed like an old royal court.",
    write: { word: "はな", romaji: "hana", meaning: "flower" },
    words: [
      word("ひなにんぎょう", "hina ningyou", "festival dolls", "Set out on red steps."),
      word("ひしもち", "hishimochi", "diamond rice cake", "Pink, white and green layers."),
      word("もも", "momo", "peach", "Peach blossom is the flower of the day."),
    ],
    talk: `
# 0 | Doll Festival
この おにんぎょう、かわいい でしょう。 = Aren't these dolls sweet?
+ はい、とても かわいい_です。 = Yes, very sweet.
- はい、とても からい_です。 = Yes, very spicy.
- はい、とても ねむい_です。 = Yes, very sleepy.
ひなあられ、たべます_か。 = Will you have some festival crackers?
* はい、いただきます。 = Yes, please. > どうぞ どうぞ。 = Help yourself.
* いいえ、けっこう_です。 = No, thank you. > じゃ、おちゃ_を どうぞ。 = Then have some tea.
もも_の はな_は なにいろ_です_か。 = What colour is peach blossom?
+ ピンク_です。 = Pink.
- くろ_です。 = Black.
- あお_です。 = Blue.`,
  },
  {
    id: "hanami", sign: "おはなみ", romaji: "ohanami", meaning: "Cherry blossom viewing", when: "25 March to 8 April", from: [3, 25], to: [4, 8], host: "okami",
    about: "People sit under the cherry trees with food and friends. The exact days of the blossom change from year to year and place to place.",
    write: { word: "さくら", romaji: "sakura", meaning: "cherry blossom" },
    words: [
      word("さくら", "sakura", "cherry blossom", "It lasts only about a week or two."),
      word("おべんとう", "obentou", "boxed lunch", "Carried to the park."),
      word("だんご", "dango", "dumplings on a stick", "Three colours for spring."),
    ],
    talk: `
# 0 | Under the blossom
さくら_が きれい_です_ね。 = The blossom is beautiful, isn't it?
+ ほんとう_に きれい_です_ね。 = It really is beautiful.
- ほんとう_に さむい_です_ね。 = It really is cold.
- ほんとう_に ながい_です_ね。 = It really is long.
ここ_に すわって も いい_です_か。 = May I sit here?
+ はい、どうぞ。 = Yes, please do.
- はい、いただきます。 = Said before eating.
- はい、ただいま。 = Yes, I'm home.
おべんとう、いっしょ_に たべません_か。 = Shall we eat our lunch together?
* はい、ぜひ。 = Yes, I'd love to. > うれしい_です。 = That makes me happy.
* すみません、もう たべました。 = Sorry, I have eaten already. > では、おちゃ だけ どうぞ。 = Then just have some tea.`,
  },
  {
    id: "kodomo", sign: "こどものひ", romaji: "kodomo no hi", meaning: "Children's Day", when: "1 to 5 May", from: [5, 1], to: [5, 5], host: "suzuki",
    about: "A national holiday for children's health. Carp flags fly outside houses.",
    write: { word: "こい", romaji: "koi", meaning: "carp" },
    words: [
      word("こいのぼり", "koinobori", "carp flags", "The carp swims up waterfalls, so it stands for being strong."),
      word("かぶと", "kabuto", "samurai helmet", "Small ones are set out at home."),
      word("かしわもち", "kashiwamochi", "rice cake in an oak leaf", "The leaf is not eaten."),
    ],
    talk: `
# 0 | Children's Day
こいのぼり_が およいで います_ね。 = The carp flags are swimming, aren't they?
+ げんき_に およいで います_ね。 = Swimming with plenty of life.
- げんき_に ねて います_ね。 = Sleeping with plenty of life.
- げんき_に よんで います_ね。 = Reading with plenty of life.
あかい こい_と くろい こい、どちら_が すき_です_か。 = The red carp or the black one, which do you like?
* あかい ほう_が すき_です。 = I like the red one. > かわいい_です_ね。 = It's sweet, isn't it?
* くろい ほう_が すき_です。 = I like the black one. > かっこいい_です_ね。 = It's smart, isn't it?
かしわもち_の は_は たべます_か。 = Do you eat the leaf of the rice cake?
+ いいえ、たべません。 = No, we don't.
- はい、のみます。 = Yes, we drink it.
- はい、はきます。 = Yes, we wear it on our feet.`,
  },
  {
    id: "ajisai", sign: "あじさいまつり", romaji: "ajisai matsuri", meaning: "Hydrangeas in the rainy season", when: "10 to 24 June", from: [6, 10], to: [6, 24], host: "itou",
    about: "June is the rainy season in most of Japan, and the hydrangeas come out. Many temples hold flower festivals.",
    write: { word: "あめ", romaji: "ame", meaning: "rain" },
    words: [
      word("つゆ", "tsuyu", "rainy season", "Warm, damp weeks before summer."),
      word("あじさい", "ajisai", "hydrangea", "Blue, purple or pink."),
      word("かさ", "kasa", "umbrella", "Do not go out without one."),
    ],
    talk: `
# 0 | The rainy season
よく ふります_ね。 = It keeps on raining, doesn't it?
+ そう_です_ね。つゆ_です_ね。 = Yes. It's the rainy season.
- そう_です_ね。はれ_です_ね。 = Yes. It's sunny.
- そう_です_ね。ゆき_です_ね。 = Yes. It's snow.
かさ_は もって います_か。 = Do you have an umbrella?
+ はい、もって います。 = Yes, I have one.
- はい、たべて います。 = Yes, I'm eating it.
- はい、かさ_は さかな_です。 = Yes, an umbrella is a fish.
からだ_に き_を つけて ください。 = Please look after yourself.
+ ありがとう ございます。 = Thank you very much.
- おかえりなさい。 = Welcome back.
- いただきます。 = Said before eating.`,
  },
  {
    id: "tanabata", sign: "たなばた", romaji: "tanabata", meaning: "Star Festival", when: "1 to 7 July", from: [7, 1], to: [7, 7], host: "hayashi",
    about: "Two stars meet across the Milky Way once a year. People write wishes on paper strips and hang them on bamboo.",
    write: { word: "ほし", romaji: "hoshi", meaning: "star" },
    words: [
      word("たんざく", "tanzaku", "wish strip", "A strip of coloured paper."),
      word("ささ", "sasa", "bamboo grass", "The wishes hang from it."),
      word("あまのがわ", "amanogawa", "the Milky Way", "The river of the sky."),
    ],
    talk: `
# 0 | A wish
たんざく_に ねがいごと_を かきます_か。 = Will you write a wish on a strip?
+ はい、かきます。 = Yes, I will.
- はい、のみます。 = Yes, I'll drink it.
- はい、はしります。 = Yes, I'll run.
どんな ねがいごと_です_か。 = What sort of wish is it?
* にほんご_が じょうず_に なりたい_です。 = I want to get good at Japanese. > きっと なれます_よ。 = I'm sure you will.
* にほん_へ いきたい_です。 = I want to go to Japan. > いつか いけます_よ。 = You'll get there one day.
こんや、ほし_が みえる と いい_です_ね。 = I hope we can see the stars tonight.
+ そう_です_ね。はれる と いい_です_ね。 = Yes. I hope it clears.
- そう_です_ね。あめ_が いい_です_ね。 = Yes. Rain would be good.
- そう_です_ね。あさ_です_ね。 = Yes. It's morning.`,
  },
  {
    id: "matsuri", sign: "なつまつり", romaji: "natsu matsuri", meaning: "Summer festival", when: "1 to 16 August", from: [8, 1], to: [8, 16], host: "cook",
    about: "Summer brings stalls, drums, dancing and fireworks. Obon, when families remember their ancestors, falls in the middle of August.",
    write: { word: "はなび", romaji: "hanabi", meaning: "fireworks" },
    words: [
      word("はなび", "hanabi", "fireworks", "Literally flower fire."),
      word("ゆかた", "yukata", "summer kimono", "Light cotton."),
      word("やたい", "yatai", "food stall", "Fried noodles, shaved ice and more."),
    ],
    talk: `
# 0 | At the stall
いらっしゃい！なに_に します_か。 = Welcome! What will you have?
+ たこやき_を ください。 = Octopus balls, please.
- たこやき_です_か。わたし_は。 = Are you octopus balls? As for me.
- おやすみなさい。 = Good night.
あつい_です_ね。のみもの_は いかが_です_か。 = It's hot, isn't it? How about a drink?
* はい、ラムネ_を ください。 = Yes, a lemon soda, please. > つめたい_よ、どうぞ。 = It's cold, here you are.
* いいえ、だいじょうぶ_です。 = No, I'm all right. > たおれない_で_ね。 = Don't pass out on me.
はなび_は しちじ_から_です_よ。 = The fireworks start at seven.
+ たのしみ_です_ね。 = I'm looking forward to it.
- おだいじに。 = Get well soon.
- はじめまして。 = Nice to meet you.`,
  },
  {
    id: "tsukimi", sign: "おつきみ", romaji: "otsukimi", meaning: "Moon viewing", when: "the autumn moon night, in September or October", from: "moon", to: "moon", host: "miko",
    about: "People look at the harvest moon and set out round dumplings and pampas grass.",
    write: { word: "つき", romaji: "tsuki", meaning: "moon" },
    words: [
      word("じゅうごや", "juugoya", "the fifteenth night", "The night of the harvest moon, by the old calendar."),
      word("すすき", "susuki", "pampas grass", "Set out beside the dumplings."),
      word("うさぎ", "usagi", "rabbit", "People see a rabbit pounding rice cakes on the moon."),
    ],
    talk: `
# 0 | The moon
つき_が きれい_です_ね。 = The moon is beautiful, isn't it?
+ ええ、まんまる_です_ね。 = Yes, it's perfectly round.
- ええ、しかくい_です_ね。 = Yes, it's square.
- ええ、おいしい_です_ね。 = Yes, it's tasty.
つき_に なに_が みえます_か。 = What can you see on the moon?
+ うさぎ_が みえます。 = I can see a rabbit.
- でんしゃ_が みえます。 = I can see a train.
- がっこう_が みえます。 = I can see a school.
おだんご_を どうぞ。 = Have a dumpling.
+ いただきます。 = Said before eating.
- いってきます。 = I'm off.
- こんばんは。 = Good evening.`,
  },
  {
    id: "halloween", sign: "ハロウィン", romaji: "harowin", meaning: "Halloween", when: "25 to 31 October", from: [10, 25], to: [10, 31], host: "mori",
    about: "A newer custom in Japan, mostly about dressing up.",
    write: { word: "おばけ", romaji: "obake", meaning: "ghost" },
    words: [
      word("かぼちゃ", "kabocha", "pumpkin", "Japanese pumpkins are small and green."),
      word("おばけ", "obake", "ghost", "Also a word for monsters in general."),
      word("コスプレ", "kosupure", "dressing up as a character", "Short for costume play."),
    ],
    talk: `
# 0 | Costumes
その ふく、すてき_です_ね。 = What a lovely outfit.
+ ありがとう ございます。 = Thank you very much.
- ごめんなさい。 = I'm sorry.
- おやすみなさい。 = Good night.
なに_の かっこう_です_か。 = What are you dressed as?
* ねこ_です。 = A cat. > にあって います_よ。 = It suits you.
* おばけ_です。 = A ghost. > わあ、こわい_です。 = Oh, how scary.
おかし_を どうぞ。 = Have some sweets.
+ わあ、うれしい_です。 = Oh, how nice.
- わあ、いたい_です。 = Oh, that hurts.
- わあ、さむい_です。 = Oh, it's cold.`,
  },
  {
    id: "momiji", sign: "もみじがり", romaji: "momijigari", meaning: "Autumn leaves", when: "15 to 30 November", from: [11, 15], to: [11, 30], host: "ogawa",
    about: "People go out to see the red maple and yellow ginkgo leaves.",
    write: { word: "あき", romaji: "aki", meaning: "autumn" },
    words: [
      word("もみじ", "momiji", "red maple leaves", "The word is also used for the maple tree."),
      word("いちょう", "ichou", "ginkgo", "Its leaves turn bright yellow."),
      word("やきいも", "yakiimo", "roasted sweet potato", "Sold hot from small trucks."),
    ],
    talk: `
# 0 | Autumn
もみじ_を みました_か。 = Have you seen the autumn leaves?
+ はい、まっか_でした。 = Yes, they were bright red.
- はい、まっしろ_でした。 = Yes, they were pure white.
- はい、たべました。 = Yes, I ate them.
あき_は なに_が たのしい_です_か。 = What do you enjoy in autumn?
* よむ こと_が たのしい_です。 = I enjoy reading. > どくしょ_の あき_です_ね。 = Autumn is for reading.
* たべる こと_が たのしい_です。 = I enjoy eating. > しょくよく_の あき_です_ね。 = Autumn is for eating.
だんだん さむく なります_ね。 = It's getting colder, isn't it?
+ そう_です_ね。 = It is.
- そう_です。あつい_です。 = Yes. It's hot.
- いいえ、なつ_です。 = No, it's summer.`,
  },
  {
    id: "christmas", sign: "クリスマス", romaji: "kurisumasu", meaning: "Christmas", when: "20 to 25 December", from: [12, 20], to: [12, 25], host: "satou",
    about: "Not a public holiday in Japan. Friends and couples go out, and many families have a sponge cake and fried chicken.",
    write: { word: "ゆき", romaji: "yuki", meaning: "snow" },
    words: [
      word("ケーキ", "keeki", "cake", "Strawberries and cream on sponge."),
      word("チキン", "chikin", "fried chicken", "Many people order it weeks ahead."),
      word("プレゼント", "purezento", "present", "Given on Christmas Eve or Christmas Day."),
    ],
    talk: `
# 0 | Christmas
メリークリスマス！ = Merry Christmas!
+ メリークリスマス！ = Merry Christmas!
- おやすみなさい。 = Good night.
- ごちそうさまでした。 = Said after eating.
クリスマスケーキ_は いかが_です_か。 = Would you like a Christmas cake?
* はい、ひとつ ください。 = Yes, one please. > ありがとう ございます。 = Thank you very much.
* いいえ、もう よやく しました。 = No, I've ordered one already. > さすが_です_ね。 = You're well prepared.
よい クリスマス_を。 = Have a good Christmas.
+ あなた_も。 = You too.
- ただいま。 = I'm home.
- はじめまして。 = Nice to meet you.`,
  },
  {
    id: "omisoka", sign: "おおみそか", romaji: "oomisoka", meaning: "New Year's Eve", when: "28 to 31 December", from: [12, 28], to: [12, 31], host: "cook",
    about: "The last days of the year are for cleaning. On the last night people eat buckwheat noodles for a long life.",
    write: { word: "そば", romaji: "soba", meaning: "buckwheat noodles" },
    words: [
      word("としこしそば", "toshikoshi soba", "year-crossing noodles", "Long noodles for a long life."),
      word("おおそうじ", "oosouji", "big clean", "The house is cleaned from top to bottom."),
      word("じょやのかね", "joya no kane", "New Year's Eve bell", "Temple bells are rung 108 times."),
    ],
    talk: `
# 0 | The last night
おおそうじ_は おわりました_か。 = Have you finished the big clean?
+ はい、きれい_に なりました。 = Yes, it's all clean now.
- はい、きらい_に なりました。 = Yes, I've come to dislike it.
- はい、あした_でした。 = Yes, it was tomorrow.
そば、たべて いきます_か。 = Will you stay for some noodles?
* はい、いただきます。 = Yes, please. > ながいき して_ね。 = Live long.
* すみません、また こんど。 = Sorry, another time. > いい_よ、また きて_ね。 = That's fine, come again.
よい おとし_を。 = Have a good New Year.
+ よい おとし_を。 = You too, have a good New Year.
- あけまして おめでとう ございます。 = Happy New Year, said after it has begun.
- おはよう ございます。 = Good morning.`,
  },
];

export const eventOf = (id: string | null): YearEvent | null => EVENTS.find((event) => event.id === id) ?? null;
export const talkOfEvent = (event: YearEvent): TalkLine[] => readTalks(event.talk)[0].lines;

/** As dayOf writes a day. Days past the end of a month roll over. */
const stamp = (year: number, [month, day]: Day) => new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);

/** The first and last day of an event in one year, or null where the moon night is not known. */
export function datesOf(event: YearEvent, year: number): [string, string] | null {
  if (event.from !== "moon") return [stamp(year, event.from), stamp(year, event.to as Day)];
  const moon = FULL_MOON[year];
  return moon ? [stamp(year, [moon[0], moon[1] - BEFORE_MOON]), stamp(year, moon)] : null;
}

/** What is on, on a day written "2027-01-01". */
export function eventOn(day: string): YearEvent | null {
  const year = Number(day.slice(0, 4));
  return EVENTS.find((event) => {
    const dates = datesOf(event, year);
    return dates !== null && day >= dates[0] && day <= dates[1];
  }) ?? null;
}

export interface Coming { event: YearEvent; from: string; to: string }
/** Every event still to come or on now, in order, one of each. */
export function yearFrom(day: string): Coming[] {
  const year = Number(day.slice(0, 4));
  return EVENTS.flatMap((event): Coming[] => {
    for (const y of [year, year + 1]) {
      const dates = datesOf(event, y);
      if (dates && dates[1] >= day) return [{ event, from: dates[0], to: dates[1] }];
    }
    return [];
  }).sort((a, b) => a.from.localeCompare(b.from));
}

/** "Fri 25 Sep" */
export const dayName = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(",", "");
export const keepsakeOf = (event: YearEvent, day: string) => `${event.id}-${day.slice(0, 4)}`;

/** Paper fortunes at New Year. None is bad: the worst luck is left out of this shrine's box. */
export const FORTUNES: { word: string; romaji: string; meaning: string; yen: number }[] = [
  { word: "だいきち", romaji: "daikichi", meaning: "great luck", yen: 500 },
  { word: "ちゅうきち", romaji: "chuukichi", meaning: "middle luck", yen: 300 },
  { word: "しょうきち", romaji: "shoukichi", meaning: "small luck", yen: 200 },
  { word: "きち", romaji: "kichi", meaning: "luck", yen: 100 },
];

/** Everything said aloud for an event, by its host. */
export function eventLines(event: YearEvent): string[] {
  const lines = talkOfEvent(event).flatMap((line) => [line.text.japanese, ...("answers" in line ? line.answers.map(({ then }) => then.japanese) : [])]);
  return [event.sign, event.write.word, ...lines, ...event.words.map(({ word }) => word), ...(event.id === "new-year" ? FORTUNES.map(({ word }) => word) : [])];
}

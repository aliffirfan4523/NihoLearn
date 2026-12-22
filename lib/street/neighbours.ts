import { shuffle } from "@/lib/practice/steps";
import type { ShopArtId } from "@/lib/street/pixels";

/** Who is at home in each house: a shopkeeper to pay, or a neighbour to answer. Written by Claude, so the Japanese needs a fluent speaker's check. */

export interface Said { japanese: string; romaji: string; english: string; /** What the voice says instead, where hearing the line would give the answer away. */ spoken?: string }
export interface Exchange { text: Said; right: Said; wrong: [Said, Said] }

export type Host =
  | { game: "till"; name: string; /** What is bought, one thing for each price. */ goods: string[] }
  | { game: "chat"; name: string; /** Until they are friends, then after. */ polite: Exchange[]; casual: Exchange[] };

export const TURNS = 3;

const say = (japanese: string, romaji: string, english: string): Said => ({ japanese, romaji, english });

const morning = say("おはよう！", "ohayou!", "Good morning!");
const evening = say("こんばんは。", "konbanwa", "Good evening.");
const night = say("おやすみ。", "oyasumi", "Good night.");
const seeYou = say("またね！", "mata ne!", "See you!");
const home = say("ただいま。", "tadaima", "I'm home.");
const thanks = say("ありがとう。", "arigatou", "Thank you.");
const goodbye = say("さようなら。", "sayounara", "Goodbye.");
const tasty = say("うん、おいしい！", "un, oishii!", "Yes, it's tasty!");

const politeMorning = say("おはよう ございます。", "ohayou gozaimasu", "Good morning.");
const politeNight = say("おやすみなさい。", "oyasuminasai", "Good night.");
const politeThanks = say("ありがとう ございます。", "arigatou gozaimasu", "Thank you very much.");

export const HOSTS: Record<ShopArtId, Host> = {
  house: {
    game: "chat", name: "the person next door",
    polite: [
      { text: politeMorning, right: politeMorning, wrong: [politeNight, say("いただきます。", "itadakimasu", "Said before eating.")] },
      { text: say("おげんきですか。", "ogenki desu ka", "How are you?"), right: say("はい、げんきです。", "hai, genki desu", "Yes, I'm well."), wrong: [goodbye, home] },
      { text: say("では、また あした。", "dewa, mata ashita", "Well then, see you tomorrow."), right: say("はい、また あした。", "hai, mata ashita", "Yes, see you tomorrow."), wrong: [home, say("はい、また きのう。", "hai, mata kinou", "Yes, see you yesterday.")] },
    ],
    casual: [
      { text: morning, right: morning, wrong: [night, say("いただきます。", "itadakimasu", "Said before eating.")] },
      { text: say("げんき？", "genki?", "How are you?"), right: say("うん、げんき！", "un, genki!", "Yes, I'm well!"), wrong: [goodbye, home] },
      { text: seeYou, right: seeYou, wrong: [home, say("はじめまして。", "hajimemashite", "Nice to meet you.")] },
    ],
  },
  persimmon: { game: "till", name: "the fruit seller", goods: ["かき", "きく", "かき"] },
  sushi: { game: "till", name: "the sushi seller", goods: ["すし", "さけ", "いか"] },
  clock: {
    game: "chat", name: "the clock maker",
    polite: [
      { text: say("いま、なんじですか。", "ima, nanji desu ka", "What time is it now?"), right: say("さんじです。", "sanji desu", "It's three o'clock."), wrong: [say("さんにんです。", "sannin desu", "It's three people."), say("ここです。", "koko desu", "It's here.")] },
      { text: evening, right: evening, wrong: [politeMorning, say("ごちそうさまでした。", "gochisousama deshita", "Said after eating.")] },
      { text: say("やすみは いつですか。", "yasumi wa itsu desu ka", "When is your day off?"), right: say("にちようびです。", "nichiyoubi desu", "It's Sunday."), wrong: [say("ここです。", "koko desu", "It's here."), say("みっつです。", "mittsu desu", "It's three of them.")] },
    ],
    casual: [
      { text: say("いま、なんじ？", "ima, nanji?", "What time is it now?"), right: say("さんじだよ。", "sanji da yo", "It's three o'clock."), wrong: [say("さんにんだよ。", "sannin da yo", "It's three people."), say("ここだよ。", "koko da yo", "It's here.")] },
      { text: evening, right: evening, wrong: [morning, say("ごちそうさま。", "gochisousama", "Said after eating.")] },
      { text: say("やすみは いつ？", "yasumi wa itsu?", "When is your day off?"), right: say("にちようび。", "nichiyoubi", "Sunday."), wrong: [say("ここ。", "koko", "Here."), say("みっつ。", "mittsu", "Three of them.")] },
    ],
  },
  butcher: { game: "till", name: "the butcher", goods: ["にく", "にく", "にく"] },
  flower: { game: "till", name: "the flower seller", goods: ["はな", "はこ", "はな"] },
  riceCake: { game: "till", name: "the rice cake seller", goods: ["もち", "まめ", "のみもの"] },
  bath: {
    game: "chat", name: "a neighbour",
    polite: [
      { text: say("あついですか。", "atsui desu ka", "Is it hot?"), right: say("すこし あついです。", "sukoshi atsui desu", "It's a little hot."), wrong: [say("すこし たかいです。", "sukoshi takai desu", "It's a little expensive."), say("すこし まってください。", "sukoshi matte kudasai", "Please wait a little.")] },
      { text: say("おさきに どうぞ。", "osaki ni douzo", "Please go first."), right: politeThanks, wrong: [home, politeMorning] },
      { text: politeNight, right: politeNight, wrong: [politeMorning, say("いただきます。", "itadakimasu", "Said before eating.")] },
    ],
    casual: [
      { text: say("あつい？", "atsui?", "Is it hot?"), right: say("ちょっと あつい。", "chotto atsui", "It's a little hot."), wrong: [say("ちょっと たかい。", "chotto takai", "It's a little expensive."), say("ちょっと まって。", "chotto matte", "Wait a moment.")] },
      { text: say("さきに どうぞ。", "saki ni douzo", "You go first."), right: thanks, wrong: [home, morning] },
      { text: night, right: night, wrong: [morning, say("いただきます。", "itadakimasu", "Said before eating.")] },
    ],
  },
  bird: {
    game: "chat", name: "the bird keeper",
    polite: [
      { text: say("これは なんですか。", "kore wa nan desu ka", "What is this?"), right: say("とりです。", "tori desu", "It's a bird."), wrong: [say("ここです。", "koko desu", "It's here."), say("あしたです。", "ashita desu", "It's tomorrow.")] },
      { text: say("かわいいですね。", "kawaii desu ne", "It's cute, isn't it?"), right: say("はい、かわいいですね。", "hai, kawaii desu ne", "Yes, it's cute."), wrong: [say("はい、おいしいです。", "hai, oishii desu", "Yes, it's tasty."), goodbye] },
      { text: say("なまえは なんですか。", "namae wa nan desu ka", "What is its name?"), right: say("そらです。", "sora desu", "It's Sora."), wrong: [say("みっつです。", "mittsu desu", "It's three."), say("あしたです。", "ashita desu", "It's tomorrow.")] },
    ],
    casual: [
      { text: say("これ、なに？", "kore, nani?", "What's this?"), right: say("とりだよ。", "tori da yo", "It's a bird."), wrong: [say("ここだよ。", "koko da yo", "It's here."), say("あしただよ。", "ashita da yo", "It's tomorrow.")] },
      { text: say("かわいいね。", "kawaii ne", "It's cute, isn't it?"), right: say("うん、かわいい！", "un, kawaii!", "Yes, it's cute!"), wrong: [tasty, goodbye] },
      { text: say("なまえは？", "namae wa?", "What's its name?"), right: say("そらだよ。", "sora da yo", "It's Sora."), wrong: [say("みっつだよ。", "mittsu da yo", "It's three."), say("あしただよ。", "ashita da yo", "It's tomorrow.")] },
    ],
  },
  book: {
    game: "chat", name: "the bookseller",
    polite: [
      { text: say("なにを よんでいますか。", "nani o yonde imasu ka", "What are you reading?"), right: say("ねこの ほんです。", "neko no hon desu", "It's a book about cats."), wrong: [say("ねこの みずです。", "neko no mizu desu", "It's the cat's water."), say("ねこの くつです。", "neko no kutsu desu", "They're the cat's shoes.")] },
      { text: say("おもしろいですか。", "omoshiroi desu ka", "Is it interesting?"), right: say("はい、おもしろいです。", "hai, omoshiroi desu", "Yes, it's interesting."), wrong: [say("はい、おいしいです。", "hai, oishii desu", "Yes, it's tasty."), say("はい、さむいです。", "hai, samui desu", "Yes, it's cold.")] },
      { text: say("かして くれませんか。", "kashite kuremasen ka", "Would you lend it to me?"), right: say("はい、どうぞ。", "hai, douzo", "Yes, here you are."), wrong: [say("はい、ただいま。", "hai, tadaima", "Yes, I'm home."), politeNight] },
    ],
    casual: [
      { text: say("なに よんでるの？", "nani yonderu no?", "What are you reading?"), right: say("ねこの ほん。", "neko no hon", "A book about cats."), wrong: [say("ねこの みず。", "neko no mizu", "The cat's water."), say("ねこの くつ。", "neko no kutsu", "The cat's shoes.")] },
      { text: say("おもしろい？", "omoshiroi?", "Is it interesting?"), right: say("うん、おもしろい！", "un, omoshiroi!", "Yes, it's interesting!"), wrong: [tasty, say("うん、さむい！", "un, samui!", "Yes, it's cold!")] },
      { text: say("かして くれる？", "kashite kureru?", "Will you lend it to me?"), right: say("うん、どうぞ。", "un, douzo", "Yes, here you are."), wrong: [say("うん、ただいま。", "un, tadaima", "Yes, I'm home."), night] },
    ],
  },
};

export interface ChatTurn { text: Said; right: Said; choices: Said[] }

/** The talk in its own order, as it runs from hello to goodbye, with the replies mixed. */
export const dealTalk = (talk: Exchange[], random = Math.random): ChatTurn[] =>
  talk.map(({ text, right, wrong }) => ({ text, right, choices: shuffle([right, ...wrong], random) }));

/** Three prices below 1,000 yen. Until the house is open they are whole hundreds. */
export function shopPrices(open: boolean, random = Math.random): number[] {
  const all = open ? Array.from({ length: 95 }, (_, i) => (i + 5) * 10) : Array.from({ length: 9 }, (_, i) => (i + 1) * 100);
  return shuffle(all, random).slice(0, TURNS);
}

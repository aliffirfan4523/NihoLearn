import { shuffle } from "@/lib/practice/steps";
import type { ShopArtId } from "@/lib/street/pixels";

/** Who is at home in each house: a shopkeeper to pay, or a neighbour to answer. Written by Claude, so the Japanese needs a fluent speaker's check. */

export interface Said { japanese: string; romaji: string; english: string }
export interface Exchange { text: Said; right: Said; wrong: [Said, Said] }

export type Host =
  | { game: "till"; name: string; /** What is bought, one thing for each price. */ goods: string[] }
  | { game: "chat"; name: string; talk: Exchange[] };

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

export const HOSTS: Record<ShopArtId, Host> = {
  house: {
    game: "chat", name: "your friend",
    talk: [
      { text: morning, right: morning, wrong: [night, say("いただきます。", "itadakimasu", "Said before eating.")] },
      { text: say("げんき？", "genki?", "How are you?"), right: say("うん、げんき！", "un, genki!", "Yes, I'm well!"), wrong: [goodbye, home] },
      { text: seeYou, right: seeYou, wrong: [home, say("はじめまして。", "hajimemashite", "Nice to meet you.")] },
    ],
  },
  persimmon: { game: "till", name: "the fruit seller", goods: ["かき", "きく", "かき"] },
  sushi: { game: "till", name: "the sushi seller", goods: ["すし", "さけ", "いか"] },
  clock: {
    game: "chat", name: "the clock maker",
    talk: [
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
    talk: [
      { text: say("あつい？", "atsui?", "Is it hot?"), right: say("ちょっと あつい。", "chotto atsui", "It's a little hot."), wrong: [say("ちょっと たかい。", "chotto takai", "It's a little expensive."), say("ちょっと まって。", "chotto matte", "Wait a moment.")] },
      { text: say("さきに どうぞ。", "saki ni douzo", "You go first."), right: thanks, wrong: [home, morning] },
      { text: night, right: night, wrong: [morning, say("いただきます。", "itadakimasu", "Said before eating.")] },
    ],
  },
  bird: {
    game: "chat", name: "the bird keeper",
    talk: [
      { text: say("これ、なに？", "kore, nani?", "What's this?"), right: say("とりだよ。", "tori da yo", "It's a bird."), wrong: [say("ここだよ。", "koko da yo", "It's here."), say("あしただよ。", "ashita da yo", "It's tomorrow.")] },
      { text: say("かわいいね。", "kawaii ne", "It's cute, isn't it?"), right: say("うん、かわいい！", "un, kawaii!", "Yes, it's cute!"), wrong: [tasty, goodbye] },
      { text: say("なまえは？", "namae wa?", "What's its name?"), right: say("そらだよ。", "sora da yo", "It's Sora."), wrong: [say("みっつだよ。", "mittsu da yo", "It's three."), say("あしただよ。", "ashita da yo", "It's tomorrow.")] },
    ],
  },
  book: {
    game: "chat", name: "the bookseller",
    talk: [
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

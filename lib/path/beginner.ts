// Seven beginner points the path needs and neither grammar list has. Written by
// Claude, so they need a fluent speaker's check, like the everyday sentences.
import type { GapQuestion } from "@/lib/practice/grammar";

export interface BeginnerPoint {
  id: string;
  title: string;
  meaning: string;
  use: string;
  examples: { japanese: string; reading: string; english: string }[];
  questions: GapQuestion[];
}

export const beginnerPoints: BeginnerPoint[] = [
  {
    id: "start_kudasai",
    title: "〜をください",
    meaning: "please give me",
    use: "Say what you want, then をください. Put the number before ください: 二つください.",
    examples: [
      { japanese: "水をください。", reading: "みずを ください。", english: "Water, please." },
      { japanese: "コーヒーを二つください。", reading: "コーヒーを ふたつ ください。", english: "Two coffees, please." },
    ],
    questions: [
      { text: "すみません、水＿ください。", reading: "すみません、みず＿ ください。", clue: "Excuse me, water, please.", answer: "を", wrong: ["に", "で", "へ"], why: "を marks the thing you are asking for." },
      { text: "ケーキを一つ＿。", reading: "ケーキを ひとつ ＿。", clue: "One cake, please.", answer: "ください", wrong: ["います", "行きます", "あります"], why: "ください asks someone to give you something." },
    ],
  },
  {
    id: "start_de",
    title: "これで / 〜で",
    meaning: "with this, I'll go with this",
    use: "Say it when you choose, or when you pay. Add お願いします to be polite: カードでお願いします.",
    examples: [
      { japanese: "カードでお願いします。", reading: "カードで おねがいします。", english: "By card, please." },
      { japanese: "じゃあ、これで。", reading: "じゃあ、これで。", english: "OK, I'll go with this." },
    ],
    questions: [
      { text: "カード＿お願いします。", reading: "カード＿ おねがいします。", clue: "I'll pay by card.", answer: "で", wrong: ["が", "に", "へ"], why: "で marks what you do it with." },
      { text: "じゃあ、これ＿。", reading: "じゃあ、これ＿。", clue: "OK, I'll go with this.", answer: "で", wrong: ["が", "へ", "と"], why: "で on its own can settle a choice." },
    ],
  },
  {
    id: "start_kore",
    title: "これ, それ, あれ",
    meaning: "this one, that one, that one over there",
    use: "これ is near you. それ is near the person you are talking to. あれ is far from both of you.",
    examples: [
      { japanese: "これは何ですか。", reading: "これは なんですか。", english: "What is this?" },
      { japanese: "それを見せてください。", reading: "それを みせてください。", english: "Please show me that one, next to you." },
    ],
    questions: [
      { text: "＿はいくらですか。", reading: "＿は いくらですか。", clue: "How much is it? You are holding it.", answer: "これ", wrong: ["それ", "あれ", "だれ"], why: "これ is for something near you." },
      { text: "＿を見せてください。", reading: "＿を みせてください。", clue: "Please show me it. It is beside the shop assistant, not you.", answer: "それ", wrong: ["これ", "あれ", "だれ"], why: "それ is for something near the other person." },
    ],
  },
  {
    id: "start_ikura",
    title: "いくら and 〜円",
    meaning: "how much, and prices in yen",
    use: "百 is 100, 千 is 1,000 and 一万 is 10,000. Listen for the changed sounds: さんびゃく 300, ろっぴゃく 600, はっぴゃく 800, さんぜん 3,000.",
    examples: [
      { japanese: "いくらですか。", reading: "いくらですか。", english: "How much is it?" },
      { japanese: "八百円です。", reading: "はっぴゃくえんです。", english: "It is 800 yen." },
    ],
    questions: [
      { text: "すみません、これは＿ですか。", reading: "すみません、これは ＿ですか。", clue: "Excuse me, how much is this?", answer: "いくら", wrong: ["いつ", "どこ", "だれ"], why: "いくら asks for a price." },
      { text: "＿円です。", reading: "＿えんです。", clue: "It is 3,000 yen.", answer: "三千", wrong: ["三百", "三万", "八千"], why: "千 is 1,000, so 三千 is 3,000. It is said さんぜん." },
    ],
  },
  {
    id: "start_ji",
    title: "〜時 and 〜曜日",
    meaning: "o'clock, and days of the week",
    use: "Put the number before 時, and add 半 for half past. Three hours sound different: 四時 is よじ, 七時 is しちじ, 九時 is くじ.",
    examples: [
      { japanese: "今、四時半です。", reading: "いま、よじはんです。", english: "It is half past four now." },
      { japanese: "今日は土曜日です。", reading: "きょうは どようびです。", english: "Today is Saturday." },
    ],
    questions: [
      { text: "今、＿ですか。", reading: "いま、＿ですか。", clue: "What time is it now?", answer: "何時", wrong: ["何曜日", "何人", "いくら"], why: "何時 asks for the time. 何曜日 asks for the day." },
      { text: "映画は七時＿からです。", reading: "えいがは しちじ＿からです。", clue: "The film starts at half past seven.", answer: "半", wrong: ["前", "円", "曜日"], why: "半 means half, so 七時半 is half past seven." },
    ],
  },
  {
    id: "start_aru",
    title: "ある and いる",
    meaning: "there is",
    use: "いる is for people and animals. ある is for everything else. The polite forms are います and あります.",
    examples: [
      { japanese: "駅の前にコンビニがあります。", reading: "えきの まえに コンビニが あります。", english: "There is a convenience store in front of the station." },
      { japanese: "あそこに猫がいる。", reading: "あそこに ねこが いる。", english: "There is a cat over there." },
    ],
    questions: [
      { text: "あそこに銀行が＿。", reading: "あそこに ぎんこうが ＿。", clue: "There is a bank over there.", answer: "あります", wrong: ["います", "です", "します"], why: "A bank is a thing, so it takes あります." },
      { text: "公園に犬が＿。", reading: "こうえんに いぬが ＿。", clue: "There is a dog in the park.", answer: "います", wrong: ["あります", "です", "します"], why: "A dog is alive, so it takes います." },
    ],
  },
  {
    id: "start_past",
    title: "〜ました / 〜た",
    meaning: "did",
    use: "ます turns into ました. With friends, use the short form: 食べました is 食べた, and 行きました is 行った.",
    examples: [
      { japanese: "昨日、映画を見ました。", reading: "きのう、えいがを みました。", english: "I watched a film yesterday." },
      { japanese: "もう食べた？", reading: "もう たべた？", english: "Have you eaten yet?" },
    ],
    questions: [
      { text: "昨日、友だちに＿。", reading: "きのう、ともだちに ＿。", clue: "I met a friend yesterday.", answer: "会いました", wrong: ["会います", "会いません", "会いたいです"], why: "〜ました says that it already happened." },
      { text: "昨日は十一時に＿。", reading: "きのうは じゅういちじに ＿。", clue: "I went to bed at eleven yesterday. (to a friend)", answer: "寝た", wrong: ["寝る", "寝ない", "寝たい"], why: "寝た is the short form of 寝ました." },
    ],
  },
];

import type { KanjiPart, StoryWord } from "./model";

// Every word used in the stories, written once so a correction reaches every line.
// None of this has been checked by a fluent speaker yet: see `checkedBy` in stories.ts.

const k = (kanji: string, kana: string, meaning: string): KanjiPart => ({ kanji, kana, meaning });

const word = (
  parts: string | StoryWord["parts"],
  meaning: string,
  vocab?: [word: string, reading: string],
  note?: string
): StoryWord => ({
  parts: typeof parts === "string" ? [parts] : parts,
  meaning,
  kind: "word",
  ...(vocab && { vocab: { word: vocab[0], reading: vocab[1] } }),
  ...(note && { note }),
});

const particle = (text: string, id: string, meaning: string): StoryWord => ({
  parts: [text],
  meaning,
  kind: "particle",
  id,
});

export const g = {
  // Small grammar words, one entry per job they do
  wa: particle("は", "は", "marks what the sentence is about"),
  no: particle("の", "の", "links two nouns, like ’s or “of”"),
  niTime: particle("に", "に (time)", "marks the time something happens"),
  niPlace: particle("に", "に (place)", "marks where something is"),
  niwa: particle("には", "には", "“in” or “at”, with that place as the topic"),
  he: particle("へ", "へ", "marks the direction you go in"),
  wo: particle("を", "を", "marks the thing the action is done to"),
  to: particle("と", "と (and)", "“and”, between two nouns"),
  toQuote: particle("と", "と (quote)", "marks the words someone said"),
  ga: particle("が", "が", "marks who or what does or is something"),
  gaLike: particle("が", "が (liking)", "marks the thing you like"),
  de: particle("で", "で", "marks where an action happens"),
  desu: particle("です", "です", "is, am, are (polite)"),
  ka: particle("か", "か", "makes the sentence a question"),

  // People, animals and names
  watashi: word("わたし", "I, me", ["私", "わたし"]),
  neko: word("ねこ", "cat", ["猫", "ねこ"]),
  tama: { parts: ["タマ"], meaning: "Tama, a common name for a cat", kind: "name" } as StoryWord,
  tenin: word([k("店", "てん", "shop"), k("員", "いん", "member of staff")], "shop assistant, clerk", ["店員", "てんいん"]),

  // Time
  maiasa: word("まいあさ", "every morning", ["毎朝", "まいあさ"]),
  mainichi: word("まいにち", "every day", ["毎日", "まいにち"]),
  asa: word("あさ", "morning", ["朝", "あさ"]),
  asaKanji: word([k("朝", "あさ", "morning")], "morning", ["朝", "あさ"]),
  shichiji: word([k("七", "しち", "seven"), k("時", "じ", "hour")], "7 o’clock"),
  hachijihan: word(
    [k("八", "はち", "eight"), k("時", "じ", "hour"), k("半", "はん", "half")],
    "half past eight, 8:30"
  ),

  // Places and things
  ie: word("いえ", "house, home", ["家", "いえ"]),
  naka: word("なか", "inside", ["中", "なか"]),
  heya: word("へや", "room", ["部屋", "へや"]),
  tsukue: word("つくえ", "desk", ["机", "つくえ"]),
  hondana: word(["ほん", k("棚", "だな", "shelf")], "bookshelf", ["本棚", "ほんだな"]),
  kouen: word("こうえん", "park", ["公園", "こうえん"]),
  gakkou: word("がっこう", "school", ["学校", "がっこう"]),
  eki: word([k("駅", "えき", "station")], "station", ["駅", "えき"]),
  chikaku: word([k("近", "ちか", "near"), "く"], "near, nearby", ["近く", "ちかく"]),
  ramenya: word(["ラーメン", k("屋", "や", "shop")], "ramen shop"),
  nihongo: word("にほんご", "the Japanese language", undefined, "In kanji: 日本語."),
  yousu: word([k("様", "よう", "manner, look"), k("子", "す", "part of the word 様子")], "how things are, the look of things", ["様子", "ようす"]),
  kore: word("これ", "this", ["これ", "これ"]),
  mittsu: word([k("三", "みっ", "three"), "つ"], "three (things)", ["三つ", "みっつ"]),

  // Food and drink
  sakana: word("さかな", "fish", ["魚", "さかな"]),
  miruku: word("みるく", "milk", ["ミルク", "ミルク"], "Usually written in katakana: ミルク."),
  gohan: word("ごはん", "a meal; cooked rice", ["御飯", "ごはん"]),
  ocha: word("おちゃ", "tea, usually green tea", ["お茶", "おちゃ"]),

  // Describing
  shirokute: word("しろくて", "white, and also", ["白い", "しろい"], "The joining form of しろい (white)."),
  totemo: word("とても", "very", ["とても", "とても"]),
  kawaii: word("かわいい", "cute", ["可愛い", "かわいい"]),
  daisuki: word("だいすき", "liked very much, loved", ["大好き", "だいすき"]),
  oishii: word("おいしい", "delicious", ["美味しい", "おいしい"]),
  isshoni: word("いっしょに", "together", ["一緒", "いっしょ"]),

  // Doing
  okimasu: word("おきます", "wake up, get up", ["起きる", "おきる"], "The polite form of おきる."),
  ikimasu: word("いきます", "go", ["行く", "いく; ゆく"], "The polite form of いく."),
  arimasu: word("あります", "there is (for things, not people or animals)", ["有る", "ある"], "The polite form of ある."),
  benkyoushimasu: word("べんきょうします", "study", ["勉強", "べんきょう (する)"], "The polite form of べんきょうする."),
  tabete: word("たべて", "eat, and then", ["食べる", "たべる"], "The joining form of たべる."),
  nomimasu: word("のみます", "drink", ["飲む", "のむ"], "The polite form of のむ."),
  iimashita: word([k("言", "い", "say"), "いました"], "said", ["言う", "いう"], "The polite past form of いう."),

  // Set phrases
  irasshaimase: word("いらっしゃいませ", "welcome (said to customers)"),
  nanmeisama: word(
    [k("何", "なん", "how many, what"), k("名", "めい", "counter for people"), k("様", "さま", "makes it very polite")],
    "how many people (very polite)"
  ),
} satisfies Record<string, StoryWord>;

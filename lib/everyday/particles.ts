import type { GapQuestion } from "@/lib/practice/grammar";

/** Particles in sentences from daily life. They are added to the ones in the ParticleExercise table. */
export const everydayParticles: GapQuestion[] = [
  { text: "バス＿乗る。", reading: "ばす＿ のる。", clue: "I get on the bus.", answer: "に", wrong: ["を", "で", "と"], why: "You get onto something with に and get off it with を." },
  { text: "電車＿降りる。", reading: "でんしゃ＿ おりる。", clue: "I get off the train.", answer: "を", wrong: ["で", "へ", "と"], why: "The place you leave takes を: 電車を降りる, 家を出る." },
  { text: "駅＿友だちに会った。", reading: "えき＿ ともだちに あった。", clue: "I met a friend at the station.", answer: "で", wrong: ["を", "へ", "と"], why: "で marks where something happens." },
  { text: "コーヒー＿お茶、どっちがいい？", reading: "こーひー＿ おちゃ、どっちが いい？", clue: "Coffee or tea, which would you like?", answer: "と", wrong: ["を", "に", "で"], why: "と joins the two things you are choosing between." },
  { text: "会社＿遅れた。", reading: "かいしゃ＿ おくれた。", clue: "I was late for work.", answer: "に", wrong: ["で", "を", "と"], why: "The thing you are late for takes に." },
  { text: "猫＿好き。", reading: "ねこ＿ すき。", clue: "I like cats.", answer: "が", wrong: ["を", "に", "で"], why: "What you like takes が, not を. Friends often drop it: 猫、好き." },
  { text: "日本語＿少しわかる。", reading: "にほんご＿ すこし わかる。", clue: "I understand a little Japanese.", answer: "が", wrong: ["を", "で", "に"], why: "わかる takes が for the thing you understand." },
  { text: "公園＿散歩する。", reading: "こうえん＿ さんぽする。", clue: "I take a walk through the park.", answer: "を", wrong: ["に", "が", "と"], why: "Moving through a place takes を." },
  { text: "東京＿住んでる。", reading: "とうきょう＿ すんでる。", clue: "I live in Tokyo.", answer: "に", wrong: ["で", "を", "へ"], why: "住む goes with に, even though it is about a place." },
  { text: "誰＿来た？", reading: "だれ＿ きた？", clue: "Who came?", answer: "が", wrong: ["は", "を", "に"], why: "Question words like 誰 and 何 never take は." },
  { text: "水＿ください。", reading: "みず＿ ください。", clue: "Water, please.", answer: "を", wrong: ["が", "に", "で"], why: "What you ask for takes を." },
  { text: "これ＿日本語で何て言うの？", reading: "これ＿ にほんごで なんて いうの？", clue: "What do you call this in Japanese?", answer: "は", wrong: ["に", "で", "へ"], why: "は sets up what you are asking about. With friends, これって works too." },
  { text: "私＿行きたい。", reading: "わたし＿ いきたい。", clue: "I want to go too.", answer: "も", wrong: ["を", "に", "で"], why: "も means “too” and takes the place of は." },
  { text: "十分＿着くよ。", reading: "じゅっぷん＿ つくよ。", clue: "I'll be there in ten minutes.", answer: "で", wrong: ["を", "が", "と"], why: "で marks how long something takes to be done." },
  { text: "九時＿五時まで働く。", reading: "くじ＿ ごじまで はたらく。", clue: "I work from nine to five.", answer: "から", wrong: ["に", "で", "を"], why: "から is the start and まで is the end." },
  { text: "寝る前＿歯を磨く。", reading: "ねるまえ＿ はを みがく。", clue: "I brush my teeth before bed.", answer: "に", wrong: ["を", "が", "へ"], why: "前 marks a point in time, so it takes に." },
  { text: "母＿電話した。", reading: "はは＿ でんわした。", clue: "I called my mother.", answer: "に", wrong: ["を", "が", "で"], why: "The person you call takes に." },
  { text: "カード＿払えますか。", reading: "かーど＿ はらえますか。", clue: "Can I pay by card?", answer: "で", wrong: ["に", "が", "へ"], why: "で marks what you use." },
  { text: "ここ＿靴を脱いでください。", reading: "ここ＿ くつを ぬいでください。", clue: "Please take your shoes off here.", answer: "で", wrong: ["に", "を", "へ"], why: "で marks where you do something." },
  { text: "一時間＿寝てない。", reading: "いちじかん＿ ねてない。", clue: "I've only slept an hour.", answer: "しか", wrong: ["だけ", "まで", "から"], why: "しか always comes with a negative verb. だけ comes with a positive one." },
  { text: "明日＿終わらせる。", reading: "あした＿ おわらせる。", clue: "I'll finish it by tomorrow.", answer: "までに", wrong: ["まで", "から", "へ"], why: "までに is a deadline. まで means doing it the whole time until then." },
  { text: "名前＿書いてください。", reading: "なまえ＿ かいてください。", clue: "Please write your name.", answer: "を", wrong: ["が", "に", "で"], why: "を marks what you write." },
  { text: "友だち＿プレゼントをもらった。", reading: "ともだち＿ ぷれぜんとを もらった。", clue: "I got a present from a friend.", answer: "から", wrong: ["を", "で", "が"], why: "The giver takes から with もらう. に is right too." },
  { text: "一人＿行った。", reading: "ひとり＿ いった。", clue: "I went alone.", answer: "で", wrong: ["を", "が", "と"], why: "一人で means alone. 二人で means the two of us together." },
];

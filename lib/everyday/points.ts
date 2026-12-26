/** Grammar people use when they talk, with the textbook form next to it. Reasons for the choice are on /everyday. */
export interface EverydayQuestion {
  /** Holds one ＿ where the answer goes. */
  text: string;
  clue: string;
  answer: string;
  wrong: [string, string, string];
}

export interface EverydayPoint {
  id: string;
  group: EverydayGroup;
  title: string;
  meaning: string;
  /** What a textbook teaches for the same thing. */
  instead?: string;
  /** Who to say it to, and what to watch for. */
  use: string;
  examples: { japanese: string; reading: string; english: string }[];
  questions: EverydayQuestion[];
}

export const EVERYDAY_GROUPS = {
  short: "Shorter forms",
  end: "How sentences end",
  out: "What gets left out",
  soft: "Softer and less certain",
  daily: "Things you need every day",
  react: "Listening and buying time",
  shop: "At the counter",
  set: "Set phrases",
  words: "Words friends use",
  ask: "Asking gently",
  vague: "Keeping it vague",
  fast: "Shorter still",
} as const;

export type EverydayGroup = keyof typeof EVERYDAY_GROUPS;

/** The fluent speaker who checked the sentences. Null shows learners a note. */
export const EVERYDAY_CHECKED_BY: string | null = null;

export const everydayPoints: EverydayPoint[] = [
  {
    id: "talk_teru",
    group: "short",
    title: "〜てる",
    meaning: "doing it now, or in that state",
    instead: "〜ている",
    use: "The い drops out in almost all casual speech. With strangers, say 〜てます.",
    examples: [
      { japanese: "何してる？", reading: "なにしてる？", english: "What are you doing?" },
      { japanese: "今、駅で待ってる。", reading: "いま、えきで まってる。", english: "I'm waiting at the station." },
    ],
    questions: [
      { text: "ごめん、今＿。あとで電話する。", clue: "Sorry, I'm eating right now. I'll call you later.", answer: "食べてる", wrong: ["食べた", "食べない", "食べよう"] },
      { text: "この人、＿？", clue: "Do you know this person?", answer: "知ってる", wrong: ["知る", "知った", "知ろう"] },
    ],
  },
  {
    id: "talk_chau",
    group: "short",
    title: "〜ちゃう / 〜じゃう",
    meaning: "finished, or did it by accident",
    instead: "〜てしまう",
    use: "Often carries a feeling of “oh no” or “all gone”. Casual only.",
    examples: [
      { japanese: "スマホ、忘れちゃった。", reading: "すまほ、わすれちゃった。", english: "Oh no, I left my phone behind." },
      { japanese: "全部飲んじゃった。", reading: "ぜんぶ のんじゃった。", english: "I drank it all." },
    ],
    questions: [
      { text: "あ、電車、＿。", clue: "Oh no, the train has gone.", answer: "行っちゃった", wrong: ["行っとく", "行かなきゃ", "行ってみて"] },
      { text: "ケーキ、もう全部＿。", clue: "I already ate all of the cake.", answer: "食べちゃった", wrong: ["食べなきゃ", "食べとく", "食べたい"] },
    ],
  },
  {
    id: "talk_toku",
    group: "short",
    title: "〜とく / 〜どく",
    meaning: "do it ahead of time, or leave it that way",
    instead: "〜ておく",
    use: "Common when you offer to take care of something. Casual only.",
    examples: [
      { japanese: "お店、予約しといたよ。", reading: "おみせ、よやくしといたよ。", english: "I booked the restaurant already." },
      { japanese: "ビール、冷やしとくね。", reading: "びーる、ひやしとくね。", english: "I'll put the beer in to chill." },
    ],
    questions: [
      { text: "飲み物、＿ね。", clue: "I'll buy the drinks ahead of time.", answer: "買っとく", wrong: ["買っちゃった", "買ったっけ", "買ってる"] },
      { text: "そこに＿。", clue: "Just leave it there.", answer: "置いといて", wrong: ["置いてった", "置いちゃった", "置かなきゃ"] },
    ],
  },
  {
    id: "talk_nakya",
    group: "short",
    title: "〜なきゃ / 〜ないと",
    meaning: "have to",
    instead: "〜なければなりません",
    use: "The end of the sentence is simply left off. なくちゃ means the same.",
    examples: [
      { japanese: "もう行かなきゃ。", reading: "もう いかなきゃ。", english: "I have to go now." },
      { japanese: "明日、早く起きないと。", reading: "あした、はやく おきないと。", english: "I have to get up early tomorrow." },
    ],
    questions: [
      { text: "そろそろ＿。", clue: "I have to head home soon.", answer: "帰らなきゃ", wrong: ["帰っちゃった", "帰ってる", "帰ったっけ"] },
      { text: "薬、＿。", clue: "I have to take my medicine.", answer: "飲まなきゃ", wrong: ["飲んじゃった", "飲んでる", "飲んだっけ"] },
    ],
  },
  {
    id: "talk_chadame",
    group: "short",
    title: "〜ちゃだめ / 〜じゃだめ",
    meaning: "must not",
    instead: "〜てはいけません",
    use: "Used with family and friends. It sounds bossy to anyone else.",
    examples: [
      { japanese: "ここ、入っちゃだめだよ。", reading: "ここ、はいっちゃだめだよ。", english: "You can't go in here." },
      { japanese: "まだ食べちゃだめ。", reading: "まだ たべちゃだめ。", english: "You can't eat it yet." },
    ],
    questions: [
      { text: "それ、＿だめ。", clue: "You mustn't touch that.", answer: "触っちゃ", wrong: ["触んなきゃ", "触りに", "触っといて"] },
      { text: "ここで写真を＿だめだよ。", clue: "You can't take photos here.", answer: "撮っちゃ", wrong: ["撮らなきゃ", "撮りに", "撮っといて"] },
    ],
  },
  {
    id: "talk_janai",
    group: "short",
    title: "〜じゃない",
    meaning: "is not",
    instead: "〜ではありません",
    use: "Said with a rising tone, it turns into “isn't it?”",
    examples: [
      { japanese: "それ、私のじゃない。", reading: "それ、わたしのじゃない。", english: "That's not mine." },
      { japanese: "今日、休みじゃないよ。", reading: "きょう、やすみじゃないよ。", english: "Today isn't a day off." },
    ],
    questions: [
      { text: "これ、＿。", clue: "This isn't coffee.", answer: "コーヒーじゃない", wrong: ["コーヒーがない", "コーヒーだって", "コーヒーっぽい"] },
      { text: "明日は＿。", clue: "Tomorrow isn't Sunday.", answer: "日曜じゃない", wrong: ["日曜かな", "日曜だっけ", "日曜だし"] },
    ],
  },
  {
    id: "talk_tte_said",
    group: "short",
    title: "〜って",
    meaning: "someone said, I heard",
    instead: "〜と言っていました",
    use: "Passes on what you heard. After a noun it is だって.",
    examples: [
      { japanese: "田中さん、来ないって。", reading: "たなかさん、こないって。", english: "Tanaka says they aren't coming." },
      { japanese: "明日、雨だって。", reading: "あした、あめだって。", english: "I heard it will rain tomorrow." },
    ],
    questions: [
      { text: "駅前のお店、閉まる＿。", clue: "I heard the shop by the station is closing.", answer: "んだって", wrong: ["っけ", "じゃん", "かな"] },
      { text: "ゆきちゃん、熱がある＿。", clue: "Yuki says she has a fever.", answer: "って", wrong: ["かな", "よね", "なら"] },
    ],
  },
  {
    id: "talk_tte_topic",
    group: "short",
    title: "〜って",
    meaning: "as for, speaking of",
    instead: "〜は / 〜というのは",
    use: "Brings something up to talk about it. Very common in questions.",
    examples: [
      { japanese: "これって何？", reading: "これって なに？", english: "What's this?" },
      { japanese: "田中さんって、優しいよね。", reading: "たなかさんって、やさしいよね。", english: "Tanaka is really kind, right?" },
    ],
    questions: [
      { text: "日本の夏＿、暑いよね。", clue: "Summers in Japan are hot, aren't they?", answer: "って", wrong: ["を", "しか", "へ"] },
      { text: "この漢字＿、何て読むの？", clue: "How do you read this kanji?", answer: "って", wrong: ["で", "に", "へ"] },
    ],
  },
  {
    id: "talk_yo",
    group: "end",
    title: "〜よ",
    meaning: "telling you something you may not know",
    use: "Gives new information. Too much of it can sound pushy.",
    examples: [
      { japanese: "このお店、おいしいよ。", reading: "このおみせ、おいしいよ。", english: "This place is good, you know." },
      { japanese: "財布、落ちましたよ。", reading: "さいふ、おちましたよ。", english: "Excuse me, you dropped your wallet." },
    ],
    questions: [
      { text: "すみません、傘、忘れてます＿。", clue: "Excuse me, you've left your umbrella. (They haven't noticed.)", answer: "よ", wrong: ["ね", "か", "かな"] },
      { text: "その映画、おもしろかった＿。見て。", clue: "That film was good. You should see it.", answer: "よ", wrong: ["っけ", "かな", "なら"] },
    ],
  },
  {
    id: "talk_ne",
    group: "end",
    title: "〜ね",
    meaning: "isn't it, sharing a feeling",
    use: "Invites the other person to agree. Safe with anyone, casual or polite.",
    examples: [
      { japanese: "今日、寒いね。", reading: "きょう、さむいね。", english: "It's cold today, isn't it?" },
      { japanese: "いい写真ですね。", reading: "いいしゃしんですね。", english: "That's a nice photo." },
    ],
    questions: [
      { text: "いい天気です＿。", clue: "Nice weather, isn't it?", answer: "ね", wrong: ["っけ", "から", "けど"] },
      { text: "きれいだ＿。", clue: "It's beautiful, isn't it? (You are both looking at it.)", answer: "ね", wrong: ["っけ", "って", "から"] },
    ],
  },
  {
    id: "talk_yone",
    group: "end",
    title: "〜よね",
    meaning: "right? checking you both think the same",
    use: "Use it when you are fairly sure and want a yes.",
    examples: [
      { japanese: "明日、休みだよね？", reading: "あした、やすみだよね？", english: "You're off tomorrow, right?" },
      { japanese: "この店、前も来たよね。", reading: "このみせ、まえも きたよね。", english: "We've been here before, haven't we?" },
    ],
    questions: [
      { text: "会議、三時からです＿？", clue: "The meeting is from three, right?", answer: "よね", wrong: ["のに", "ので", "し"] },
      { text: "鍵、閉めた＿？", clue: "We locked the door, right?", answer: "よね", wrong: ["から", "のに", "なら"] },
    ],
  },
  {
    id: "talk_kana",
    group: "end",
    title: "〜かな",
    meaning: "I wonder",
    use: "Half talking to yourself. It also makes a question softer.",
    examples: [
      { japanese: "間に合うかな。", reading: "まにあうかな。", english: "I wonder if we'll make it in time." },
      { japanese: "あの人、誰かな。", reading: "あのひと、だれかな。", english: "I wonder who that is." },
    ],
    questions: [
      { text: "明日、晴れる＿。", clue: "I wonder if it will be sunny tomorrow.", answer: "かな", wrong: ["じゃん", "よ", "んだ"] },
      { text: "これ、いくら＿。", clue: "I wonder how much this is.", answer: "かな", wrong: ["じゃん", "し", "のに"] },
    ],
  },
  {
    id: "talk_kke",
    group: "end",
    title: "〜っけ",
    meaning: "what was it again?",
    use: "For something you knew and forgot. It follows だ or a past form. Polite: でしたっけ.",
    examples: [
      { japanese: "名前、何だっけ？", reading: "なまえ、なんだっけ？", english: "What was the name again?" },
      { japanese: "鍵、どこに置いたっけ？", reading: "かぎ、どこに おいたっけ？", english: "Where did I put the key again?" },
    ],
    questions: [
      { text: "会議、何時だ＿？", clue: "What time was the meeting again?", answer: "っけ", wrong: ["のに", "し", "から"] },
      { text: "この映画、前に見た＿？", clue: "Have we seen this film before? I can't remember.", answer: "っけ", wrong: ["から", "のに", "けど"] },
    ],
  },
  {
    id: "talk_no",
    group: "end",
    title: "〜の？",
    meaning: "a soft question that wants an explanation",
    instead: "〜のですか",
    use: "Friendlier than 〜か. Use 〜んですか to be polite.",
    examples: [
      { japanese: "どうしたの？", reading: "どうしたの？", english: "What's wrong?" },
      { japanese: "もう帰るの？", reading: "もう かえるの？", english: "Are you going home already?" },
    ],
    questions: [
      { text: "何を食べてる＿？", clue: "What are you eating?", answer: "の", wrong: ["な", "よ", "さ"] },
      { text: "え、日本語、話せる＿？", clue: "Oh, you can speak Japanese?", answer: "の", wrong: ["し", "なら", "から"] },
    ],
  },
  {
    id: "talk_nda",
    group: "end",
    title: "〜んだ / 〜んです",
    meaning: "explaining, giving the background",
    instead: "〜のです",
    use: "Answers the “why?” behind a situation. んです is fine with anyone.",
    examples: [
      { japanese: "実は、来月引っ越すんだ。", reading: "じつは、らいげつ ひっこすんだ。", english: "The thing is, I'm moving next month." },
      { japanese: "頭が痛いんです。", reading: "あたまが いたいんです。", english: "I have a headache, you see." },
    ],
    questions: [
      { text: "「どうしたの？」「お腹が痛い＿。」", clue: "“What's wrong?” “My stomach hurts.”", answer: "んだ", wrong: ["っけ", "だ", "かな"] },
      { text: "遅れてすみません。電車が止まった＿。", clue: "Sorry I'm late. The trains stopped.", answer: "んです", wrong: ["でした", "ますから", "ましょう"] },
    ],
  },
  {
    id: "talk_jan",
    group: "end",
    title: "〜じゃん",
    meaning: "see! isn't it!",
    instead: "〜じゃないですか",
    use: "Friends only. It sounds rude to a boss or a stranger.",
    examples: [
      { japanese: "いいじゃん！", reading: "いいじゃん！", english: "Hey, that's nice!" },
      { japanese: "だから言ったじゃん。", reading: "だから いったじゃん。", english: "See, I told you." },
    ],
    questions: [
      { text: "すごい、できた＿！", clue: "Wow, you did it!", answer: "じゃん", wrong: ["かな", "っけ", "のに"] },
      { text: "鍵、ここにある＿。", clue: "Look, the key is right here.", answer: "じゃん", wrong: ["かな", "っけ", "なら"] },
    ],
  },
  {
    id: "talk_mon",
    group: "end",
    title: "〜もん",
    meaning: "because! (defending yourself)",
    instead: "〜ですから",
    use: "Can sound childish or cute, so keep it for people close to you.",
    examples: [
      { japanese: "だって、疲れたもん。", reading: "だって、つかれたもん。", english: "But I'm tired!" },
      { japanese: "知らなかったんだもん。", reading: "しらなかったんだもん。", english: "Well, I didn't know!" },
    ],
    questions: [
      { text: "行かない。だって、眠い＿。", clue: "I'm not going. I'm sleepy, that's why.", answer: "もん", wrong: ["っけ", "かな", "のに"] },
      { text: "仕方ないよ。雨だ＿。", clue: "It can't be helped. It's raining, after all.", answer: "もん", wrong: ["っけ", "のに", "なの"] },
    ],
  },
  {
    id: "talk_drop",
    group: "out",
    title: "は, が and を left out",
    meaning: "short words that friends skip",
    instead: "コーヒーを飲みますか。",
    use: "を goes most often, then が and は. Keep で and から, because the meaning needs them.",
    examples: [
      { japanese: "コーヒー、飲む？", reading: "こーひー、のむ？", english: "Want some coffee?" },
      { japanese: "時間、ある？", reading: "じかん、ある？", english: "Do you have time?" },
    ],
    questions: [
      { text: "お茶、＿？", clue: "Want some tea?", answer: "飲む", wrong: ["飲んだ", "飲まなきゃ", "飲むな"] },
      { text: "お金、＿？", clue: "Do you have any money on you?", answer: "ある", wrong: ["いる", "する", "なる"] },
    ],
  },
  {
    id: "talk_rise",
    group: "out",
    title: "A rising voice for か",
    meaning: "asking without か",
    instead: "〜ますか",
    use: "With friends, 〜か at the end of a plain verb sounds rough. Just raise your voice.",
    examples: [
      { japanese: "一緒に行く？", reading: "いっしょに いく？", english: "Want to come along?" },
      { japanese: "もう食べた？", reading: "もう たべた？", english: "Have you eaten yet?" },
    ],
    questions: [
      { text: "宿題、もう＿？", clue: "Did you finish your homework already?", answer: "終わった", wrong: ["終わらない", "終わろう", "終われ"] },
      { text: "今度の土曜日、＿？", clue: "Are you free this Saturday?", answer: "暇", wrong: ["暇だ", "暇な", "暇に"] },
    ],
  },
  {
    id: "talk_ndakedo",
    group: "out",
    title: "〜んだけど…",
    meaning: "trailing off instead of asking",
    instead: "〜のですが、いいですか",
    use: "You give the situation and let the other person offer. Polite: んですけど….",
    examples: [
      { japanese: "ちょっと聞きたいんだけど…。", reading: "ちょっと ききたいんだけど…。", english: "There's something I'd like to ask…" },
      { japanese: "すみません、予約したいんですけど…。", reading: "すみません、よやくしたいんですけど…。", english: "Excuse me, I'd like to make a booking…" },
    ],
    questions: [
      { text: "すみません、道に迷った＿…。", clue: "Excuse me, I'm lost… (You hope they will help.)", answer: "んですけど", wrong: ["んですね", "じゃん", "ましょう"] },
      { text: "明日、映画に行く＿、一緒にどう？", clue: "I'm going to see a film tomorrow. Want to come?", answer: "んだけど", wrong: ["のに", "だから", "までに"] },
    ],
  },
  {
    id: "talk_kara",
    group: "out",
    title: "〜から。",
    meaning: "so… (you can guess the rest)",
    use: "The sentence ends on the reason. The listener fills in what it means for them.",
    examples: [
      { japanese: "先に行ってるから。", reading: "さきに いってるから。", english: "I'll go on ahead, okay?" },
      { japanese: "大丈夫だから。", reading: "だいじょうぶだから。", english: "I'm fine, so don't worry." },
    ],
    questions: [
      { text: "あとで電話する＿。", clue: "I'll call you later, okay?", answer: "から", wrong: ["のに", "なら", "っけ"] },
      { text: "冷蔵庫にケーキがある＿、食べてね。", clue: "There's cake in the fridge, so help yourself.", answer: "から", wrong: ["のに", "まで", "より"] },
    ],
  },
  {
    id: "talk_flip",
    group: "out",
    title: "The topic said last",
    meaning: "adding what you mean afterwards",
    instead: "これはおいしいですね。",
    use: "People say the feeling first, then add what it is about. No particle is needed.",
    examples: [
      { japanese: "おいしいね、これ。", reading: "おいしいね、これ。", english: "This is good." },
      { japanese: "どこ行くの、明日？", reading: "どこ いくの、あした？", english: "Where are you going tomorrow?" },
    ],
    questions: [
      { text: "すごいね、＿。", clue: "Wow, this is great.", answer: "これ", wrong: ["これを", "これに", "これで"] },
      { text: "どこにあるの、＿？", clue: "Where is it, the key?", answer: "鍵", wrong: ["鍵を", "鍵に", "鍵で"] },
    ],
  },
  {
    id: "talk_sounanda",
    group: "out",
    title: "そうなんだ",
    meaning: "oh, I didn't know that",
    instead: "そうですか",
    use: "The natural answer to news. A flat そうですか can sound cold. Polite: そうなんですね.",
    examples: [
      { japanese: "へえ、そうなんだ。", reading: "へえ、そうなんだ。", english: "Oh, really? I didn't know." },
      { japanese: "あ、そうなんですね。", reading: "あ、そうなんですね。", english: "Oh, I see." },
    ],
    questions: [
      { text: "「来月、結婚するんだ。」「へえ、＿！おめでとう。」", clue: "“I'm getting married next month.” “Oh, really! Congratulations.”", answer: "そうなんだ", wrong: ["そうだっけ", "そうしよう", "そうじゃない"] },
      { text: "「出身は大阪です。」「あ、＿。」", clue: "“I'm from Osaka.” “Oh, I see.”", answer: "そうなんですね", wrong: ["そうしましょう", "そうですよ", "そうします"] },
    ],
  },
  {
    id: "talk_kamo",
    group: "soft",
    title: "〜かも",
    meaning: "might, maybe",
    instead: "〜かもしれません",
    use: "The しれない is dropped. Useful when you don't want to say no outright.",
    examples: [
      { japanese: "明日、行けないかも。", reading: "あした、いけないかも。", english: "I might not be able to go tomorrow." },
      { japanese: "風邪ひいたかも。", reading: "かぜ ひいたかも。", english: "I think I may have caught a cold." },
    ],
    questions: [
      { text: "電車、遅れる＿。", clue: "The train might be late.", answer: "かも", wrong: ["じゃん", "っけ", "もん"] },
      { text: "鍵、忘れた＿。", clue: "I might have forgotten my key.", answer: "かも", wrong: ["じゃん", "んだ", "のに"] },
    ],
  },
  {
    id: "talk_mitai",
    group: "soft",
    title: "〜みたい",
    meaning: "it looks like, it seems",
    instead: "〜ようです",
    use: "For a guess from what you see or hear, and for “just like”.",
    examples: [
      { japanese: "誰もいないみたい。", reading: "だれも いないみたい。", english: "It looks like nobody's here." },
      { japanese: "夢みたい。", reading: "ゆめみたい。", english: "It's like a dream." },
    ],
    questions: [
      { text: "外、雨が降ってる＿。", clue: "It looks like it's raining outside.", answer: "みたい", wrong: ["たい", "つもり", "ほうがいい"] },
      { text: "このお店、人気がある＿。", clue: "This place seems popular.", answer: "みたい", wrong: ["つもり", "ばっか", "たい"] },
    ],
  },
  {
    id: "talk_ppoi",
    group: "soft",
    title: "〜っぽい",
    meaning: "kind of like, -ish",
    instead: "〜のようです",
    use: "A quick, rough impression. Very casual.",
    examples: [
      { japanese: "今日は雨っぽいね。", reading: "きょうは あめっぽいね。", english: "Looks like rain today." },
      { japanese: "この服、子どもっぽい。", reading: "このふく、こどもっぽい。", english: "These clothes look childish." },
    ],
    questions: [
      { text: "風邪＿。", clue: "Feels like a cold.", answer: "っぽい", wrong: ["ながら", "しか", "まで"] },
      { text: "あの人、先生＿ね。", clue: "That person seems like a teacher.", answer: "っぽい", wrong: ["ばっか", "だけど", "なきゃ"] },
    ],
  },
  {
    id: "talk_omou",
    group: "soft",
    title: "〜と思う",
    meaning: "I think",
    use: "Added to the end so an opinion doesn't sound like a fact. Nouns need だ first: 雨だと思う.",
    examples: [
      { japanese: "大丈夫だと思う。", reading: "だいじょうぶだと おもう。", english: "I think it's fine." },
      { japanese: "もう少しかかると思います。", reading: "もうすこし かかると おもいます。", english: "I think it will take a little longer." },
    ],
    questions: [
      { text: "明日は晴れる＿。", clue: "I think it will be sunny tomorrow.", answer: "と思う", wrong: ["を思う", "に思う", "は思う"] },
      { text: "この答え、正しい＿。", clue: "I think this answer is right.", answer: "と思います", wrong: ["だと思います", "なと思います", "を思います"] },
    ],
  },
  {
    id: "talk_chotto",
    group: "soft",
    title: "ちょっと…",
    meaning: "a gentle no, or getting attention",
    instead: "できません",
    use: "As an answer it means “that's difficult”. People rarely say a plain no.",
    examples: [
      { japanese: "明日はちょっと…。", reading: "あしたは ちょっと…。", english: "Tomorrow is a bit difficult…" },
      { japanese: "ちょっといい？", reading: "ちょっと いい？", english: "Got a second?" },
    ],
    questions: [
      { text: "「今晩、飲みに行かない？」「ごめん、今日は＿…。」", clue: "“Drinks tonight?” “Sorry, today is a bit…”", answer: "ちょっと", wrong: ["とても", "もっと", "ずっと"] },
      { text: "すみません、＿いいですか。", clue: "Excuse me, do you have a moment?", answer: "ちょっと", wrong: ["もっと", "ずっと", "きっと"] },
    ],
  },
  {
    id: "talk_toka",
    group: "soft",
    title: "〜とか",
    meaning: "or something, things like",
    instead: "〜や〜など",
    use: "Gives one example and leaves room for others, which makes an invitation softer.",
    examples: [
      { japanese: "カフェとか行かない？", reading: "かふぇとか いかない？", english: "Want to go to a café or something?" },
      { japanese: "休みの日は、料理とかしてる。", reading: "やすみのひは、りょうりとか してる。", english: "On days off I cook and things like that." },
    ],
    questions: [
      { text: "週末、映画＿見ない？", clue: "Want to see a film or something this weekend?", answer: "とか", wrong: ["しか", "より", "まで"] },
      { text: "お茶＿、飲む？", clue: "Want some tea or something?", answer: "とか", wrong: ["しか", "ほど", "より"] },
    ],
  },
  {
    id: "talk_shi",
    group: "soft",
    title: "〜し",
    meaning: "and besides, for one thing",
    use: "Lists reasons. One し alone hints that there are others.",
    examples: [
      { japanese: "今日は雨だし、家にいよう。", reading: "きょうは あめだし、いえに いよう。", english: "It's raining and all, so let's stay home." },
      { japanese: "安いし、おいしいし、最高。", reading: "やすいし、おいしいし、さいこう。", english: "It's cheap, it's tasty, it's perfect." },
    ],
    questions: [
      { text: "もう遅い＿、帰ろう。", clue: "It's late and all, so let's go home.", answer: "し", wrong: ["のに", "まで", "けど"] },
      { text: "この店、安い＿、駅から近いし、いいね。", clue: "This place is cheap, and it's near the station too. I like it.", answer: "し", wrong: ["のに", "なら", "より"] },
    ],
  },
  {
    id: "talk_bakka",
    group: "daily",
    title: "〜ばっか / 〜ばっかり",
    meaning: "nothing but, always",
    instead: "〜ばかり",
    use: "Often a small complaint.",
    examples: [
      { japanese: "ゲームばっかしてる。", reading: "げーむばっか してる。", english: "All you do is play games." },
      { japanese: "肉ばっかり食べてる。", reading: "にくばっかり たべてる。", english: "You eat nothing but meat." },
    ],
    questions: [
      { text: "最近、雨＿だね。", clue: "Lately it's nothing but rain.", answer: "ばっか", wrong: ["しか", "ほど", "より"] },
      { text: "あの人、文句＿言ってる。", clue: "That person does nothing but complain.", answer: "ばっか", wrong: ["しか", "ほど", "より"] },
    ],
  },
  {
    id: "talk_tara",
    group: "daily",
    title: "〜たら",
    meaning: "when, if, once",
    use: "The most useful “if” in conversation. It works for requests, where 〜と does not.",
    examples: [
      { japanese: "着いたら、連絡して。", reading: "ついたら、れんらくして。", english: "Message me when you arrive." },
      { japanese: "時間があったら、来てね。", reading: "じかんが あったら、きてね。", english: "Come if you have time." },
    ],
    questions: [
      { text: "駅に＿、電話して。", clue: "Call me when you get to the station.", answer: "着いたら", wrong: ["着くと", "着いても", "着くのに"] },
      { text: "雨が＿、どうする？", clue: "What do we do if it rains?", answer: "降ったら", wrong: ["降って", "降るのに", "降りながら"] },
    ],
  },
  {
    id: "talk_tara_dou",
    group: "daily",
    title: "〜たら？",
    meaning: "why not…? (advice)",
    instead: "〜たらどうですか",
    use: "Friendly advice. The どう is dropped.",
    examples: [
      { japanese: "先生に聞いてみたら？", reading: "せんせいに きいてみたら？", english: "Why not ask the teacher?" },
      { japanese: "ちょっと休んだら？", reading: "ちょっと やすんだら？", english: "How about taking a break?" },
    ],
    questions: [
      { text: "疲れた顔してるよ。早く＿？", clue: "You look tired. Why not go to bed early?", answer: "寝たら", wrong: ["寝ても", "寝るのに", "寝たっけ"] },
      { text: "病院に＿？", clue: "Why don't you see a doctor?", answer: "行ったら", wrong: ["行くのに", "行っても", "行きながら"] },
    ],
  },
  {
    id: "talk_nai_q",
    group: "daily",
    title: "〜ない？",
    meaning: "want to…? (inviting)",
    instead: "〜ませんか",
    use: "A negative question is the normal way to invite someone.",
    examples: [
      { japanese: "一緒に食べない？", reading: "いっしょに たべない？", english: "Want to eat together?" },
      { japanese: "今度、遊びに来ない？", reading: "こんど、あそびに こない？", english: "Want to come over sometime?" },
    ],
    questions: [
      { text: "日曜日、海に＿？", clue: "Want to go to the sea on Sunday?", answer: "行かない", wrong: ["行かなかった", "行くな", "行けなかった"] },
      { text: "ちょっと＿？", clue: "Want to take a short break?", answer: "休まない", wrong: ["休むな", "休まなかった", "休めなかった"] },
    ],
  },
  {
    id: "talk_kureru",
    group: "daily",
    title: "〜てくれる？",
    meaning: "could you…? / did it for me",
    instead: "〜てくれますか",
    use: "Use it for things others do for you. Leaving out くれた can sound ungrateful.",
    examples: [
      { japanese: "窓、開けてくれる？", reading: "まど、あけてくれる？", english: "Could you open the window?" },
      { japanese: "友だちが手伝ってくれた。", reading: "ともだちが てつだってくれた。", english: "A friend helped me." },
    ],
    questions: [
      { text: "ちょっと、それ＿？", clue: "Could you pass me that?", answer: "取ってくれる", wrong: ["取ってあげる", "取ってもいい", "取っちゃった"] },
      { text: "兄が駅まで＿。", clue: "My brother took me to the station.", answer: "送ってくれた", wrong: ["送ってあげた", "送ってもらった", "送っといた"] },
    ],
  },
  {
    id: "talk_morau",
    group: "daily",
    title: "〜てもらう",
    meaning: "have someone do it for me",
    use: "〜てもらっていいですか is a common, polite way to ask a favour.",
    examples: [
      { japanese: "友だちに教えてもらった。", reading: "ともだちに おしえてもらった。", english: "I had a friend teach me." },
      { japanese: "ここに名前、書いてもらっていいですか。", reading: "ここに なまえ、かいてもらって いいですか。", english: "Could you write your name here?" },
    ],
    questions: [
      { text: "母に服を＿。", clue: "I had my mother buy me some clothes.", answer: "買ってもらった", wrong: ["買ってくれた", "買ってあげた", "買っちゃった"] },
      { text: "写真、＿いいですか。", clue: "Could you take a photo for me?", answer: "撮ってもらって", wrong: ["撮ってくれて", "撮られて", "撮らなくて"] },
    ],
  },
  {
    id: "talk_te_ii",
    group: "daily",
    title: "〜ていい？",
    meaning: "is it okay if I…?",
    instead: "〜てもいいですか",
    use: "The も is often dropped with friends. Keep the full form with strangers.",
    examples: [
      { japanese: "ここ、座っていい？", reading: "ここ、すわっていい？", english: "Is it okay if I sit here?" },
      { japanese: "写真、撮ってもいいですか。", reading: "しゃしん、とってもいいですか。", english: "May I take a photo?" },
    ],
    questions: [
      { text: "これ、＿？", clue: "Can I eat this?", answer: "食べていい", wrong: ["食べるな", "食べちゃった", "食べてる"] },
      { text: "窓、＿？", clue: "Is it okay if I open the window?", answer: "開けていい", wrong: ["開けといた", "開けすぎ", "開けたっけ"] },
    ],
  },
  {
    id: "talk_hougaii",
    group: "daily",
    title: "〜たほうがいい",
    meaning: "you'd better",
    use: "Advice, a little stronger than 〜たら？ For “better not”, use 〜ないほうがいい.",
    examples: [
      { japanese: "早く寝たほうがいいよ。", reading: "はやく ねたほうが いいよ。", english: "You should go to bed early." },
      { japanese: "傘、持っていったほうがいいよ。", reading: "かさ、もっていったほうが いいよ。", english: "You'd better take an umbrella." },
    ],
    questions: [
      { text: "熱があるなら、＿いいよ。", clue: "If you have a fever, you should rest.", answer: "休んだほうが", wrong: ["休みほうが", "休んだのが", "休んだから"] },
      { text: "ここ、危ないから、＿いいよ。", clue: "It's dangerous here, so you'd better not go in.", answer: "入らないほうが", wrong: ["入ったほうが", "入らなかったほうが", "入らないのが"] },
    ],
  },
  {
    id: "talk_sugiru",
    group: "daily",
    title: "〜すぎる / 〜すぎた",
    meaning: "too much",
    use: "Joins the ます stem of a verb, or an adjective without い.",
    examples: [
      { japanese: "食べすぎた。", reading: "たべすぎた。", english: "I ate too much." },
      { japanese: "これ、高すぎない？", reading: "これ、たかすぎない？", english: "Isn't this too expensive?" },
    ],
    questions: [
      { text: "昨日、＿。", clue: "I drank too much yesterday.", answer: "飲みすぎた", wrong: ["飲むすぎた", "飲んですぎた", "飲みたすぎた"] },
      { text: "このスープ、＿。", clue: "This soup is too spicy.", answer: "辛すぎる", wrong: ["辛いすぎる", "辛くすぎる", "辛すぎない"] },
    ],
  },
  {
    id: "talk_koto_aru",
    group: "daily",
    title: "〜たことある",
    meaning: "have done it before",
    instead: "〜たことがあります",
    use: "が is usually dropped. Good for getting to know people.",
    examples: [
      { japanese: "日本に行ったことある？", reading: "にほんに いったこと ある？", english: "Have you ever been to Japan?" },
      { japanese: "まだ食べたことない。", reading: "まだ たべたこと ない。", english: "I've never eaten it." },
    ],
    questions: [
      { text: "納豆、＿？", clue: "Have you ever eaten natto?", answer: "食べたことある", wrong: ["食べることある", "食べてことある", "食べことある"] },
      { text: "富士山に＿。", clue: "I've never climbed Mount Fuji.", answer: "登ったことない", wrong: ["登ることない", "登ってことない", "登りことない"] },
    ],
  },
  {
    id: "talk_temiru",
    group: "daily",
    title: "〜てみる",
    meaning: "try it and see",
    use: "For trying something out. In shops, 〜てみてもいいですか is all you need.",
    examples: [
      { japanese: "これ、食べてみて。", reading: "これ、たべてみて。", english: "Try this." },
      { japanese: "一回やってみる。", reading: "いっかい やってみる。", english: "I'll give it a go." },
    ],
    questions: [
      { text: "この服、＿いいですか。", clue: "May I try these clothes on?", answer: "着てみて", wrong: ["着てあって", "着すぎて", "着たくて"] },
      { text: "一度、あの店に＿。", clue: "I'd like to try going to that place once.", answer: "行ってみたい", wrong: ["行きたかった", "行っといた", "行っちゃった"] },
    ],
  },
  {
    id: "talk_youkana",
    group: "daily",
    title: "〜ようかな",
    meaning: "maybe I'll…",
    instead: "〜ようと思います",
    use: "Thinking aloud about what to do.",
    examples: [
      { japanese: "今日は早く寝ようかな。", reading: "きょうは はやく ねようかな。", english: "Maybe I'll go to bed early today." },
      { japanese: "何食べようかな。", reading: "なに たべようかな。", english: "What shall I eat?" },
    ],
    questions: [
      { text: "新しい靴、＿かな。", clue: "Maybe I'll buy new shoes.", answer: "買おう", wrong: ["買い", "買って", "買え"] },
      { text: "明日、何＿かな。", clue: "What shall I wear tomorrow?", answer: "着よう", wrong: ["着て", "着ろ", "着た"] },
    ],
  },
  {
    id: "talk_un",
    group: "react",
    title: "うん / うんうん",
    meaning: "mm, yes, I'm with you",
    instead: "はい",
    use: "Said while the other person is still talking, to show you are listening. With a stranger or a boss, use はい.",
    examples: [
      { japanese: "うん、行く。", reading: "うん、いく。", english: "Yeah, I'm going." },
      { japanese: "うんうん、それで？", reading: "うんうん、それで？", english: "Mm-hm, and then?" },
    ],
    questions: [
      { text: "「明日、来る？」「＿、行くよ。」", clue: "Yeah, I'll come.", answer: "うん", wrong: ["ううん", "いいえ", "まさか"] },
      { text: "「昨日ね…」「＿、それで？」", clue: "Mm-hm, and then?", answer: "うんうん", wrong: ["ううん", "いやいや", "さようなら"] },
    ],
  },
  {
    id: "talk_naruhodo",
    group: "react",
    title: "なるほど",
    meaning: "I see, that makes sense",
    instead: "そうですか",
    use: "For when something has just become clear to you. Avoid saying it to someone above you.",
    examples: [
      { japanese: "なるほど、そういうことか。", reading: "なるほど、そういうことか。", english: "I see, so that's how it is." },
      { japanese: "あ、なるほどね。", reading: "あ、なるほどね。", english: "Ah, got it." },
    ],
    questions: [
      { text: "「駅が近いから、高いんだよ。」「＿ね。」", clue: "Ah, that makes sense.", answer: "なるほど", wrong: ["いらっしゃい", "おやすみ", "いただきます"] },
      { text: "＿、そういうことか。", clue: "I see, so that's it.", answer: "なるほど", wrong: ["もしもし", "ごちそうさま", "よろしく"] },
    ],
  },
  {
    id: "talk_tashikani",
    group: "react",
    title: "たしかに",
    meaning: "true, good point",
    instead: "そのとおりです",
    use: "Agreeing with a point the other person made.",
    examples: [
      { japanese: "たしかに、ちょっと高いね。", reading: "たしかに、ちょっと たかいね。", english: "True, it is a bit expensive." },
      { japanese: "あー、たしかに。", reading: "あー、たしかに。", english: "Ah, good point." },
    ],
    questions: [
      { text: "「この店、いつも混んでるね。」「＿。」", clue: "True, it does.", answer: "たしかに", wrong: ["ただいま", "おかえり", "いってきます"] },
      { text: "「バスのほうが安いよ。」「あ、＿。」", clue: "Ah, good point.", answer: "たしかに", wrong: ["どういたしまして", "おだいじに", "おはよう"] },
    ],
  },
  {
    id: "talk_wakaru",
    group: "react",
    title: "わかる！ / それな",
    meaning: "I know, same here",
    instead: "私もそう思います",
    use: "わかる is safe with any friend. それな is young, very casual slang.",
    examples: [
      { japanese: "月曜日、眠いよね。わかる。", reading: "げつようび、ねむいよね。わかる。", english: "Mondays are sleepy. I know." },
      { japanese: "それな！", reading: "それな！", english: "So true!" },
    ],
    questions: [
      { text: "「朝、起きられないよね。」「＿！」", clue: "I know, right!", answer: "わかる", wrong: ["わからない", "ちがう", "しらない"] },
      { text: "「この歌、いいよね。」「＿！」", clue: "So true!", answer: "それな", wrong: ["それで", "それから", "それでは"] },
    ],
  },
  {
    id: "talk_etto",
    group: "react",
    title: "えっと / あの",
    meaning: "um… / excuse me…",
    instead: "そうですね…",
    use: "えっと buys time to think. あの gets someone's attention before you ask.",
    examples: [
      { japanese: "えっと、三つかな。", reading: "えっと、みっつかな。", english: "Um, three, I think." },
      { japanese: "あの、すみません。", reading: "あの、すみません。", english: "Um, excuse me." },
    ],
    questions: [
      { text: "「何人ですか。」「＿、四人です。」", clue: "Um, four of us.", answer: "えっと", wrong: ["もっと", "ずっと", "きっと"] },
      { text: "＿、すみません。これ、落ちましたよ。", clue: "Um, excuse me, you dropped this.", answer: "あの", wrong: ["この", "その", "どの"] },
    ],
  },
  {
    id: "talk_nanka",
    group: "react",
    title: "なんか",
    meaning: "like, sort of",
    instead: "なんとなく",
    use: "Fills a gap or softens what comes next. Very common between friends; too many sound vague.",
    examples: [
      { japanese: "なんか、今日は寒いね。", reading: "なんか、きょうは さむいね。", english: "It's kind of cold today, huh?" },
      { japanese: "なんか変だよ。", reading: "なんか へんだよ。", english: "Something's kind of off." },
    ],
    questions: [
      { text: "＿、いいにおいがする。", clue: "Something smells kind of good.", answer: "なんか", wrong: ["なんで", "なんじ", "なんにん"] },
      { text: "この部屋、＿暑くない？", clue: "Isn't this room sort of hot?", answer: "なんか", wrong: ["なんこ", "なんさい", "なんまい"] },
    ],
  },
  {
    id: "talk_maa",
    group: "react",
    title: "まあ / まあね",
    meaning: "well… / sort of",
    instead: "そうですね、少し",
    use: "A half yes. It keeps you from sounding too sure or too proud.",
    examples: [
      { japanese: "「上手だね。」「まあね。」", reading: "じょうずだね。まあね。", english: "“You're good.” “Well, sort of.”" },
      { japanese: "まあ、いいか。", reading: "まあ、いいか。", english: "Oh well, never mind." },
    ],
    questions: [
      { text: "「仕事はどう？」「＿、大変だけど楽しいよ。」", clue: "Well, it's hard but fun.", answer: "まあ", wrong: ["まだ", "まず", "また"] },
      { text: "「料理、得意なんだね。」「＿ね。」", clue: "Well, sort of.", answer: "まあ", wrong: ["もう", "よく", "もっと"] },
    ],
  },
  {
    id: "talk_teiuka",
    group: "react",
    title: "っていうか",
    meaning: "or rather, actually",
    instead: "というより",
    use: "Fixes what was just said, or changes the subject. Casual only.",
    examples: [
      { japanese: "寒い。っていうか、痛い。", reading: "さむい。っていうか、いたい。", english: "It's cold. Actually, it hurts." },
      { japanese: "っていうか、今何時？", reading: "っていうか、いま なんじ？", english: "Anyway, what time is it?" },
    ],
    questions: [
      { text: "高い。＿、高すぎる。", clue: "It's expensive. Or rather, far too expensive.", answer: "っていうか", wrong: ["だから", "それで", "なのに"] },
      { text: "＿、宿題やった？", clue: "Anyway, did you do the homework?", answer: "っていうか", wrong: ["どういたしまして", "おかげさまで", "いらっしゃいませ"] },
    ],
  },
  {
    id: "talk_daijoubu_no",
    group: "shop",
    title: "大丈夫です",
    meaning: "no thank you, I'm fine",
    instead: "いりません / 結構です",
    use: "The usual soft way to say no at a till. It can also mean yes, it's fine, so add a small wave or a shake of the head.",
    examples: [
      { japanese: "「袋いりますか。」「あ、大丈夫です。」", reading: "ふくろ いりますか。あ、だいじょうぶです。", english: "“Need a bag?” “Oh, no thanks.”" },
      { japanese: "おはしは大丈夫です。", reading: "おはしは だいじょうぶです。", english: "I don't need chopsticks, thanks." },
    ],
    questions: [
      { text: "「レシートはいりますか。」「あ、＿です。」", clue: "No thanks, I'm fine.", answer: "大丈夫", wrong: ["大切", "大変", "大人"] },
      { text: "「お水、もう一杯どうですか。」「いえ、＿です。」", clue: "No, I'm fine, thanks.", answer: "大丈夫", wrong: ["上手", "便利", "有名"] },
    ],
  },
  {
    id: "talk_de_ii",
    group: "shop",
    title: "〜でいい / 〜で大丈夫",
    meaning: "this will do",
    instead: "これがいいです",
    use: "Accepts something as good enough. これがいい is warmer when it is really what you want.",
    examples: [
      { japanese: "水でいいよ。", reading: "みずで いいよ。", english: "Water's fine." },
      { japanese: "このままで大丈夫です。", reading: "このままで だいじょうぶです。", english: "It's fine as it is." },
    ],
    questions: [
      { text: "「お茶とジュース、どっち？」「お茶＿いいよ。」", clue: "Tea will do.", answer: "で", wrong: ["を", "に", "へ"] },
      { text: "袋はいいです。このまま＿大丈夫です。", clue: "It's fine as it is.", answer: "で", wrong: ["を", "が", "と"] },
    ],
  },
  {
    id: "talk_ni_narimasu",
    group: "shop",
    title: "〜になります",
    meaning: "here is, or that comes to",
    instead: "〜です",
    use: "Shop and restaurant staff say it when they give a price or put something down. Learn to hear it; you don't need to say it.",
    examples: [
      { japanese: "八百円になります。", reading: "はっぴゃくえんに なります。", english: "That comes to 800 yen." },
      { japanese: "こちら、コーヒーになります。", reading: "こちら、コーヒーに なります。", english: "Here's your coffee." },
    ],
    questions: [
      { text: "お会計、千円＿なります。", clue: "That will be 1,000 yen.", answer: "に", wrong: ["を", "で", "へ"] },
      { text: "こちら、カレーに＿。", clue: "Here is your curry.", answer: "なります", wrong: ["あります", "います", "します"] },
    ],
  },
  {
    id: "talk_otsukare",
    group: "set",
    title: "お疲れさま",
    meaning: "good work, thanks, bye",
    instead: "さようなら",
    use: "The everyday hello and goodbye at work, school clubs and part-time jobs. To a friend: おつかれ！",
    examples: [
      { japanese: "お疲れさまです。", reading: "おつかれさまです。", english: "Hello. / Thanks for your work." },
      { japanese: "おつかれ！また明日。", reading: "おつかれ！また あした。", english: "Good job! See you tomorrow." },
    ],
    questions: [
      { text: "仕事の後で：「お先に。」「＿です。」", clue: "Leaving work: thanks for today.", answer: "お疲れさま", wrong: ["おやすみなさい", "いってきます", "いただきます"] },
      { text: "バイトの後の友達に：「＿！また明日。」", clue: "To a friend after a shift: good job!", answer: "おつかれ", wrong: ["おかえり", "ただいま", "おはよう"] },
    ],
  },
  {
    id: "talk_yoroshiku",
    group: "set",
    title: "よろしくお願いします",
    meaning: "thanks in advance, glad to work with you",
    instead: "よろしくお願いいたします",
    use: "Said after introducing yourself, or when you leave something in another person's hands. Friends say よろしく.",
    examples: [
      { japanese: "これから、よろしくお願いします。", reading: "これから、よろしく おねがいします。", english: "I look forward to working with you." },
      { japanese: "じゃあ、よろしく！", reading: "じゃあ、よろしく！", english: "Thanks, I'm counting on you!" },
    ],
    questions: [
      { text: "はじめまして、リーです。＿お願いします。", clue: "Nice to meet you, I'm Lee.", answer: "よろしく", wrong: ["ゆっくり", "まっすぐ", "ちょうど"] },
      { text: "「予約、しておくね。」「ありがとう、＿！」", clue: "Thanks, I'll leave it to you!", answer: "よろしく", wrong: ["おかえり", "いってらっしゃい", "ごめんください"] },
    ],
  },
  {
    id: "talk_sumimasen",
    group: "set",
    title: "すみません（ありがとう）",
    meaning: "thank you (for your trouble)",
    instead: "ありがとうございます",
    use: "People often say すみません where English says thank you, when someone went to some trouble for them.",
    examples: [
      { japanese: "あ、すみません。ありがとうございます。", reading: "あ、すみません。ありがとうございます。", english: "Oh, thank you so much." },
      { japanese: "わざわざすみません。", reading: "わざわざ すみません。", english: "Thank you for going out of your way." },
    ],
    questions: [
      { text: "誰かがドアを開けてくれた：「あ、＿。」", clue: "Someone held the door: oh, thank you.", answer: "すみません", wrong: ["いりません", "わかりません", "ありません"] },
      { text: "わざわざ＿。", clue: "Thank you for going to the trouble.", answer: "すみません", wrong: ["しりません", "できません", "ちがいます"] },
    ],
  },
  {
    id: "talk_ojama",
    group: "set",
    title: "お邪魔します / お先に",
    meaning: "may I come in / I'm off first",
    instead: "入ってもいいですか",
    use: "Fixed phrases: お邪魔します as you step into someone's home, お先に失礼します when you leave work before others.",
    examples: [
      { japanese: "お邪魔します。", reading: "おじゃまします。", english: "Thank you for having me." },
      { japanese: "お先に失礼します。", reading: "おさきに しつれいします。", english: "I'm heading off first." },
    ],
    questions: [
      { text: "友達の家に入るとき：「＿します。」", clue: "Stepping into a friend's home.", answer: "お邪魔", wrong: ["お願い", "お疲れ", "お休み"] },
      { text: "先に帰るとき：「＿に失礼します。」", clue: "Leaving before the others.", answer: "お先", wrong: ["お後", "お前", "お外"] },
    ],
  },
  {
    id: "talk_meccha",
    group: "words",
    title: "めっちゃ",
    meaning: "really, super",
    instead: "とても",
    use: "Began in Kansai, now heard everywhere among younger people. Use とても with people you should be polite to.",
    examples: [
      { japanese: "めっちゃおいしい！", reading: "めっちゃ おいしい！", english: "So good!" },
      { japanese: "今日、めっちゃ暑いね。", reading: "きょう、めっちゃ あついね。", english: "It's super hot today." },
    ],
    questions: [
      { text: "この映画、＿面白かった！", clue: "That film was really fun!", answer: "めっちゃ", wrong: ["あまり", "まだ", "もし"] },
      { text: "テストが＿難しかった。", clue: "The test was super hard.", answer: "めっちゃ", wrong: ["あまり", "いつ", "もし"] },
    ],
  },
  {
    id: "talk_yabai",
    group: "words",
    title: "やばい",
    meaning: "oh no, or amazing",
    instead: "大変だ / すごい",
    use: "Bad news or great news, the tone tells you which. Very casual.",
    examples: [
      { japanese: "やばい、遅れる！", reading: "やばい、おくれる！", english: "Oh no, I'll be late!" },
      { japanese: "このケーキ、やばい！", reading: "この ケーキ、やばい！", english: "This cake is unreal!" },
    ],
    questions: [
      { text: "＿、財布忘れた！", clue: "Oh no, I forgot my wallet!", answer: "やばい", wrong: ["やさしい", "やすい", "やわらかい"] },
      { text: "「このラーメン、どう？」「＿、おいしすぎる！」", clue: "Unreal, it's too good!", answer: "やばい", wrong: ["まずい", "ねむい", "せまい"] },
    ],
  },
  {
    id: "talk_maji",
    group: "words",
    title: "まじで？ / まじ",
    meaning: "seriously, really",
    instead: "本当ですか",
    use: "For surprise among friends. With others, ほんとですか.",
    examples: [
      { japanese: "えっ、まじで？", reading: "えっ、まじで？", english: "What, seriously?" },
      { japanese: "まじで助かった。", reading: "まじで たすかった。", english: "That really saved me." },
    ],
    questions: [
      { text: "「宝くじ、当たった！」「えっ、＿？」", clue: "What, seriously?", answer: "まじで", wrong: ["どうぞ", "ゆっくり", "まっすぐ"] },
      { text: "ありがとう、＿助かった。", clue: "Thanks, that really saved me.", answer: "まじで", wrong: ["まるで", "まだ", "まず"] },
    ],
  },
  {
    id: "talk_zenzen",
    group: "words",
    title: "全然いい / 全然大丈夫",
    meaning: "totally fine",
    instead: "まったく問題ありません",
    use: "Textbooks pair 全然 with a negative. In talk it also strengthens “fine” and “good”.",
    examples: [
      { japanese: "全然大丈夫だよ。", reading: "ぜんぜん だいじょうぶだよ。", english: "It's totally fine." },
      { japanese: "「遅れてごめん。」「全然いいよ。」", reading: "おくれてごめん。ぜんぜん いいよ。", english: "“Sorry I'm late.” “No problem at all.”" },
    ],
    questions: [
      { text: "「ごめんね。」「＿大丈夫！」", clue: "Totally fine!", answer: "全然", wrong: ["全部", "多分", "一番"] },
      { text: "「これ、使ってもいい？」「＿いいよ。」", clue: "Sure, no problem at all.", answer: "全然", wrong: ["全部", "半分", "時々"] },
    ],
  },
  {
    id: "talk_ranuki",
    group: "fast",
    title: "食べれる / 見れる",
    meaning: "can eat, can see (ら left out)",
    instead: "食べられる / 見られる",
    use: "Very common in talk, especially under 60. Write the ら in exams and at work.",
    examples: [
      { japanese: "納豆、食べれる？", reading: "なっとう、たべれる？", english: "Can you eat natto?" },
      { japanese: "明日、来れる？", reading: "あした、これる？", english: "Can you come tomorrow?" },
    ],
    questions: [
      { text: "朝早いけど、＿？（起きる）", clue: "It's early, can you get up?", answer: "起きれる", wrong: ["起きよう", "起きた", "起きろ"] },
      { text: "辛いの、＿？（食べる）", clue: "Can you eat spicy food?", answer: "食べれる", wrong: ["食べろ", "食べた", "食べよう"] },
    ],
  },
  {
    id: "talk_nai_n",
    group: "fast",
    title: "分かんない / 知んない",
    meaning: "don't know (ら becomes ん)",
    instead: "分からない / 知らない",
    use: "ら and る often turn into ん before ない in fast, casual talk.",
    examples: [
      { japanese: "ごめん、分かんない。", reading: "ごめん、わかんない。", english: "Sorry, I don't get it." },
      { japanese: "つまんないね。", reading: "つまんないね。", english: "This is boring, huh?" },
    ],
    questions: [
      { text: "この漢字の読み方、＿。", clue: "I don't know how to read this kanji.", answer: "分かんない", wrong: ["分かった", "分かる", "分かって"] },
      { text: "まだ＿。（帰らない）", clue: "I'm not going home yet.", answer: "帰んない", wrong: ["帰った", "帰って", "帰ろう"] },
    ],
  },
  {
    id: "talk_nakuteii",
    group: "fast",
    title: "〜なくていい",
    meaning: "don't have to",
    instead: "〜なくてもいいです",
    use: "The も usually drops.",
    examples: [
      { japanese: "靴は脱がなくていいよ。", reading: "くつは ぬがなくていいよ。", english: "You don't need to take your shoes off." },
      { japanese: "急がなくていいからね。", reading: "いそがなくて いいからね。", english: "No need to hurry." },
    ],
    questions: [
      { text: "日曜日だから、早く＿いい。", clue: "It's Sunday, so no need to get up early.", answer: "起きなくて", wrong: ["起きて", "起きないで", "起きたら"] },
      { text: "もう払ったから、＿いいよ。", clue: "I've paid, so you don't need to.", answer: "払わなくて", wrong: ["払って", "払うと", "払えば"] },
    ],
  },
  {
    id: "talk_teku",
    group: "fast",
    title: "〜てく / 〜てって",
    meaning: "go (doing it), do it before you go",
    instead: "〜ていく / 〜ていって",
    use: "The い of いく drops.",
    examples: [
      { japanese: "傘、持ってく？", reading: "かさ、もってく？", english: "Taking an umbrella?" },
      { japanese: "お茶、飲んでって。", reading: "おちゃ、のんでって。", english: "Have some tea before you go." },
    ],
    questions: [
      { text: "雨だから、傘＿ね。", clue: "It's raining, so I'll take an umbrella.", answer: "持ってく", wrong: ["持ってた", "持たない", "持ちたい"] },
      { text: "せっかくだから、ご飯＿。", clue: "Since you're here, stay and eat.", answer: "食べてって", wrong: ["食べないで", "食べなくて", "食べたくて"] },
    ],
  },
  {
    id: "talk_temoratte",
    group: "ask",
    title: "〜てもらっていい？",
    meaning: "a soft way to ask a favour",
    instead: "〜てください",
    use: "A soft request, common from friends and shop staff alike. Politely: 〜てもらってもいいですか.",
    examples: [
      { japanese: "ちょっと持ってもらっていい？", reading: "ちょっと もって もらっていい？", english: "Could you hold this a sec?" },
      { japanese: "お名前、書いてもらってもいいですか。", reading: "おなまえ、かいて もらっても いいですか。", english: "Could I ask you to write your name?" },
    ],
    questions: [
      { text: "写真、撮って＿いい？", clue: "Could you take a photo?", answer: "もらって", wrong: ["あげて", "くれて", "いって"] },
      { text: "ドア、閉めてもらって＿ですか。", clue: "Could you close the door?", answer: "もいい", wrong: ["はだめ", "もない", "がいる"] },
    ],
  },
  {
    id: "talk_kunai",
    group: "ask",
    title: "〜くない？",
    meaning: "asking the other person to agree",
    instead: "〜くないですか",
    use: "With a rising voice it asks the other person to agree. It is not a real negative.",
    examples: [
      { japanese: "これ、おいしくない？", reading: "これ、おいしくない？", english: "Isn't this good?" },
      { japanese: "今日、寒くない？", reading: "きょう、さむくない？", english: "Isn't it cold today?" },
    ],
    questions: [
      { text: "あの犬、＿？", clue: "Isn't that dog cute?", answer: "かわいくない", wrong: ["かわいかった", "かわいくて", "かわいければ"] },
      { text: "この部屋、ちょっと＿？", clue: "Isn't this room a bit hot?", answer: "暑くない", wrong: ["暑くて", "暑ければ", "暑かろう"] },
    ],
  },
  {
    id: "talk_ndesukedo",
    group: "ask",
    title: "〜んですけど",
    meaning: "the thing is… (so, help me)",
    instead: "〜たいのですが",
    use: "Opens a request politely: say your situation and let the other person offer.",
    examples: [
      { japanese: "予約したいんですけど。", reading: "よやくしたいんですけど。", english: "I'd like to make a booking…" },
      { japanese: "駅に行きたいんですけど。", reading: "えきに いきたいんですけど。", english: "I'm trying to get to the station…" },
    ],
    questions: [
      { text: "すみません、道に迷った＿。", clue: "Excuse me, I'm lost…", answer: "んですけど", wrong: ["でしょう", "ましょう", "ください"] },
      { text: "これ、交換したい＿。", clue: "I'd like to exchange this…", answer: "んですけど", wrong: ["ませんか", "ましょうか", "でした"] },
    ],
  },
  {
    id: "talk_kanji",
    group: "vague",
    title: "〜感じ",
    meaning: "sort of like, the feel of it",
    instead: "〜ような様子",
    use: "Sums something up without pinning it down.",
    examples: [
      { japanese: "いい感じだね。", reading: "いい かんじだね。", english: "That's looking good." },
      { japanese: "ちょっと疲れてる感じ？", reading: "ちょっと つかれてる かんじ？", english: "You seem a bit tired?" },
    ],
    questions: [
      { text: "その服、いい＿だね。", clue: "Those clothes look nice on you.", answer: "感じ", wrong: ["漢字", "時間", "返事"] },
      { text: "「パーティー、どうだった？」「にぎやかな＿。」", clue: "Sort of lively.", answer: "感じ", wrong: ["漢字", "用事", "字引"] },
    ],
  },
  {
    id: "talk_toriaezu",
    group: "vague",
    title: "とりあえず",
    meaning: "for now, to start with",
    instead: "まず / ひとまず",
    use: "Do this first and decide the rest later. Often heard when ordering drinks.",
    examples: [
      { japanese: "とりあえず、お水ください。", reading: "とりあえず、おみず ください。", english: "Water for now, please." },
      { japanese: "とりあえず行ってみよう。", reading: "とりあえず いってみよう。", english: "Let's just go and see." },
    ],
    questions: [
      { text: "＿、座ろうか。", clue: "Let's sit down for now.", answer: "とりあえず", wrong: ["とうとう", "ときどき", "とても"] },
      { text: "「ご注文は？」「＿、お茶をください。」", clue: "Tea to start with, please.", answer: "とりあえず", wrong: ["たいてい", "たまに", "たぶん"] },
    ],
  },
  {
    id: "talk_ichiou",
    group: "vague",
    title: "一応",
    meaning: "more or less, just in case",
    instead: "念のため",
    use: "“Yes, but don't count on it too much”, or “to be safe”.",
    examples: [
      { japanese: "一応、できたよ。", reading: "いちおう、できたよ。", english: "It's done, more or less." },
      { japanese: "一応、傘持ってく。", reading: "いちおう、かさ もってく。", english: "I'll take an umbrella just in case." },
    ],
    questions: [
      { text: "晴れだけど、＿傘を持っていく。", clue: "It's sunny, but I'll take an umbrella just in case.", answer: "一応", wrong: ["一番", "一緒", "一日"] },
      { text: "「宿題した？」「＿、した。」", clue: "Sort of, yes.", answer: "一応", wrong: ["一番", "一緒", "一度も"] },
    ],
  },
  {
    id: "talk_mata",
    group: "vague",
    title: "また今度",
    meaning: "another time (a soft no)",
    instead: "行けません",
    use: "Turns an invitation down without saying no. Don't expect a date to follow.",
    examples: [
      { japanese: "ごめん、また今度ね。", reading: "ごめん、また こんどね。", english: "Sorry, another time." },
      { japanese: "また今度、ゆっくり。", reading: "また こんど、ゆっくり。", english: "Let's catch up properly some other time." },
    ],
    questions: [
      { text: "「今晩どう？」「ごめん、また＿。」", clue: "Sorry, another time.", answer: "今度", wrong: ["今朝", "今年", "今月"] },
      { text: "「カラオケ行かない？」「今日はちょっと…また＿ね。」", clue: "Not today… next time.", answer: "今度", wrong: ["昨日", "去年", "先週"] },
    ],
  },
];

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
];

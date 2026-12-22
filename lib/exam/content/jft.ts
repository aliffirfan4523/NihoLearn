import { g, h, l as conversation, r, v } from "./build";

// JFT-Basic asks its questions in the learner's own language, so the scenes here are in English.
const talk = (scene: string, line: string, choices: string, why: string) => ({ ...g("", line, choices, why, "talk"), point: undefined, ask: scene });
const word = (ask: string, text: string, choices: string, why: string, w?: string) => ({ ...v("context", text, choices, why, w), ask });
const l = (type: "task" | "point", scene: string, script: string, question: string, choices: string, why: string) => {
  const draft = conversation(type, "", script, question, choices, why);
  // Only the conversation is recorded. The scene and the question are printed.
  return { ...draft, ask: `${scene} ${question}`, script: draft.script!.slice(1, -1) };
};
const read = (type: "reading-word" | "writing", text: string, choices: string, why: string, w?: string) => v(type, text, choices, why, w);

export const jft = [
  word("What is this place?", "薬局", "A place that sells medicine|A place that sends mail|A place that lends books|A place that sells bread", "薬 is medicine and 薬局, やっきょく, is a pharmacy."),
  word("What does this sign tell you?", "禁煙", "No smoking|No parking|No entry|No photos", "禁 is forbidden and 煙 is smoke.", "禁煙"),
  word("What does this sign on a door tell you?", "引く", "Pull|Push|Stop|Open all day", "引く is pull. Push is 押す.", "引く"),
  word("Which word fits?", "ごみは決められた日に＿＿ください。", "出して|入れて|売って|借りて", "ごみを出す is to put the rubbish out."),
  word("Which word fits?", "熱が三十八＿＿あります。", "度|回|個|番", "Temperature is counted with 度.", "度"),
  word("Which word fits?", "具合が悪いので、仕事を＿＿ます。", "休み|急ぎ|始め|選び", "仕事を休む is to take the day off.", "休む"),
  word("Which word fits?", "荷物を送るために、郵便局で＿＿を払いました。", "料金|給料|両替|貯金", "料金 is a charge. 給料 is your pay, 両替 changing money and 貯金 savings.", "料金"),
  word("Which word means the opposite of 安全?", "安全", "危険|便利|丈夫|親切", "安全 is safe and 危険 is dangerous.", "危険"),
  read("reading-word", "【非常口】はあちらです。", "ひじょうぐち|ひじょうくち|ひしょうぐち|ひじょこう", "口 becomes ぐち here: emergency exit."),
  read("reading-word", "ここは【駐車】禁止です。", "ちゅうしゃ|じゅうしゃ|ちゅうじゃ|ていしゃ", "駐車 is parking. ていしゃ, 停車, is stopping for a short time.", "駐車"),
  read("writing", "【うけつけ】で名前を書いてください。", "受付|受村|授付|受封", "受付 is a reception desk.", "受付"),
  read("writing", "この電車は次の駅で【とまります】。", "止まります|上まります|正まります|泊まります", "止まる is to stop. 泊まる, also とまる, is to stay the night.", "止まる"),

  talk("You arrive late for work. What do you say to your boss?", "＿＿", "遅れて、申し訳ありません。|お先に失礼します。|お疲れさまでした。|お待たせしましたか。", "申し訳ありません is a proper apology. The next two are said when leaving."),
  talk("You leave work before your colleagues. What do you say?", "＿＿", "お先に失礼します。|行ってきます。|ただいま。|お邪魔します。", "お先に失礼します excuses you for leaving first. 行ってきます is for leaving home."),
  talk("You did not catch what someone said. What do you say?", "＿＿", "すみません、もう一度お願いします。|すみません、もう少しください。|はい、もう言いました。|どうぞ、言ってください。", "もう一度 is one more time."),
  talk("A shop clerk asks you this. You do not need a bag. What do you say?", "「袋はご利用ですか。」「＿＿」", "いいえ、けっこうです。|はい、お願いします。|いいえ、ありません。|はい、袋です。", "けっこうです turns something down politely."),
  talk("You want to try on a shirt. What do you ask?", "「すみません、これを＿＿。」", "着てみてもいいですか|着てくれますか|着ませんか|着たことがありますか", "〜てみてもいいですか asks whether you may try."),
  talk("A colleague helps you carry a box. What do you say?", "「＿＿」", "手伝ってくれて、ありがとうございます。|手伝ってあげて、ありがとうございます。|手伝いましょうか。|手伝ったほうがいいですよ。", "They helped you, so 〜てくれて."),
  talk("You are going to a colleague's house for dinner. What do you say at the door?", "「どうぞ、上がってください。」「＿＿」", "お邪魔します。|ただいま。|いらっしゃい。|ごちそうさまでした。", "お邪魔します is said on entering someone's home."),
  talk("What goes in the gap?", "「この仕事、一人でできますか。」「はい、先月より早く＿＿。」", "できるようになりました|できてしまいました|できなくなりました|できるそうです", "A new ability: 〜ようになりました."),
  talk("What goes in the gap?", "危ないですから、機械に＿＿。", "触らないでください|触ってください|触ってもいいです|触りたいです", "It is dangerous, so do not touch."),
  talk("What goes in the gap?", "「昼ご飯は？」「まだです。これから＿＿ところです。」", "食べる|食べた|食べて|食べている", "これから is from now, so 食べるところ, about to eat."),
  talk("What goes in the gap?", "バスが来なかった＿＿、歩いて来ました。", "ので|のに|と|まで", "ので gives the reason."),
  talk("A colleague looks ill. What do you say?", "「顔色が悪いですね。＿＿。」", "早く帰ったほうがいいですよ|早く帰ってはいけません|早く帰りたいです|早く帰りましたか", "〜たほうがいい gives advice."),

  l("task", "Two people are talking at work.", "m: 明日は七時五十分に会社の前に集まってください。八時に車で出ます。\nf: はい。昼ご飯は持って行きますか。\nm: いいえ、向こうで食べます。帽子と手袋を持って来てください。", "What does the woman take tomorrow?", "A hat and gloves|Her lunch|A hat and her lunch|Her car", "Lunch is eaten there. 帽子 is a hat and 手袋 gloves."),
  l("task", "A woman is at a clinic.", "m: 今日はお風呂に入らないで、早く寝てください。\nf: 仕事は行ってもいいですか。\nm: 熱が下がるまで休んでください。水をたくさん飲んでくださいね。", "What may the woman do today?", "Drink a lot of water|Take a bath|Go to work|Eat nothing", "No bath and no work until the fever goes down. She should drink water."),
  l("task", "A man asks the way at a station.", "m: すみません、市役所へ行きたいんですが。\nf: 三番のバスに乗って、四つ目で降りてください。\nm: 三番で、四つ目ですね。", "What does the man do?", "Takes bus 3 and gets off at the fourth stop|Takes bus 4 and gets off at the third stop|Takes bus 3 and gets off at the third stop|Walks to the city office", "三番 is bus number 3, and 四つ目 is the fourth stop."),
  l("task", "A woman explains the rubbish days.", "f: 燃えるごみは月曜日と木曜日です。瓶と缶は第二水曜日に出してください。朝八時までにお願いします。", "When are bottles and cans collected?", "The second Wednesday of the month|Every Wednesday|Monday and Thursday|The second Monday of the month", "瓶 and 缶 are bottles and cans, and 第二水曜日 is the second Wednesday."),
  l("task", "A manager is talking to a member of staff.", "f: リンさん、テーブルを拭いたら、床を掃除してください。\nm: はい。お皿も洗いますか。\nf: お皿は木村さんがやっています。", "What does Rin do first?", "Wipes the tables|Cleans the floor|Washes the dishes|Calls Kimura", "テーブルを拭いたら, after wiping the tables, comes the floor."),
  l("point", "Two people are talking about a day off.", "m: 休みの日は何をしていますか。\nf: 前はよく買い物に行きましたが、最近はうちで料理を作っています。\nm: いいですね。", "What does the woman do on her days off these days?", "She cooks at home|She goes shopping|She eats out|She works", "前は is before and 最近は is these days."),
  l("point", "You hear an announcement at a station.", "f: 二番線の電車は、大雪のため、三十分ほど遅れております。お急ぎの方は、バスをご利用ください。", "Why is the train late?", "Because of heavy snow|Because of an accident|Because of strong wind|Because of a broken door", "大雪のため: because of heavy snow."),
  l("point", "Two colleagues are talking.", "f: 土曜日、みんなで海へ行くけど、一緒にどう？\nm: 行きたいけど、国から家族が来るんだ。\nf: そうか。じゃあ、また今度ね。", "Why does the man not go to the sea?", "His family is visiting|He has to work|He does not like the sea|He is ill", "国から家族が来る: his family is coming from his home country."),
  l("point", "A woman phones a shop.", "f: すみません、日曜日は何時まで開いていますか。\nm: 平日は九時までですが、日曜日は七時までです。", "Until what time is the shop open on Sunday?", "7 o'clock|9 o'clock|6 o'clock|It is closed", "平日, weekdays, is nine. Sunday is seven."),
  h("reply", "m:お昼、もう食べましたか。", "いいえ、まだです。|はい、食べましょう。|いいえ、昼です。", "He asks whether you have eaten yet."),
  h("reply", "f:ちょっと手伝ってもらえませんか。", "いいですよ。何をしますか。|はい、もらいました。|いいえ、手伝いました。", "She is asking for help, so you say yes and ask what to do."),
  h("reply", "m:お仕事はどうですか。", "忙しいですが、楽しいです。|会社へ行きます。|八時からです。", "どうですか asks how it is going."),

  ...r("notice", "お知らせ\n12月10日（水）10時から12時まで、水道の工事をします。その間、水が出ません。ご迷惑をおかけしますが、よろしくお願いします。\n管理人", [
    ["What happens on December 10?", "There is no water for two hours|There is no electricity for two hours|The building is closed|The rent must be paid", "水が出ません: no water comes out, from 10 to 12."],
  ]),
  ...r("notice", "アルバイト募集\n仕事：スーパーの商品を並べる\n時間：朝6時～9時（週3日から）\n時給：1,200円\n日曜日に働ける方、歓迎\n電話で連絡してください。", [
    ["What is the job?", "Putting goods on the shelves|Working at the till|Delivering goods|Cleaning the shop", "商品を並べる is to set goods out."],
    ["What does the notice say about the hours?", "It is three hours in the morning, at least three days a week|It is every day from 6 to 9|It is only on Sundays|It is three hours in the evening", "朝6時～9時 and 週3日から, from three days a week."],
  ]),
  ...r("passage", "グエンさん\nお疲れさまです。明日の朝の会議ですが、部長の都合で、9時から10時半に変わりました。場所は同じです。資料は私が準備します。\n佐藤", [
    ["What has changed?", "The time of the meeting|The place of the meeting|The day of the meeting|The person who prepares the papers", "9時から10時半に変わりました. The place is the same."],
    ["What time does the meeting start?", "10:30|9:00|9:30|10:00", "から here is from the old time to the new one, に."],
  ]),
  ...r("notice", "この薬は一日三回、食後に飲んでください。\n一回に二つ飲みます。\n車の運転はしないでください。", [
    ["How do you take this medicine?", "Two at a time, after meals|Three at a time, after meals|Two at a time, before meals|Two a day, before bed", "一回に二つ is two each time, and 食後 is after meals."],
    ["What must you not do?", "Drive a car|Drink water|Eat|Go to bed", "車の運転はしないでください: do not drive."],
  ]),
  ...r("passage", "ミンさん、元気ですか。私は先月、新しい町に引っ越しました。会社まで自転車で十五分です。前は電車で一時間かかりましたから、とても楽になりました。町は小さいですが、おいしいパン屋があります。今度遊びに来てください。\nアナ", [
    ["Why is Ana's life easier now?", "She lives closer to work|She has a new job|She bought a car|She works fewer hours", "It is fifteen minutes by bicycle, and it used to be an hour by train."],
    ["What does Ana ask Minh to do?", "Visit her|Move to her town|Work with her|Send some bread", "遊びに来てください: come and visit."],
  ]),
  ...r("notice", "ごみの出し方\n燃えるごみ：月・木\nプラスチック：火\n紙：第1・第3金曜日\n※ 前の日の夜に出さないでください。朝8時までに出してください。", [
    ["Which day is for plastic?", "Tuesday|Monday|Thursday|Friday", "プラスチック：火, and 火 is Tuesday."],
    ["What does the note at the end say?", "Do not put rubbish out the night before|Put rubbish out before 8 in the evening|Do not put rubbish out on Fridays|Put rubbish out the night before", "前の日の夜に出さないでください."],
  ]),
  ...r("notice", "日本語教室\n毎週土曜日　14時～16時　市民センター2階\n初めての人も大丈夫です。お金はいりません。教科書は自分で買ってください。", [
    ["What do you have to pay for?", "The textbook|The lessons|The room|Nothing at all", "The class is free, お金はいりません, but you buy the textbook yourself."],
  ]),
];

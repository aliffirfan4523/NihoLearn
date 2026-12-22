// Conversations written for the path, next to the ones in the database.
// Written by Claude, so they need a fluent speaker's check.
import type { SpokenLine } from "@/components/practice/RepeatAfterMe";

export interface Talk {
  id: string;
  title: string;
  level: string;
  lines: SpokenLine[];
}

const line = (speaker: string, japanese: string, reading: string, english: string): SpokenLine => ({ speaker, japanese, reading, english });

export const talks: Talk[] = [
  {
    id: "path_shop",
    title: "Buying a bag",
    level: "N5",
    lines: [
      line("Customer", "すみません、これ、いくらですか。", "すみません、これ、いくらですか。", "Excuse me, how much is this?"),
      line("Staff", "そちらは三千円です。", "そちらは さんぜんえんです。", "That one is 3,000 yen."),
      line("Customer", "ちょっと高いですね。もう少し安いのはありますか。", "ちょっと たかいですね。もうすこし やすいのは ありますか。", "That's a bit expensive. Do you have a cheaper one?"),
      line("Staff", "こちらは二千円です。", "こちらは にせんえんです。", "This one is 2,000 yen."),
      line("Customer", "いいですね。じゃあ、これをください。", "いいですね。じゃあ、これを ください。", "That's nice. I'll take this one, then."),
      line("Staff", "ありがとうございます。お支払いはどうされますか。", "ありがとうございます。おしはらいは どう されますか。", "Thank you. How would you like to pay?"),
      line("Customer", "カードでお願いします。", "かーどで おねがいします。", "By card, please."),
    ],
  },
  {
    id: "path_when",
    title: "Finding a day",
    level: "N5",
    lines: [
      line("Mika", "金曜日、空いてる？", "きんようび、あいてる？", "Are you free on Friday?"),
      line("Ken", "ごめん、金曜日は仕事。土曜日なら大丈夫。", "ごめん、きんようびは しごと。どようびなら だいじょうぶ。", "Sorry, I work on Friday. Saturday is fine."),
      line("Mika", "じゃあ、土曜日の午後は？", "じゃあ、どようびの ごごは？", "How about Saturday afternoon, then?"),
      line("Ken", "いいよ。何時にする？", "いいよ。なんじに する？", "Sure. What time?"),
      line("Mika", "二時に駅の前で。", "にじに えきの まえで。", "At two, in front of the station."),
      line("Ken", "わかった。じゃあ、土曜日に。", "わかった。じゃあ、どようびに。", "Got it. See you on Saturday."),
    ],
  },
  {
    id: "path_day",
    title: "Coming home",
    level: "N5",
    lines: [
      line("Yuki", "ただいま。", "ただいま。", "I'm home."),
      line("Aki", "おかえり。今日、どうだった？", "おかえり。きょう、どうだった？", "Welcome back. How was today?"),
      line("Yuki", "忙しかった。昼ごはん、食べなかったよ。", "いそがしかった。ひるごはん、たべなかったよ。", "Busy. I didn't have lunch."),
      line("Aki", "大丈夫？晩ごはん、もう作ったよ。", "だいじょうぶ？ばんごはん、もう つくったよ。", "Are you OK? I've already made dinner."),
      line("Yuki", "ありがとう。先にお風呂に入るね。", "ありがとう。さきに おふろに はいるね。", "Thanks. I'll have a bath first."),
      line("Aki", "うん。明日も早い？", "うん。あしたも はやい？", "OK. Is it an early start tomorrow too?"),
      line("Yuki", "明日は休み。ゆっくり寝る。", "あしたは やすみ。ゆっくり ねる。", "I'm off tomorrow. I'll sleep in."),
    ],
  },
  {
    id: "path_like",
    title: "Days off",
    level: "N5",
    lines: [
      line("Haru", "休みの日、何してる？", "やすみのひ、なにしてる？", "What do you do on your days off?"),
      line("Sora", "よく映画見るよ。映画、好き？", "よく えいが みるよ。えいが、すき？", "I watch a lot of films. Do you like films?"),
      line("Haru", "好き。でも、映画館より家のほうが好きかな。", "すき。でも、えいがかんより いえの ほうが すきかな。", "I do. But I think I like watching at home more than at the cinema."),
      line("Sora", "わかる。音楽は？", "わかる。おんがくは？", "I know what you mean. What about music?"),
      line("Haru", "日本の古い歌が好き。歌うのは下手だけど。", "にほんの ふるい うたが すき。うたうのは へただけど。", "I like old Japanese songs. I'm bad at singing, though."),
      line("Sora", "じゃあ、今度カラオケ行こうよ。", "じゃあ、こんど からおけ いこうよ。", "Then let's go to karaoke some time."),
    ],
  },
];

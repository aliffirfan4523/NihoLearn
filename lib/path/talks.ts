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
      line("Customer", "カードでお願いします。", "カードで おねがいします。", "By card, please."),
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
      line("Yuki", "忙しかった。昼ごはん、食べられなかったよ。", "いそがしかった。ひるごはん、たべられなかったよ。", "Busy. I couldn't have lunch."),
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
      line("Sora", "じゃあ、今度カラオケ行こうよ。", "じゃあ、こんど カラオケ いこうよ。", "Then let's go to karaoke some time."),
    ],
  },
  {
    id: "path_now",
    title: "Before going out",
    level: "Casual",
    lines: [
      line("Mika", "もしもし、今何してる？", "もしもし、いま なにしてる？", "Hello, what are you doing right now?"),
      line("Ken", "今、着替えてる。もう駅に着いちゃった？", "いま、きがえてる。もう えきに ついちゃった？", "I'm getting changed. Are you at the station already?"),
      line("Mika", "うん、早く着いちゃった。", "うん、はやく ついちゃった。", "Yeah, I got here early."),
      line("Ken", "ごめん、あと十分で行く。", "ごめん、あと じゅっぷんで いく。", "Sorry, I'll be there in ten minutes."),
      line("Mika", "いいよ。切符、買っとくね。", "いいよ。きっぷ、かっとくね。", "That's fine. I'll get the tickets in the meantime."),
      line("Ken", "ありがとう。あ、電気つけっぱなしだ。消してくる。", "ありがとう。あ、でんき つけっぱなしだ。けしてくる。", "Thanks. Oh, I left the light on. I'll go and turn it off."),
    ],
  },
  {
    id: "path_must",
    title: "Feeling ill",
    level: "Casual",
    lines: [
      line("Aki", "顔、赤いよ。大丈夫？", "かお、あかいよ。だいじょうぶ？", "Your face is red. Are you OK?"),
      line("Yuki", "ちょっと頭が痛い。昨日、飲みすぎた。", "ちょっと あたまが いたい。きのう、のみすぎた。", "My head hurts a bit. I drank too much yesterday."),
      line("Aki", "今日は早く帰ったほうがいいよ。", "きょうは はやく かえったほうが いいよ。", "You'd better go home early today."),
      line("Yuki", "でも、これ今日中にやらなきゃ。", "でも、これ きょうじゅうに やらなきゃ。", "But I have to do this by the end of today."),
      line("Aki", "無理しちゃだめだよ。私がやるから。", "むりしちゃ だめだよ。わたしが やるから。", "You mustn't push yourself. I'll do it."),
      line("Yuki", "本当？ありがとう。助かる。", "ほんとう？ありがとう。たすかる。", "Really? Thank you. That helps a lot."),
    ],
  },
  {
    id: "path_favour",
    title: "Moving a shelf",
    level: "Casual",
    lines: [
      line("Haru", "ごめん、ちょっと手伝ってくれる？", "ごめん、ちょっと てつだってくれる？", "Sorry, could you help me for a second?"),
      line("Sora", "いいよ。どうしたの？", "いいよ。どうしたの？", "Sure. What is it?"),
      line("Haru", "この棚、一人じゃ重くて。そっち持ってくれる？", "このたな、ひとりじゃ おもくて。そっち もってくれる？", "This shelf is too heavy for one person. Could you take that end?"),
      line("Sora", "うん。ここに置いていい？", "うん。ここに おいていい？", "Yep. Is it OK to put it here?"),
      line("Haru", "うん、そこで。ありがとう、助かった。", "うん、そこで。ありがとう、たすかった。", "Yes, there. Thanks, that was a big help."),
      line("Sora", "前に引っ越し手伝ってもらったしね。", "まえに ひっこし てつだって もらったしね。", "Well, you helped me move before."),
    ],
  },
  {
    id: "path_news",
    title: "Have you heard?",
    level: "Casual",
    lines: [
      line("Mika", "ねえ、ゆきさん、結婚するんだって。", "ねえ、ゆきさん、けっこんするんだって。", "Hey, I heard Yuki is getting married."),
      line("Ken", "えっ、本当？誰と？", "えっ、ほんとう？だれと？", "What, really? Who to?"),
      line("Mika", "大学の友だちだって言ってた。", "だいがくの ともだちだって いってた。", "She said it's a friend from university."),
      line("Ken", "へえ。結婚式っていつ？", "へえ。けっこんしきって いつ？", "Wow. When's the wedding?"),
      line("Mika", "六月。あれ、七月だっけ？", "ろくがつ。あれ、しちがつだっけ？", "June. Wait, was it July?"),
      line("Ken", "また聞いといて。", "また きいといて。", "Ask her again for me."),
    ],
  },
  {
    id: "path_unsure",
    title: "Will it rain?",
    level: "Casual",
    lines: [
      line("Haru", "空、暗いね。雨降るかも。", "そら、くらいね。あめ ふるかも。", "The sky's dark. It might rain."),
      line("Sora", "天気予報は晴れだったと思うけど。", "てんきよほうは はれだったと おもうけど。", "I think the forecast said sunny, though."),
      line("Haru", "でも、向こうはもう降ってるみたい。", "でも、むこうは もう ふってる みたい。", "But it looks like it's already raining over there."),
      line("Sora", "本当だ。傘、持っていこうかな。", "ほんとうだ。かさ、もっていこうかな。", "You're right. Maybe I'll take an umbrella."),
      line("Haru", "そのほうがいいかも。風も強いし。", "そのほうが いいかも。かぜも つよいし。", "That might be better. It's windy too."),
      line("Sora", "なんか、秋っぽくなってきたね。", "なんか、あきっぽく なってきたね。", "It's starting to feel like autumn, isn't it?"),
    ],
  },
  {
    id: "path_react",
    title: "A new phone",
    level: "Casual",
    lines: [
      line("Aki", "あれ、それ新しいスマホじゃん。", "あれ、それ あたらしい スマホじゃん。", "Hey, that's a new phone!"),
      line("Yuki", "うん、昨日買ったんだ。", "うん、きのう かったんだ。", "Yeah, I bought it yesterday."),
      line("Aki", "そうなんだ。前のは？", "そうなんだ。まえのは？", "Oh, really. What about the old one?"),
      line("Yuki", "落として、壊れちゃったんだ。", "おとして、こわれちゃったんだ。", "I dropped it and it broke."),
      line("Aki", "また？先月も落としてたじゃん。", "また？せんげつも おとしてたじゃん。", "Again? You dropped it last month too!"),
      line("Yuki", "だって、忙しかったんだもん。", "だって、いそがしかったんだもん。", "But I was busy!"),
    ],
  },
  {
    id: "path_tried",
    title: "Hot springs",
    level: "Casual",
    lines: [
      line("Mika", "温泉、行ったことある？", "おんせん、いったこと ある？", "Have you ever been to a hot spring?"),
      line("Ken", "ないよ。ずっと行ってみたいんだけどね。", "ないよ。ずっと いってみたいんだけどね。", "No. I've wanted to try it for ages, though."),
      line("Mika", "え、ないの？絶対行ったほうがいいよ。", "え、ないの？ぜったい いったほうが いいよ。", "What, never? You really should go."),
      line("Ken", "おすすめある？", "おすすめ ある？", "Any you'd recommend?"),
      line("Mika", "箱根がいいよ。東京から近いし。", "はこねが いいよ。とうきょうから ちかいし。", "Hakone is good. It's close to Tokyo, too."),
      line("Ken", "じゃあ、春になったら行ってみる。", "じゃあ、はるに なったら いってみる。", "Then I'll try going once it's spring."),
    ],
  },
  {
    id: "path_story",
    title: "The lost wallet",
    level: "Casual",
    lines: [
      line("Yuki", "昨日、大変だったんだよ。", "きのう、たいへんだったんだよ。", "Yesterday was awful."),
      line("Aki", "え、どうしたの？", "え、どうしたの？", "Oh no, what happened?"),
      line("Yuki", "帰りの電車で、財布無くしちゃって。", "かえりの でんしゃで、さいふ なくしちゃって。", "I lost my wallet on the train home."),
      line("Aki", "うそ。それで？", "うそ。それで？", "No way. And then?"),
      line("Yuki", "駅の人に聞いたら、届いてたんだ。", "えきの ひとに きいたら、とどいてたんだ。", "I asked the station staff, and someone had handed it in."),
      line("Aki", "よかったね。お金は？", "よかったね。おかねは？", "That's lucky. What about the money?"),
      line("Yuki", "全部あったよ。いい人だよね、拾ってくれた人。", "ぜんぶ あったよ。いいひとだよね、ひろってくれた ひと。", "It was all there. What a nice person, whoever found it."),
    ],
  },
];

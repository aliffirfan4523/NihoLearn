import { n5Grammar } from "@/lib/data/n5-grammar";
import { lesson } from "./point";

const p = lesson("N5");

/** The points of the path, then the others an N5 test asks about. */
export const n5Points = [
  ...n5Grammar,
  p("tekudasai", "〜てください", "please do", "Verb て-form + ください", ["ここに名前を書いてください。|ここになまえをかいてください。|Please write your name here.", "ちょっと待ってください。|ちょっとまってください。|Please wait a moment."], "Friends drop ください: ちょっと待って。"),
  p("naidekudasai", "〜ないでください", "please do not", "Verb ない-form + でください", ["ここで写真を撮らないでください。|ここでしゃしんをとらないでください。|Please do not take photos here.", "心配しないでください。|しんぱいしないでください。|Please do not worry."], "Friends say 〜ないで: 心配しないで。"),
  p("temoii", "〜てもいいです", "may, it is all right to", "Verb て-form + もいいです", ["ここに座ってもいいですか。|ここにすわってもいいですか。|May I sit here?", "もう帰ってもいいです。|もうかえってもいいです。|You may go home now."], "Friends drop も: 座っていい？"),
  p("tewaikemasen", "〜てはいけません", "must not", "Verb て-form + はいけません", ["ここでたばこを吸ってはいけません。|ここでたばこをすってはいけません。|You must not smoke here.", "この川で泳いではいけません。|このかわでおよいではいけません。|You must not swim in this river."], "Friends say 〜ちゃだめ: 吸っちゃだめ。"),
  p("takotogaaru", "〜たことがあります", "have done before", "Verb た-form + ことがあります", ["日本へ行ったことがあります。|にほんへいったことがあります。|I have been to Japan.", "すしを食べたことがありません。|すしをたべたことがありません。|I have never eaten sushi."], "Friends drop が: 行ったことある？"),
  p("tahougaii", "〜たほうがいいです", "had better, should", "Verb た-form + ほうがいいです", ["早く寝たほうがいいです。|はやくねたほうがいいです。|You should go to bed early.", "薬を飲んだほうがいいですよ。|くすりをのんだほうがいいですよ。|You should take some medicine."]),
  p("suki", "〜が好きです / 〜が上手です", "like, be good at", "Noun が + 好き / 嫌い / 上手 / 下手 です", ["私は音楽が好きです。|わたしはおんがくがすきです。|I like music.", "兄は料理が上手です。|あにはりょうりがじょうずです。|My older brother is good at cooking."]),
  p("hoshii", "〜がほしいです", "want something", "Noun が + ほしいです", ["新しい自転車がほしいです。|あたらしいじてんしゃがほしいです。|I want a new bicycle.", "今、何がほしいですか。|いま、なにがほしいですか。|What do you want now?"]),
  p("he", "〜へ", "to, towards", "Place へ + 行く / 来る / 帰る", ["来年、京都へ行きます。|らいねん、きょうとへいきます。|I will go to Kyoto next year.", "六時にうちへ帰ります。|ろくじにうちへかえります。|I go home at six."]),
  p("ya", "〜や〜（など）", "things like A and B", "Noun や Noun（など）", ["かばんの中に本やペンなどがあります。|かばんのなかにほんやペンなどがあります。|There are books, pens and so on in the bag.", "りんごやバナナを買いました。|りんごやバナナをかいました。|I bought apples, bananas and such."]),
  p("karamade", "〜から〜まで", "from A to B", "Time or place から + time or place まで", ["九時から五時まで働きます。|くじからごじまではたらきます。|I work from nine to five.", "駅から家まで十分かかります。|えきからいえまでじゅっぷんかかります。|It takes ten minutes from the station to my house."]),
  p("maeni", "〜前に", "before", "Verb dictionary form / Noun の + 前に", ["寝る前に、歯を磨きます。|ねるまえに、はをみがきます。|I brush my teeth before I go to bed.", "食事の前に、手を洗います。|しょくじのまえに、てをあらいます。|I wash my hands before meals."]),
  p("tekara", "〜てから", "after doing", "Verb て-form + から", ["宿題をしてから、遊びます。|しゅくだいをしてから、あそびます。|I play after I do my homework.", "お風呂に入ってから、寝ます。|おふろにはいってから、ねます。|I go to bed after I take a bath."]),
  p("toki", "〜とき", "when", "Verb or adjective plain form / Noun の + とき", ["子どものとき、大阪に住んでいました。|こどものとき、おおさかにすんでいました。|When I was a child, I lived in Osaka.", "暇なとき、本を読みます。|ひまなとき、ほんをよみます。|I read when I am free."]),
  p("naru", "〜くなる / 〜になる", "become", "い-adjective くなる, な-adjective or noun になる", ["寒くなりました。|さむくなりました。|It has become cold.", "日本語が上手になりました。|にほんごがじょうずになりました。|Your Japanese has got better."]),
  p("deshou", "〜でしょう", "probably", "Plain form / Noun + でしょう", ["明日は雨でしょう。|あしたはあめでしょう。|It will probably rain tomorrow.", "この店は高いでしょう。|このみせはたかいでしょう。|This shop is probably expensive."], "Friends say だろう or たぶん."),
  p("amari", "あまり〜ない", "not very, not often", "あまり + negative", ["この映画はあまり面白くないです。|このえいがはあまりおもしろくないです。|This film is not very interesting.", "肉はあまり食べません。|にくはあまりたべません。|I do not eat meat often."]),
  p("moumada", "もう / まだ", "already, not yet", "もう + past, まだ + 〜ていません", ["もう昼ご飯を食べましたか。|もうひるごはんをたべましたか。|Have you had lunch already?", "いいえ、まだ食べていません。|いいえ、まだたべていません。|No, I have not eaten yet."], "Friends say まだ食べてない。"),
  p("masenka", "〜ませんか", "would you like to", "Verb ます-stem + ませんか", ["一緒に映画を見ませんか。|いっしょにえいがをみませんか。|Would you like to watch a film together?", "お茶を飲みませんか。|おちゃをのみませんか。|Would you like some tea?"], "Friends say 〜ない？: 映画、見ない？"),
  p("katta", "〜かったです / 〜でした", "past of adjectives", "い-adjective かったです, な-adjective でした", ["昨日はとても暑かったです。|きのうはとてもあつかったです。|It was very hot yesterday.", "町は静かでした。|まちはしずかでした。|The town was quiet."]),
  p("niiku", "〜に行く", "go to do", "Verb ます-stem / Noun + に + 行く / 来る", ["デパートへ靴を買いに行きます。|デパートへくつをかいにいきます。|I am going to the department store to buy shoes.", "友だちがうちへ遊びに来ました。|ともだちがうちへあそびにきました。|A friend came over to my house."]),
  p("nagara", "〜ながら", "while doing", "Verb ます-stem + ながら", ["音楽を聞きながら勉強します。|おんがくをききながらべんきょうします。|I study while listening to music.", "歩きながら話しましょう。|あるきながらはなしましょう。|Let's talk while we walk."]),
];

import { lesson } from "./point";

const p = lesson("N3");

export const n3Points = [
  p("kotonisuru", "〜ことにする", "decide to", "Verb dictionary form / ない-form + ことにする", ["毎日歩くことにしました。|まいにちあるくことにしました。|I have decided to walk every day.", "今日は出かけないことにする。|きょうはでかけないことにする。|I will not go out today."]),
  p("kotoninaru", "〜ことになる", "it has been decided that, end up", "Verb dictionary form / ない-form + ことになる", ["来月、転勤することになりました。|らいげつ、てんきんすることになりました。|It has been decided that I will be transferred next month.", "会議は中止することになった。|かいぎはちゅうしすることになった。|It was decided to cancel the meeting."]),
  p("bakari", "〜ばかり", "nothing but, always", "Noun / verb て-form + ばかり", ["弟はゲームばかりしている。|おとうとはゲームばかりしている。|My younger brother does nothing but play games.", "彼は文句を言ってばかりいる。|かれはもんくをいってばかりいる。|He is always complaining."], "Friends say ばっか or ばっかり: ゲームばっか。"),
  p("tabakari", "〜たばかり", "have only just", "Verb た-form + ばかり", ["日本に来たばかりです。|にほんにきたばかりです。|I have only just come to Japan.", "買ったばかりの傘をなくした。|かったばかりのかさをなくした。|I lost the umbrella I had only just bought."]),
  p("uchini", "〜うちに", "while, before it changes", "Plain form / Noun の + うちに", ["温かいうちに食べてください。|あたたかいうちにたべてください。|Please eat it while it is warm.", "忘れないうちに書いておこう。|わすれないうちにかいておこう。|I will write it down before I forget."]),
  p("okagede", "〜おかげで / 〜せいで", "thanks to, because of (blame)", "Plain form / Noun の + おかげで / せいで", ["先生のおかげで合格できました。|せんせいのおかげでごうかくできました。|Thanks to my teacher, I passed.", "雨のせいで試合が中止になった。|あめのせいでしあいがちゅうしになった。|The match was called off because of the rain."]),
  p("nitsuite", "〜について", "about", "Noun + について", ["日本の歴史について調べています。|にほんのれきしについてしらべています。|I am looking into the history of Japan.", "この問題についてどう思いますか。|このもんだいについてどうおもいますか。|What do you think about this problem?"]),
  p("niyotte", "〜によって", "depending on, by", "Noun + によって", ["国によって習慣が違います。|くにによってしゅうかんがちがいます。|Customs differ from country to country.", "この絵は有名な画家によって描かれた。|このえはゆうめいながかによってえがかれた。|This picture was painted by a famous artist."]),
  p("nitaishite", "〜に対して", "towards, in contrast to", "Noun + に対して", ["彼は誰に対しても親切だ。|かれはだれにたいしてもしんせつだ。|He is kind to everyone.", "兄が静かなのに対して、弟はよく話す。|あにがしずかなのにたいして、おとうとはよくはなす。|The older brother is quiet, while the younger one talks a lot."]),
  p("toshite", "〜として", "as", "Noun + として", ["通訳として働いています。|つうやくとしてはたらいています。|I work as an interpreter.", "趣味として写真を撮っている。|しゅみとしてしゃしんをとっている。|I take photos as a hobby."]),
  p("wakeda", "〜わけだ", "no wonder, that means", "Plain form + わけだ", ["窓が開いている。寒いわけだ。|まどがあいている。さむいわけだ。|The window is open. No wonder it is cold.", "十年住んでいたのか。詳しいわけだ。|じゅうねんすんでいたのか。くわしいわけだ。|You lived here ten years? No wonder you know it well."]),
  p("wakedewanai", "〜わけではない", "it does not mean that", "Plain form + わけではない", ["嫌いなわけではないが、あまり食べない。|きらいなわけではないが、あまりたべない。|It is not that I dislike it, but I do not eat it much.", "高ければいいというわけではない。|たかければいいというわけではない。|Expensive does not always mean good."], "Friends say わけじゃない."),
  p("wakeniwaikanai", "〜わけにはいかない", "cannot (it would not be right)", "Verb dictionary form + わけにはいかない", ["大事な会議だから、休むわけにはいかない。|だいじなかいぎだから、やすむわけにはいかない。|It is an important meeting, so I cannot miss it.", "約束したので、話すわけにはいきません。|やくそくしたので、はなすわけにはいきません。|I promised, so I cannot tell you."]),
  p("hazuganai", "〜はずがない", "cannot be, impossible", "Plain form + はずがない", ["彼がうそをつくはずがない。|かれがうそをつくはずがない。|He would never lie.", "こんなに安いはずがない。|こんなにやすいはずがない。|It cannot be this cheap."]),
  p("toorini", "〜とおりに", "just as, the way", "Verb dictionary form / た-form + とおりに, noun どおりに", ["説明書に書いてあるとおりに作った。|せつめいしょにかいてあるとおりにつくった。|I made it just as the instructions say.", "計画どおりに進んでいます。|けいかくどおりにすすんでいます。|It is going according to plan."]),
  p("tabini", "〜たびに", "every time", "Verb dictionary form / Noun の + たびに", ["この歌を聞くたびに、昔を思い出す。|このうたをきくたびに、むかしをおもいだす。|Every time I hear this song, I remember the old days.", "旅行のたびに、お土産を買う。|りょこうのたびに、おみやげをかう。|I buy souvenirs on every trip."]),
  p("hodo", "〜ほど / 〜くらい", "so much that, to the point", "Plain form + ほど / くらい", ["泣きたいほど痛かった。|なきたいほどいたかった。|It hurt so much I wanted to cry.", "声が出ないくらい驚いた。|こえがでないくらいおどろいた。|I was so surprised I could not speak."]),
  p("bahodo", "〜ば〜ほど", "the more, the more", "Verb or adjective ば-form + dictionary form + ほど", ["練習すればするほど上手になる。|れんしゅうすればするほどじょうずになる。|The more you practise, the better you get.", "駅に近ければ近いほど家賃が高い。|えきにちかければちかいほどやちんがたかい。|The closer to the station, the higher the rent."]),
  p("sae", "〜さえ", "even, if only", "Noun + さえ, 〜さえ〜ば", ["忙しくて、寝る時間さえない。|いそがしくて、ねるじかんさえない。|I am so busy I do not even have time to sleep.", "時間さえあれば、旅行に行きたい。|じかんさえあれば、りょこうにいきたい。|If only I had time, I would like to travel."]),
  p("shika", "〜しか〜ない", "only, no more than", "Noun + しか + negative", ["財布に百円しかない。|さいふにひゃくえんしかない。|I only have a hundred yen in my wallet.", "この店は夜しか開いていない。|このみせはよるしかあいていない。|This place is only open at night."]),
  p("beki", "〜べきだ", "should, ought to", "Verb dictionary form + べきだ (する becomes すべき or するべき)", ["約束は守るべきだ。|やくそくはまもるべきだ。|You ought to keep promises.", "そんなことは言うべきではない。|そんなことはいうべきではない。|You should not say such a thing."]),
  p("mama", "〜まま", "still as it was, without changing", "Verb た-form / Noun の + まま", ["電気をつけたまま寝てしまった。|でんきをつけたままねてしまった。|I fell asleep with the light on.", "靴のまま入らないでください。|くつのままはいらないでください。|Please do not come in with your shoes on."]),
  p("kawarini", "〜かわりに", "instead of, in return for", "Verb dictionary form / Noun の + かわりに", ["母のかわりに私が行きます。|ははのかわりにわたしがいきます。|I will go instead of my mother.", "手伝うかわりに、昼ご飯をごちそうして。|てつだうかわりに、ひるごはんをごちそうして。|I will help if you buy me lunch in return."]),
  p("nikurabete", "〜に比べて", "compared with", "Noun + に比べて", ["去年に比べて、今年は暑い。|きょねんにくらべて、ことしはあつい。|Compared with last year, this year is hot.", "都会に比べて、田舎は静かだ。|とかいにくらべて、いなかはしずかだ。|The country is quiet compared with the city."]),
  p("saserareru", "〜させられる", "be made to do", "Verb causative + られる", ["子どものころ、ピアノを習わされた。|こどものころ、ピアノをならわされた。|As a child I was made to learn the piano.", "一時間も待たされた。|いちじかんもまたされた。|I was made to wait a whole hour."]),
  p("tehoshii", "〜てほしい", "want someone to", "Verb て-form + ほしい", ["もっと早く言ってほしかった。|もっとはやくいってほしかった。|I wish you had told me sooner.", "この仕事を手伝ってほしい。|このしごとをてつだってほしい。|I want you to help with this work."]),
];

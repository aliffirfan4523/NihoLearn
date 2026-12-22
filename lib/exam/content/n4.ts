import { c, g, h, l, r, v } from "./build";

export const n4 = [
  v("reading-word", "駅の近くは家賃が高くて【不便】ではない。", "ふべん|ふびん|ぶべん|ふうべん", "便 is べん here, as in 便利, べんり. In 郵便, mail, it is びん.", "不便"),
  v("reading-word", "この荷物はとても【重い】です。", "おもい|かるい|あつい|ふとい", "重い is おもい, heavy. かるい is light, あつい thick or hot, ふとい fat.", "重い"),
  v("reading-word", "会議の【準備】をしておきます。", "じゅんび|じゅび|しゅんび|じゅんぴ", "準 is じゅん and 備 is び: preparation.", "準備"),
  v("reading-word", "試験に【合格】しました。", "ごうかく|ごかく|あいかく|こうかく", "合 is ごう here, with a long sound: to pass a test.", "合格"),
  v("writing", "毎朝、公園を【はしって】います。", "走って|歩って|起って|足って", "走る is to run. 歩く is to walk, and its て-form is 歩いて.", "走る"),
  v("writing", "荷物を【おくって】ください。", "送って|遅って|迎って|返って", "送る is to send. 遅い is late, 迎える to go to meet and 返す to give back.", "送る"),
  v("writing", "兄は【いしゃ】になりました。", "医者|医社|意者|以者", "医 is medicine and 者 is a person.", "医者"),
  v("context", "電車が遅れて、会議に＿＿ませんでした。", "間に合い|受け取り|乗り換え|思い出し", "間に合う is to be in time. The others are receive, change trains and remember.", "間に合う"),
  v("context", "この料理は＿＿ですね。どうやって作るんですか。", "珍しい|厳しい|悲しい|恥ずかしい", "A dish can be unusual, 珍しい. The others are strict, sad and embarrassing.", "珍しい"),
  v("context", "明日の＿＿は、先生に会うことです。", "予定|予報|予習|予約", "予定 is a plan. 予報 is a forecast, 予習 study before class and 予約 a booking.", "予定"),
  v("context", "彼は約束を＿＿守る人です。", "必ず|決して|全然|なかなか", "必ず is without fail. The other three go with a negative.", "必ず"),
  v("same", "店は【すいていました】。", "客が少なかったです|客が多かったです|閉まっていました|きれいでした", "すいている is not crowded, so there were few customers.", "空く"),
  v("same", "彼女は【うそをつきません】。", "本当のことを言います|何も言いません|よく笑います|約束を忘れません", "うそをつく is to lie. Someone who does not lie tells the truth.", "うそ"),
  v("same", "このパソコンは【故障しています】。", "壊れています|売れています|汚れています|新しいです", "故障する is to break down, which is 壊れる.", "故障"),
  v("usage", "遠慮", "どうぞ遠慮しないで、たくさん食べてください。|雨が降ったので、試合を遠慮しました。|朝寝坊して、会社に遠慮しました。|道が込んでいて、バスが遠慮しています。", "遠慮する is to hold back out of politeness. A game is put off with 中止 or 延期, and you are late with 遅刻.", "遠慮"),
  v("usage", "世話", "旅行の間、友だちに犬の世話を頼みました。|先生に漢字の世話を聞きました。|駅までの世話を教えてください。|昨日、母と電話で世話をしました。", "世話 is looking after a person or an animal. It is not a meaning, a way or a chat.", "世話"),

  g("n4_noni", "あんなに勉強した＿＿、試験に落ちてしまった。", "のに|ので|から|なら", "The result is not what you expect after studying, so のに, even though."),
  g("n4_nara", "「パソコンを買いたいんですが。」「パソコンを買う＿＿、駅前の店が安いですよ。」", "なら|と|たら|ても", "なら picks up what the other person said and gives advice about it. たら would need 買ったら and mean after buying."),
  g("n4_passive", "昨日、知らない人に道を＿＿。", "聞かれた|聞かせた|聞いてくれた|聞いておいた", "Someone asked me: the passive 聞かれた. 聞かせた is made someone listen."),
  g("n4_teageru", "荷物が重かったので、友だちが持って＿＿。", "くれました|あげました|もらいました|やりました", "The friend did it for me and 友だち is marked with が, so くれました. もらいました needs 友だちに."),
  g("n4_teoku", "友だちが来る前に、部屋を掃除して＿＿。", "おきます|あります|います|みます", "Doing something ahead of time is 〜ておく."),
  g("n4_souhear", "ニュースによると、昨日北海道で地震が＿＿そうです。", "あった|あり|ある|あって", "ニュースによると means you heard it, so the plain form comes before そうです, and yesterday needs the past, あった."),
  g("n4_youninaru", "練習して、やっと一人で着物が着られる＿＿なりました。", "ように|ことに|ために|そうに", "A new ability is 〜られるようになる."),
  g("n4_nakutemoii", "「この書類は今日出さなければなりませんか。」「いいえ、今日＿＿いいですよ。」", "出さなくても|出しては|出さなくては|出すなら", "No, you do not have to: 〜なくてもいい."),
  g("n4_ninaru", "社長は何時に＿＿か。", "お戻りになります|お戻りします|戻らせます|戻られています", "The respectful form is お + stem + になる. お戻りします would lower the president."),
  g("n4_causative", "母は妹に ＿＿ ＿＿ ★ ＿＿。", "掃除|自分の|部屋を|させました", "自分の 部屋を 掃除 させました: My mother made my younger sister clean her own room.", "order"),
  g("n4_tokoro", "すみません、＿＿ ＿＿ ★ ＿＿ です。", "出た|今|家を|ところ", "今 家を 出た ところ です: I have just left the house.", "order"),
  g("n4_youtoomou", "夏休みに ＿＿ ＿＿ ★ ＿＿ います。", "登ろう|富士山|に|と思って", "富士山 に 登ろう と思って います: I am thinking of climbing Mount Fuji.", "order"),
  g("n4_tara", "空港に ＿＿ ＿＿ ★ ＿＿ ください。", "連絡|着いたら|すぐに|して", "着いたら すぐに 連絡 して ください: Please contact me as soon as you reach the airport.", "order"),

  ...r("passage", "私は去年からマンションに住んでいます。駅から近くて便利ですが、隣の人とはほとんど話したことがありませんでした。ところが先週、エレベーターが止まって、隣の人と三十分も中で待つことになりました。最初は二人とも黙っていましたが、話してみると、同じ町の出身だということがわかりました。それからは、会うたびに話をするようになりました。今度、一緒に食事に行く約束もしています。困った出来事でしたが、今はよかったと思っています。", [
    ["「困った出来事」とは何ですか。", "エレベーターが止まったこと|駅から遠いこと|隣の人がうるさいこと|約束を忘れたこと", "The lift stopped and they had to wait inside for thirty minutes."],
    ["この人はどうして「よかった」と思っていますか。", "隣の人と親しくなったから|エレベーターが新しくなったから|駅の近くに引っ越したから|町に帰ることができたから", "Because of it, the two neighbours began to talk and plan to eat together."],
  ]),
  ...r("passage", "山本さん\n昨日は引っ越しを手伝ってくれて、本当にありがとう。おかげで一日で終わりました。山本さんが車を出してくれなかったら、大変だったと思います。お礼に食事をごちそうしたいのですが、来週の金曜日か土曜日はどうですか。都合のいい日を教えてください。\nリー", [
    ["リーさんが山本さんに一番伝えたいことは何ですか。", "お礼に食事をしたいこと|引っ越しを手伝ってほしいこと|車を貸してほしいこと|土曜日に仕事があること", "He thanks Yamamoto and wants to treat them to a meal. The move is already over."],
  ]),
  ...r("notice", "市民プール　夏の水泳教室\n■ 子どもクラス（6歳～12歳）　毎週土曜日　10:00～11:00\n■ 大人クラス（13歳以上）　毎週水曜日　19:00～20:00\n料金：1か月　子ども2,000円　大人3,000円\n申し込み：7月10日までに、受付で申し込んでください。電話では申し込めません。\n※ 初めての方は、申し込みの前に一回無料で参加できます。", [
    ["14歳の学生が一か月習います。いくらかかりますか。", "3,000円|2,000円|5,000円|無料", "From 13 it is the adult class, 3,000 yen a month."],
    ["申し込みたい人は、どうしなければなりませんか。", "7月10日までに受付へ行く|7月10日までに電話をする|水曜日にプールで泳ぐ|7月10日に料金を送る", "You apply at the desk by July 10. Phone applications are not accepted."],
  ]),

  l("task", "会社で、女の人と男の人が話しています。", "f: 田中さん、会議の資料、コピーしてくれた？\nm: はい、十部コピーして、机の上に置いてあります。\nf: ありがとう。あ、部長も出ることになったから、もう一部お願い。\nm: わかりました。飲み物はどうしますか。\nf: それは私が買ってくる。", "男の人はこれから何をしますか。", "資料をもう一部コピーする|資料を十部コピーする|飲み物を買いに行く|部長に連絡する", "Ten copies are done, but the manager is joining, so one more is needed. The woman buys the drinks."),
  l("task", "病院で、男の人が説明を聞いています。", "f: この白い薬は、朝と夜、食事の後に飲んでください。\nm: はい。こちらの青い薬は？\nf: それは痛いときだけです。一日三回までにしてください。\nm: わかりました。", "男の人は白い薬をいつ飲みますか。", "朝と夜の食事の後|朝と夜の食事の前|痛いとき|一日三回", "The white one is morning and evening after meals. The blue one is only for pain."),
  l("task", "女の学生と男の学生が電話で話しています。", "f: 明日の待ち合わせ、駅の改札でいい？\nm: 改札は人が多いから、駅前の本屋にしない？\nf: いいよ。二時でいい？\nm: 映画は二時半からだから、二時じゃ間に合わないかも。十五分早くしよう。\nf: わかった。", "二人は明日、どこで何時に会いますか。", "本屋で一時四十五分|本屋で二時|改札で二時|改札で一時四十五分", "They change the ticket gate to the bookshop, and two o'clock becomes fifteen minutes earlier."),
  l("task", "店で、女の人と店員が話しています。", "f: このシャツ、もう少し大きいのはありますか。\nm: 申し訳ありません。白は売り切れで、大きいのは青と黒だけです。\nf: じゃあ、青いのを着てみてもいいですか。\nm: はい、こちらへどうぞ。", "女の人はこれからどうしますか。", "大きくて青いシャツを着てみる|大きくて白いシャツを買う|黒いシャツを着てみる|何も買わないで帰る", "White is sold out in the larger size, so she asks to try the blue one."),
  l("point", "男の人と女の人が話しています。", "m: 昨日のパーティー、来なかったね。仕事だったの？\nf: ううん、仕事は早く終わったんだけど、帰りの電車で急に気分が悪くなって。\nm: 大丈夫？\nf: うん、一晩寝たら治った。", "女の人はどうしてパーティーに行きませんでしたか。", "気分が悪くなったから|仕事が終わらなかったから|電車が止まったから|朝寝坊したから", "Work finished early, but she felt sick on the train."),
  l("point", "女の人が話しています。", "f: 私が日本語の勉強を始めたのは、アニメが好きだったからだと思う人が多いんです。でも、本当は、祖母が昔日本に住んでいて、よく話をしてくれたからなんです。今は、日本の会社で働くために勉強を続けています。", "女の人はどうして日本語の勉強を始めましたか。", "祖母が日本の話をしてくれたから|アニメが好きだったから|日本の会社で働きたかったから|日本に住んでいたから", "People think it was anime, but it was her grandmother's stories. Work is why she goes on now."),
  l("point", "男の人と女の人が話しています。", "m: 新しいアパート、どう？\nf: 前より狭いけど、日が当たって明るいし、静かなの。\nm: 駅からは？\nf: 少し遠くなった。でも、部屋が明るいのが一番うれしい。", "女の人は新しいアパートの何が一番いいと言っていますか。", "明るいこと|広いこと|静かなこと|駅に近いこと", "It is quiet too, but 一番うれしい is the light."),
  l("point", "留守番電話を聞いています。", "f: もしもし、木村です。明日の約束ですが、子どもが熱を出してしまって、行けなくなりました。急にすみません。来週ならいつでも大丈夫ですので、また電話します。", "木村さんは何を伝えたいですか。", "明日会えないこと|来週忙しいこと|子どもと一緒に行くこと|電話をしてほしいこと", "Her child has a fever, so she cannot come tomorrow. She will call again herself."),
  h("say", "n:友だちが重い荷物を持っています。何と言いますか。", "持ってあげようか。|持ってくれる？|持ってもらった？", "You offer to carry it: 持ってあげようか. 持ってくれる asks your friend to carry something."),
  h("say", "n:先生の部屋に入ります。何と言いますか。", "失礼します。|お邪魔しました。|いらっしゃい。", "失礼します is said on entering an office. お邪魔しました is for leaving someone's home."),
  h("say", "n:レストランで、メニューが読めません。店員に何と言いますか。", "これは何ですか。教えていただけますか。|これは何か、教えてあげましょうか。|これを読ませてください。", "You ask for help politely with 教えていただけますか."),
  h("reply", "m:すみません、ここ、空いていますか。", "ええ、どうぞ。|いいえ、開けていません。|はい、空きました。", "He asks whether the seat is free, so you say please, go ahead."),
  h("reply", "f:お子さん、大きくなりましたね。", "ええ、もう小学生なんです。|ええ、大きい声ですね。|いいえ、小さくしてください。", "She says your child has grown, so you say how old the child is now."),
  h("reply", "m:レポート、もう出した？", "まだなんだ。今晩書くつもり。|うん、明日出すよ。|ううん、もう出したよ。", "Not yet, I will write it tonight. The other two contradict themselves."),

  // Added later. New questions go at the end, see arrange().
  ...c("私の部屋の窓から、大きな木が見えます。春になると、白い花が（1）。去年の秋、台風でその木の枝が折れて（2）。私は、もう花は見られないだろうと思いました。でも、近所のおじいさんが、折れた所をきれいに切って、毎日水を（3）。今年の春、花は前より少なかったですが、ちゃんと咲きました。おじいさんは「木は人が思う（4）強いんだよ」と笑っていました。", [
    ["咲きます|咲かせます|咲いてあります|咲いておきます", "Flowers bloom by themselves: 咲く. 咲かせる is to make them bloom and takes を."],
    ["しまいました|おきました|みました|あげました", "Something sad that cannot be undone: 〜てしまう."],
    ["やっていました|もらっていました|くれられました|いただいていました", "Giving water to plants or animals is 水をやる."],
    ["より|まで|なら|しか", "Stronger than people think: 〜より."],
  ]),
];

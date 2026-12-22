import { c, g, h, l, r, v } from "./build";

export const n5 = [
  v("reading-word", "【毎朝】、パンを食べます。", "まいあさ|まいばん|まいにち|まえあさ", "毎 is まい, every, and 朝 is あさ, morning. まいばん is every evening and まいにち is every day.", "毎朝"),
  v("reading-word", "あの人は【先生】です。", "せんせい|せんせ|がくせい|せんしょう", "先生, teacher, ends in a long せい. がくせい is a student.", "先生"),
  v("reading-word", "学校の【前】にバスが止まります。", "まえ|うえ|した|よこ", "前 is まえ, in front. うえ is on top, した is under and よこ is beside.", "前"),
  v("reading-word", "【今日】は天気がいいです。", "きょう|きのう|あした|こんにち", "今日 is read きょう when it means today. こんにち is only used in fixed phrases such as こんにちは.", "今日"),
  v("writing", "新しい【くるま】を買いました。", "車|東|単|軍", "車 is a car. 東 is east. The other two only look alike.", "車"),
  v("writing", "【みず】をください。", "水|木|火|氷", "水 is water. 木 is a tree, 火 is fire and 氷, with one more dot, is ice.", "水"),
  v("writing", "駅で友だちに【あいました】。", "会いました|合いました|今いました|食いました", "Meeting a person is 会う. 合う means to fit or match.", "会う"),
  v("context", "暑いですから、窓を＿＿ください。", "開けて|閉めて|消して|着て", "It is hot, so the window should be opened, 開ける. 閉める is to close, 消す to turn off and 着る to wear.", "開ける"),
  v("context", "この道は車が多いですから、＿＿です。", "危ない|おいしい|若い|甘い", "Many cars make a road dangerous, 危ない. The others mean tasty, young and sweet.", "危ない"),
  v("context", "図書館で本を三＿＿借りました。", "冊|枚|本|台", "Books are counted with 冊. 枚 is for flat things, 本 for long things and 台 for machines."),
  v("context", "寒いですから、＿＿を着ます。", "コート|くつ|ぼうし|めがね", "着る is for things you put your arms through, like a coat. Shoes take はく, and hats and glasses take かぶる and かける.", "コート"),
  v("same", "この部屋は【うるさい】です。", "静かじゃないです|広くないです|きれいじゃないです|明るくないです", "うるさい is noisy, so the room is not quiet.", "うるさい"),
  v("same", "父は【医者】です。", "父は病院で働いています|父は学校で働いています|父は銀行で働いています|父は店で働いています", "医者 is a doctor, who works at a hospital, 病院.", "医者"),
  v("same", "昨日、母に【電話をかけました】。", "昨日、母と電話で話しました|昨日、母に電話を買いました|昨日、母と会いました|昨日、母に手紙を書きました", "電話をかける is to make a call, so they talked on the phone.", "電話"),

  g("n5_g006", "毎日、電車＿＿会社へ行きます。", "で|を|に|が", "で shows how you travel. に would mark where you go, and を what you do something to."),
  g("n5_maeni", "＿＿前に、薬を飲んでください。", "寝る|寝た|寝て|寝", "Before 前に the verb is always in the dictionary form, even about the past."),
  g("n5_temoii", "「すみません、ここで写真を＿＿もいいですか。」「はい、どうぞ。」", "撮って|撮る|撮り|撮った", "〜てもいいですか asks for permission, and needs the て-form."),
  g("n5_amari", "この本は＿＿面白くないです。", "あまり|とても|たくさん|もっと", "面白くない is negative, so あまり, not very, fits. とても goes with positive words."),
  g("n5_moumada", "「もう宿題をしましたか。」「いいえ、＿＿です。」", "まだ|もう|よく|また", "まだです means not yet. もう means already and また means again."),
  g("n5_naru", "春になって、＿＿なりました。", "暖かく|暖かい|暖かいに|暖かくて", "An い-adjective changes to く before なる."),
  g("n5_suki", "妹は歌＿＿上手です。", "が|を|に|で", "What someone is good at is marked with が, not を."),
  g("n5_g010", "私は ＿＿ ＿＿ ★ ＿＿ います。", "で|銀行|働いて|駅の前の", "駅の前の 銀行 で 働いて います: I work at the bank in front of the station. The third piece is で.", "order"),
  g("n5_tekara", "昨日は ＿＿ ＿＿ ★ ＿＿ ました。", "から|寝|して|宿題を", "宿題を して から 寝 ました: I went to bed after doing my homework. The third piece is から.", "order"),
  g("n5_masenka", "日曜日に ＿＿ ＿＿ ★ ＿＿ か。", "行き|一緒に|海へ|ません", "一緒に 海へ 行き ません か: Would you like to go to the sea together? 海へ and 一緒に may trade places, but 行き stays third.", "order"),

  ...r("passage", "私はマリアです。去年の四月に日本へ来ました。今、日本語学校で勉強しています。学校は月曜日から金曜日までです。土曜日はレストランで働きます。日曜日は何もしません。うちでゆっくり休みます。", [
    ["マリアさんは土曜日に何をしますか。", "仕事をします|学校へ行きます|うちで休みます|日本へ来ます", "She works at a restaurant on Saturdays: 土曜日はレストランで働きます."],
    ["マリアさんはいつ日本へ来ましたか。", "去年の四月|今年の四月|去年の九月|先月", "去年の四月に日本へ来ました: April of last year."],
  ]),
  ...r("passage", "ゆみへ\n今日は仕事が忙しいですから、七時に帰ります。冷蔵庫にカレーがあります。先に食べてください。サラダは私が作りますから、待っていてください。\n母より", [
    ["ゆみさんは、お母さんが帰る前に何を食べますか。", "カレー|サラダ|カレーとサラダ|何も食べません", "The note says to eat the curry first, 先に. The salad comes later, when she is home."],
  ]),
  ...r("notice", "さくら図書館\n開いている時間：午前9時～午後7時（土曜日・日曜日は午後5時まで）\n休み：月曜日\n本は一人5冊まで、2週間借りることができます。", [
    ["日曜日は何時まで開いていますか。", "午後5時|午後7時|午前9時|休みです", "On Saturdays and Sundays the library closes at 5 p.m. The day off is Monday."],
    ["この図書館について、正しいのはどれですか。", "本を五冊借りることができます|月曜日に本を借りることができます|本を一か月借りることができます|土曜日は休みです", "Each person may borrow up to five books, for two weeks. Monday is the day off."],
  ]),

  l("task", "男の人と女の人が話しています。", "f: すみません、駅はどこですか。\nm: この道をまっすぐ行ってください。それから、二つ目の角を右に曲がってください。\nf: 二つ目を右ですね。\nm: はい。銀行の隣です。", "女の人はどう行きますか。", "まっすぐ行って、二つ目の角を右に曲がります|まっすぐ行って、一つ目の角を右に曲がります|まっすぐ行って、二つ目の角を左に曲がります|銀行の角を左に曲がります", "He says straight on, then right at the second corner, 二つ目の角を右."),
  l("task", "店で、女の人と店の人が話しています。", "f: このりんごをください。\nm: 一つ百円です。\nf: じゃあ、四つください。\nm: 今日は五つで四百円ですよ。\nf: そうですか。じゃあ、五つお願いします。", "女の人はいくら払いますか。", "四百円|五百円|百円|四百五十円", "She changes to five apples, and today five cost 400 yen."),
  l("task", "先生と学生が話しています。", "m: 先生、明日のテストは何時からですか。\nf: 十時からです。でも、十分前に来てくださいね。\nm: はい、わかりました。", "学生は明日、何時に来ますか。", "九時五十分|十時|十時十分|九時", "The test starts at ten and students come ten minutes before, so 9:50."),
  l("point", "女の人と男の人が話しています。", "f: 昨日、何をしましたか。\nm: 映画を見に行きたかったですが、雨でしたから、うちで本を読みました。\nf: そうですか。私は買い物に行きました。", "男の人は昨日、何をしましたか。", "本を読みました|映画を見ました|買い物をしました|料理をしました", "He wanted to see a film, but it rained, so he read at home. The woman went shopping."),
  l("point", "男の人と女の人が話しています。", "m: 田中さんのお兄さんはどの人ですか。\nf: あの背が高い人です。\nm: 眼鏡をかけている人ですか。\nf: いいえ、眼鏡をかけていません。赤いシャツの人です。", "田中さんのお兄さんはどの人ですか。", "背が高くて、赤いシャツの人|背が低くて、赤いシャツの人|背が高くて、眼鏡の人|背が低くて、眼鏡の人", "He is tall, does not wear glasses and has a red shirt."),
  l("point", "女の人が話しています。", "f: 私は毎日、自転車で学校へ行きます。でも、今日は自転車が壊れましたから、バスで来ました。帰りは友だちと歩いて帰ります。", "女の人は今日、どうやって学校へ来ましたか。", "バスで|自転車で|電車で|歩いて", "Her bicycle broke, so she came by bus today. Walking is for the way home."),
  h("say", "n:朝、先生に会いました。何と言いますか。", "おはようございます。|おやすみなさい。|いただきます。", "In the morning you greet a teacher with おはようございます."),
  h("say", "n:友だちの本を見たいです。何と言いますか。", "その本を見せてください。|その本を見てください。|その本を見ましょうか。", "見せて asks to be shown it. 見てください would tell your friend to look."),
  h("say", "n:店で、水がほしいです。何と言いますか。", "お水をお願いします。|お水はいかがですか。|お水をどうぞ。", "お願いします asks for something. The other two offer water to someone else."),
  h("reply", "m:お国はどちらですか。", "マレーシアです。|あちらです。|きれいですよ。", "お国はどちら asks which country you are from."),
  h("reply", "f:いつ日本へ来ましたか。", "先週です。|飛行機で来ました。|友だちと来ました。", "いつ asks when. The others answer how and with whom."),
  h("reply", "m:コーヒー、もう一杯いかがですか。", "ありがとうございます。いただきます。|はい、どういたしまして。|いいえ、一杯です。", "It is an offer of more coffee, so you thank them and accept."),

  // Added later. New questions go at the end, see arrange().
  ...c("私は毎朝六時に起きます。まず、窓を（1）、外を見ます。天気がいい日は、公園を散歩します。公園には犬（2）います。白くて小さい犬です。名前はわかりませんが、私はとても好きです。家に帰って（3）、朝ご飯を食べます。ご飯のあとは、コーヒーを飲み（4）新聞を読みます。", [
    ["開けて|開ける|開けた|開け", "One action after another is joined with the て-form."],
    ["が|を|で|へ", "〜に〜がいます: there is a dog in the park."],
    ["から|まで|より|など", "帰ってから: after going home."],
    ["ながら|ましょう|たい|ません", "飲みながら: reading the paper while drinking coffee."],
  ]),
];

import { lesson } from "./point";

const p = lesson("N2");

export const n2Points = [
  p("nichigainai", "〜に違いない", "must be, no doubt", "Plain form / Noun + に違いない", ["彼は何か知っているに違いない。|かれはなにかしっているにちがいない。|He must know something.", "あの人は先生に違いない。|あのひとはせんせいにちがいない。|That person must be a teacher."]),
  p("zaruwoenai", "〜ざるを得ない", "have no choice but to", "Verb ない-stem + ざるを得ない (する becomes せざるを得ない)", ["台風で、旅行を中止せざるを得なかった。|たいふうで、りょこうをちゅうしせざるをえなかった。|We had no choice but to call off the trip because of the typhoon.", "証拠がある以上、信じざるを得ない。|しょうこがあるいじょう、しんじざるをえない。|Given the evidence, I have to believe it."]),
  p("wakeganai", "〜わけがない", "there is no way that", "Plain form + わけがない", ["一日で全部覚えられるわけがない。|いちにちでぜんぶおぼえられるわけがない。|There is no way to memorise it all in one day.", "彼が負けるわけがない。|かれがまけるわけがない。|There is no way he will lose."], "Friends drop が: 負けるわけない。"),
  p("kaneru", "〜かねる", "cannot, find it hard to (polite)", "Verb ます-stem + かねる", ["その質問にはお答えしかねます。|そのしつもんにはおこたえしかねます。|I am afraid I cannot answer that question.", "彼の考えには賛成しかねる。|かれのかんがえにはさんせいしかねる。|I find it hard to agree with his idea."]),
  p("kanenai", "〜かねない", "might well (something bad)", "Verb ます-stem + かねない", ["そんな運転では事故を起こしかねない。|そんなうんてんではじこをおこしかねない。|Driving like that could well cause an accident.", "誤解を招きかねない言い方だ。|ごかいをまねきかねないいいかただ。|That way of putting it could be misunderstood."]),
  p("ippoude", "〜一方で / 〜反面", "while on the other hand", "Plain form + 一方で / 反面", ["都会は便利な反面、家賃が高い。|とかいはべんりなはんめん、やちんがたかい。|The city is convenient, but on the other hand rents are high.", "仕事をする一方で、大学にも通っている。|しごとをするいっぽうで、だいがくにもかよっている。|While working, I also go to university."]),
  p("nimokakawarazu", "〜にもかかわらず", "in spite of", "Plain form / Noun + にもかかわらず", ["雨にもかかわらず、大勢の人が集まった。|あめにもかかわらず、おおぜいのひとがあつまった。|Many people gathered in spite of the rain.", "努力したにもかかわらず、失敗した。|どりょくしたにもかかわらず、しっぱいした。|In spite of my efforts, I failed."]),
  p("nimotozuite", "〜に基づいて", "based on", "Noun + に基づいて", ["この映画は事実に基づいて作られた。|このえいがはじじつにもとづいてつくられた。|This film was made from true events.", "調査の結果に基づいて決めます。|ちょうさのけっかにもとづいてきめます。|We will decide based on the results of the survey."]),
  p("nioujite", "〜に応じて", "according to, in response to", "Noun + に応じて", ["収入に応じて、税金が変わる。|しゅうにゅうにおうじて、ぜいきんがかわる。|Tax changes according to income.", "体力に応じて運動してください。|たいりょくにおうじてうんどうしてください。|Please exercise according to your strength."]),
  p("wokikkakeni", "〜をきっかけに", "prompted by", "Noun + をきっかけに", ["入院をきっかけに、たばこをやめた。|にゅういんをきっかけに、たばこをやめた。|My stay in hospital led me to give up smoking.", "旅行をきっかけに、韓国語を始めた。|りょこうをきっかけに、かんこくごをはじめた。|A trip got me started on Korean."]),
  p("shidai", "〜次第", "as soon as, depending on", "Verb ます-stem + 次第, noun + 次第", ["結果がわかり次第、お知らせします。|けっかがわかりしだい、おしらせします。|I will let you know as soon as I have the results.", "行くかどうかは天気次第だ。|いくかどうかはてんきしだいだ。|Whether we go depends on the weather."]),
  p("ijouwa", "〜以上（は） / 〜からには", "now that, since", "Plain form + 以上 / からには", ["約束した以上、守らなければならない。|やくそくしたいじょう、まもらなければならない。|Since I promised, I must keep my word.", "やるからには、勝ちたい。|やるからには、かちたい。|If I am going to do it, I want to win."]),
  p("monoda", "〜ものだ", "used to, it is natural that", "Verb た-form / dictionary form + ものだ", ["子どものころ、よくこの川で遊んだものだ。|こどものころ、よくこのかわであそんだものだ。|I used to play in this river as a child.", "人の心は変わるものだ。|ひとのこころはかわるものだ。|People's hearts change."]),
  p("kotoda", "〜ことだ", "the thing to do is (advice)", "Verb dictionary form / ない-form + ことだ", ["疲れたときは、よく寝ることだ。|つかれたときは、よくねることだ。|When you are tired, the thing to do is sleep well.", "人の悪口は言わないことだ。|ひとのわるぐちはいわないことだ。|You should not speak ill of others."]),
  p("dokoroka", "〜どころか", "far from, let alone", "Plain form / Noun + どころか", ["休むどころか、昨日より忙しい。|やすむどころか、きのうよりいそがしい。|Far from resting, I am busier than yesterday.", "漢字どころか、ひらがなも読めない。|かんじどころか、ひらがなもよめない。|He cannot read hiragana, let alone kanji."]),
  p("tsutsuaru", "〜つつある", "be in the process of", "Verb ます-stem + つつある", ["町の人口は減りつつある。|まちのじんこうはへりつつある。|The population of the town is falling.", "景気は回復しつつある。|けいきはかいふくしつつある。|The economy is recovering."]),
  p("enai", "〜得る / 〜得ない", "can possibly, cannot possibly", "Verb ます-stem + 得る（うる・える） / 得ない（えない）", ["それは誰にでも起こり得ることだ。|それはだれにでもおこりうることだ。|It could happen to anyone.", "そんなことはあり得ない。|そんなことはありえない。|That is impossible."]),
  p("sueni", "〜末に / 〜あげく", "after much, in the end", "Verb た-form / Noun の + 末に / あげく", ["よく考えた末に、会社を辞めた。|よくかんがえたすえに、かいしゃをやめた。|After much thought I left the company.", "散々迷ったあげく、何も買わなかった。|さんざんまよったあげく、なにもかわなかった。|After a lot of hesitation, I bought nothing."]),
  p("nikagiri", "〜に限り / 〜に限らず", "only for, not only", "Noun + に限り / に限らず", ["本日に限り、全品半額です。|ほんじつにかぎり、ぜんぴんはんがくです。|Today only, everything is half price.", "この歌は若者に限らず、皆に人気がある。|このうたはわかものにかぎらず、みなににんきがある。|This song is popular with everyone, not only the young."]),
  p("uede", "〜上で", "after doing, once", "Verb た-form / Noun の + 上で", ["家族と相談した上で、お返事します。|かぞくとそうだんしたうえで、おへんじします。|I will reply once I have talked with my family.", "内容をご確認の上で、サインしてください。|ないようをごかくにんのうえで、サインしてください。|Please sign after checking the contents."]),
  p("monono", "〜ものの", "although", "Plain form + ものの", ["買ったものの、一度も使っていない。|かったものの、いちどもつかっていない。|I bought it, but I have never used it.", "頭ではわかるものの、うまく説明できない。|あたまではわかるものの、うまくせつめいできない。|I understand it, but I cannot explain it well."]),
  p("wotowazu", "〜を問わず", "regardless of", "Noun + を問わず", ["年齢を問わず、誰でも参加できます。|ねんれいをとわず、だれでもさんかできます。|Anyone can take part regardless of age.", "この店は昼夜を問わず込んでいる。|このみせはちゅうやをとわずこんでいる。|This place is crowded day and night."]),
  p("saichuuni", "〜最中に", "right in the middle of", "Verb ている / Noun の + 最中に", ["会議の最中に、電話が鳴った。|かいぎのさいちゅうに、でんわがなった。|The phone rang in the middle of the meeting.", "料理をしている最中に、地震があった。|りょうりをしているさいちゅうに、じしんがあった。|There was an earthquake while I was cooking."]),
  p("naikotoniwa", "〜ないことには", "unless", "Verb ない-form + ことには", ["実際に見ないことには、何とも言えない。|じっさいにみないことには、なんともいえない。|I cannot say anything until I actually see it.", "お金がないことには、始められない。|おかねがないことには、はじめられない。|We cannot begin without money."]),
];

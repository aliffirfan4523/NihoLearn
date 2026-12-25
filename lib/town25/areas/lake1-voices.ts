/** Who speaks in Lake Country and on the collectors' floor, and their recorded lines. A recording is found by name and line, in this order. */
import type { Voiced } from "./api";

export const VOICED: Voiced[] = [
  { id: "lake1-boat", name: "ふねの ひと", voice: "40代の湖のボート屋の男性。日に焼けた、少し低くてのんびりした声。親切にゆっくり話す", lines: [
    ["ライフジャケットを きてから のって くださいね。", "Raifu jaketto o kite kara notte kudasai ne.", "Put on a life jacket before you get in."],
    ["はい。まず ライフジャケットを きてね。", "Hai. Mazu raifu jaketto o kite ne.", "Right. First put on a life jacket."],
    ["さきに こちらで おねがいします。", "Saki ni kochira de onegai shimasu.", "Please come to me first."],
    ["ライフジャケットを きて ください。", "Raifu jaketto o kite kudasai.", "Please put on a life jacket."],
    ["おかえりなさい。どうでしたか。", "Okaerinasai. Dou deshita ka.", "Welcome back. How was it?"],
  ] },
  { id: "lake1-cook", name: "おばあさん", voice: "70代のほうとう屋のおばあちゃん。温かくてやわらかい、少し高めの声。にこにこしながら話す", lines: [
    ["ありがとうございました。また きてね。", "Arigatou gozaimashita. Mata kite ne.", "Thank you. Come again."],
    ["せきで まって いてね。", "Seki de matte ite ne.", "Wait at your seat."],
    ["はいよ。ぐつぐつ にるから、すわって まっててね。", "Hai yo. Gutsugutsu niru kara, suwatte mattete ne.", "Right you are. It has to simmer, so sit and wait."],
    ["おまたせ！ あついから きを つけてね。", "Omatase! Atsui kara ki o tsukete ne.", "Sorry to keep you waiting! It is hot, so take care."],
    ["あら、おかいけい まだですよ。", "Ara, okaikei mada desu yo.", "Oh, you haven't paid yet."],
  ] },
  { id: "lake1-farmer", name: "のうかの ひと", voice: "50代のぶどう農家の女性。明るくて元気な、はりのある声。気さくに話す", lines: [
    ["まず、わたしに こえを かけて くださいね。", "Mazu, watashi ni koe o kakete kudasai ne.", "Come and have a word with me first."],
    ["あれ、かずが ちがうよ。もう いちど おねがいね。", "Are, kazu ga chigau yo. Mou ichido onegai ne.", "Huh, wrong number. The grapes went back; try again."],
    ["ありがとう！ はい、ろっぴゃくえん。", "Arigatou! Hai, roppyaku en.", "Thank you! Here's ¥600."],
    ["ぶどうを ひとふさ とって ください。", "Budou o hitofusa totte kudasai.", "Please pick one bunch of grapes. (Pay: ¥600)"],
    ["ぶどうを ふたふさ とって ください。", "Budou o futafusa totte kudasai.", "Please pick two bunches of grapes. (Pay: ¥600)"],
    ["ぶどうを さんふさ とって ください。", "Budou o sanfusa totte kudasai.", "Please pick three bunches of grapes. (Pay: ¥600)"],
    ["ぶどうを よんふさ とって ください。", "Budou o yonfusa totte kudasai.", "Please pick four bunches of grapes. (Pay: ¥600)"],
    ["ぶどうを ごふさ とって ください。", "Budou o gofusa totte kudasai.", "Please pick five bunches of grapes. (Pay: ¥600)"],
    ["ひとふさですよ。とれましたか。", "hitofusa desu yo. Toremashita ka.", "One bunch, remember. Got them?"],
    ["ふたふさですよ。とれましたか。", "futafusa desu yo. Toremashita ka.", "Two bunches, remember. Got them?"],
    ["さんふさですよ。とれましたか。", "sanfusa desu yo. Toremashita ka.", "Three bunches, remember. Got them?"],
    ["よんふさですよ。とれましたか。", "yonfusa desu yo. Toremashita ka.", "Four bunches, remember. Got them?"],
    ["ごふさですよ。とれましたか。", "gofusa desu yo. Toremashita ka.", "Five bunches, remember. Got them?"],
  ] },
  { id: "lake1-ropeway", name: "かかりの ひと", voice: "30代のロープウェイ係の女性。澄んだ明るい声で、はきはきと丁寧に案内する", lines: [
    ["どうぞ、のって ください。", "Douzo, notte kudasai.", "Please get on."],
    ["はい。のりばは みぎです。", "Hai. Noriba wa migi desu.", "Here you are. Boarding is on the right."],
    ["さきに きっぷを かって ください。", "Saki ni kippu o katte kudasai.", "Please buy a ticket first."],
    ["おかえりなさい。", "Okaerinasai.", "Welcome back."],
  ] },
  { id: "lake1-maker", name: "しょくにんさん", voice: "60代の竹細工の職人の男性。低くて落ち着いた声。言葉少なく、ゆっくり温かく話す", lines: [
    ["つくえで あんで ください。", "Tsukue de ande kudasai.", "Weave at the table."],
    ["では、つくえへ どうぞ。", "Dewa, tsukue e douzo.", "Then come to the table."],
    ["さきに こちらで おねがいします。", "Saki ni kochira de onegai shimasu.", "Please see me first."],
    ["じょうずですね！ はい、あなたの かごですよ。", "Jouzu desu ne! Hai, anata no kago desu yo.", "You did well! Here, this basket is yours."],
  ] },
  { id: "lake1-okami", name: "おかみさん", voice: "40代の湯豆腐の店のおかみさん。上品で柔らかい声。ゆっくり丁寧に話す", lines: [
    ["くつを ぬいで ください。", "Kutsu o nuide kudasai.", "Please take off your shoes."],
    ["おかいけいは あちらで どうぞ。", "Okaikei wa achira de douzo.", "Please pay over there."],
    ["おまたせしました。どうぞ。", "Omatase shimashita. Douzo.", "Sorry to keep you waiting. Here you are."],
    ["ゆっくり して いって くださいね。", "Yukkuri shite itte kudasai ne.", "Do stay and relax."],
    ["ありがとうございました。", "Arigatou gozaimashita.", "Thank you very much."],
    ["あ、おかいけいを おねがいします。", "A, okaikei o onegai shimasu.", "Oh, the bill, please, before you go."],
  ] },
  { id: "lake1-books", name: "ほんやさん", voice: "50代の古本屋のおじさん。少し低めの穏やかな声。のんびり気さくに話す", lines: [
    ["おかねが たりませんね。", "Okane ga tarimasen ne.", "You do not have enough money. Try the toy shop's little job."],
    ["はい、いっさつね。まいど ありがとう！", "Hai, issatsu ne. Maido arigatou!", "Right, one book. Thanks! (Books are counted with さつ.)"],
    ["おかねが たりませんね。", "Okane ga tarimasen ne.", "You do not have enough money."],
  ] },
  { id: "lake1-toys", name: "おもちゃやさん", voice: "20代後半のおもちゃ屋の男性店員。明るくて人なつっこい声。楽しそうに話す", lines: [
    ["あ、それじゃないです。いろを よく みてね。", "A, sore ja nai desu. Iro o yoku mite ne.", "Ah, not that one. Look at the colour."],
    ["そう、それです！ はい、よんひゃくえん。", "Sou, sore desu! Hai, yonhyaku en.", "Yes, that's the one! Here's ¥400."],
    ["てつだって ください。あかい ロボットを とって ください。", "Tetsudatte kudasai. akai robotto o totte kudasai.", "Help me, please. Fetch me the red robot. (Pay: ¥400)"],
    ["てつだって ください。あおい ロボットを とって ください。", "Tetsudatte kudasai. aoi robotto o totte kudasai.", "Help me, please. Fetch me the blue robot. (Pay: ¥400)"],
    ["てつだって ください。きいろい ロボットを とって ください。", "Tetsudatte kudasai. kiiroi robotto o totte kudasai.", "Help me, please. Fetch me the yellow robot. (Pay: ¥400)"],
    ["てつだって ください。しろい ロボットを とって ください。", "Tetsudatte kudasai. shiroi robotto o totte kudasai.", "Help me, please. Fetch me the white robot. (Pay: ¥400)"],
    ["あかい ロボットですよ。どれですか。", "akai robotto desu yo. Dore desu ka.", "The red robot, remember. Which one is it?"],
    ["あおい ロボットですよ。どれですか。", "aoi robotto desu yo. Dore desu ka.", "The blue robot, remember. Which one is it?"],
    ["きいろい ロボットですよ。どれですか。", "kiiroi robotto desu yo. Dore desu ka.", "The yellow robot, remember. Which one is it?"],
    ["しろい ロボットですよ。どれですか。", "shiroi robotto desu yo. Dore desu ka.", "The white robot, remember. Which one is it?"],
  ] },
  { id: "lake1-traveller", name: "Traveller", voice: "20代の旅行中の男性。明るくて弾んだ声", lines: [
    ["みて、やまが みずに うつってる。", "Mite, yama ga mizu ni utsutteru.", ""],
  ] },
  { id: "lake1-painter", name: "Painter", voice: "30代の画家の女性。静かで落ち着いた声。ゆったり話す", lines: [
    ["この やま、まいにち かいてるんです。", "Kono yama, mainichi kaiterun desu.", ""],
  ] },
  { id: "lake1-granny", name: "Old woman", voice: "80代の散歩中のおばあさん。小さめの、しわがれた優しい声。ゆっくり話す", lines: [
    ["きょうは やまが よく みえるねえ。", "Kyou wa yama ga yoku mieru nee.", ""],
  ] },
  { id: "lake1-monk", name: "Monk", voice: "60代のお坊さん。低くて響く、とても穏やかな声", lines: [
    ["ほら、たけの おとが きこえるでしょう。", "Hora, take no oto ga kikoeru deshou.", ""],
  ] },
  { id: "lake1-student", name: "Student", voice: "17歳の男子高校生。若くてはっきりした声。少し早口", lines: [
    ["この はし、ながいですね！", "Kono hashi, nagai desu ne!", ""],
  ] },
];

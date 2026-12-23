import type { Exchange, Said } from "@/lib/street/neighbours";
import type { Townsperson } from "@/lib/street/townsfolk";

/** The people of the longer town and of the seaside, one stop further. Written by Claude, so the Japanese needs a fluent speaker's check. */

export type NewcomerId =
  | "ogawa" | "hayashi" | "itou" | "nakamura" | "matsuda" | "mei"
  | "nami" | "umino" | "fujita" | "miko" | "okami" | "fisher" | "ryou" | "linh";

const say = (japanese: string, romaji: string, english: string): Said => ({ japanese, romaji, english });
const ex = (text: Said, right: Said, ...wrong: [Said, Said]): Exchange => ({ text, right, wrong });

const thankYou = say("ありがとう ございます。", "arigatou gozaimasu", "Thank you very much.");
const goodMorning = say("おはよう ございます。", "ohayou gozaimasu", "Good morning.");
const goodNight = say("おやすみなさい。", "oyasuminasai", "Good night.");
const afterEating = say("ごちそうさまでした。", "gochisousama deshita", "Said after eating.");
const welcomeBack = say("おかえり！", "okaeri!", "Welcome back!");
const congratulations = say("おめでとう！", "omedetou!", "Congratulations!");
const nightNight = say("おやすみ！", "oyasumi!", "Good night!");

export const NEWCOMERS: Record<NewcomerId, Townsperson> = {
  ogawa: {
    name: "Ogawa, the librarian",
    formal: true,
    polite: [
      ex(say("なにを さがしていますか。", "nani o sagashite imasu ka", "What are you looking for?"), say("にほんごの ほんを さがしています。", "nihongo no hon o sagashite imasu", "I'm looking for Japanese books."), say("にほんごの ほんを のんでいます。", "nihongo no hon o nonde imasu", "I'm drinking a Japanese book."), say("はい、にさつ あります。", "hai, nisatsu arimasu", "Yes, there are two books.")),
      ex(say("としょかんの カードは ありますか。", "toshokan no kaado wa arimasu ka", "Do you have a library card?"), say("いいえ、まだ ありません。", "iie, mada arimasen", "No, not yet."), say("いいえ、まだ ねません。", "iie, mada nemasen", "No, I'm not sleeping yet."), say("いいえ、カードは おもいです。", "iie, kaado wa omoi desu", "No, the card is heavy.")),
      ex(say("にしゅうかん かりられます。", "nishuukan kariraremasu", "You can borrow it for two weeks."), say("わかりました。かります。", "wakarimashita. karimasu", "I see. I'll borrow it."), say("わかりました。たべます。", "wakarimashita. tabemasu", "I see. I'll eat it."), goodNight),
    ],
    casual: [
      ex(say("あの ほんは どうでしたか。", "ano hon wa dou deshita ka", "How was that book?"), say("とても おもしろかったです。", "totemo omoshirokatta desu", "It was very interesting."), say("とても あたたかかったです。", "totemo atatakakatta desu", "It was very warm."), say("とても おなかが すきました。", "totemo onaka ga sukimashita", "I got very hungry.")),
      ex(say("あたらしい ほんが きましたよ。", "atarashii hon ga kimashita yo", "A new book has come in."), say("ほんとうですか。よみたいです。", "hontou desu ka. yomitai desu", "Really? I want to read it."), say("ほんとうですか。およぎたいです。", "hontou desu ka. oyogitai desu", "Really? I want to swim."), afterEating),
      ex(say("ここでは しずかに おねがいします。", "koko dewa shizuka ni onegai shimasu", "Please be quiet in here."), say("すみません、きを つけます。", "sumimasen, ki o tsukemasu", "I'm sorry, I'll be careful."), say("すみません、うたいます。", "sumimasen, utaimasu", "I'm sorry, I'll sing."), say("すみません、でんわを します。", "sumimasen, denwa o shimasu", "Excuse me, I'll make a phone call.")),
    ],
  },
  hayashi: {
    name: "Hayashi, who works at the post office",
    polite: [
      ex(say("どちらまで おくりますか。", "dochira made okurimasu ka", "Where are you sending it?"), say("マレーシアまで おねがいします。", "mareeshia made onegai shimasu", "To Malaysia, please."), say("くじまで おねがいします。", "kuji made onegai shimasu", "Until nine o'clock, please."), say("わたしは マレーシアです。", "watashi wa mareeshia desu", "I am Malaysia.")),
      ex(say("こうくうびんで いいですか。", "koukuubin de ii desu ka", "Is airmail all right?"), say("はい、おねがいします。", "hai, onegai shimasu", "Yes, please."), say("はい、さんびきです。", "hai, sanbiki desu", "Yes, three animals."), say("いいえ、ばんごはんです。", "iie, bangohan desu", "No, it's dinner.")),
      ex(say("いっしゅうかんぐらい かかります。", "isshuukan gurai kakarimasu", "It takes about a week."), say("だいじょうぶです。おねがいします。", "daijoubu desu. onegai shimasu", "That's fine. Please send it."), say("だいじょうぶです。げつようびでした。", "daijoubu desu. getsuyoubi deshita", "That's fine. It was Monday."), afterEating),
    ],
    casual: [
      ex(say("たま、てがみ きてるよ！", "tama, tegami kiteru yo!", "Tama, there's a letter for you!"), say("ほんと？だれから？", "honto? dare kara?", "Really? Who from?"), say("ほんと？いくら？", "honto? ikura?", "Really? How much?"), say("ほんと？なんさい？", "honto? nansai?", "Really? How old?")),
      ex(say("おもい はこだね。なに これ？", "omoi hako da ne. nani kore?", "This box is heavy. What is it?"), say("ほんだよ。", "hon da yo", "It's books."), say("あしただよ。", "ashita da yo", "It's tomorrow."), say("ひだりだよ。", "hidari da yo", "It's on the left.")),
      ex(say("ねんがじょう、もう かいた？", "nengajou, mou kaita?", "Have you written your New Year cards yet?"), say("まだ。これから かくよ。", "mada. kore kara kaku yo", "Not yet. I'll write them now."), say("まだ。もう ぜんぶ かいたよ。", "mada. mou zenbu kaita yo", "Not yet. I've written them all."), say("うん、おいしかったよ。", "un, oishikatta yo", "Yes, they were tasty.")),
    ],
  },
  itou: {
    name: "Itou, the doctor",
    formal: true,
    polite: [
      ex(say("きょうは どうしましたか。", "kyou wa dou shimashita ka", "What seems to be the matter today?"), say("あたまが いたいです。", "atama ga itai desu", "I have a headache."), say("あたまが いいです。", "atama ga ii desu", "I'm clever."), say("あたまを かいました。", "atama o kaimashita", "I bought a head.")),
      ex(say("いつから いたいですか。", "itsu kara itai desu ka", "Since when has it hurt?"), say("きのうからです。", "kinou kara desu", "Since yesterday."), say("えきからです。", "eki kara desu", "From the station."), say("らいしゅうからです。", "raishuu kara desu", "Since next week.")),
      ex(say("おだいじに。", "odaiji ni", "Take care of yourself."), thankYou, say("いらっしゃいませ。", "irasshaimase", "Welcome to our shop."), congratulations),
    ],
    casual: [
      ex(say("たまさん、もう だいじょうぶですか。", "tama-san, mou daijoubu desu ka", "Are you all right now, Tama?"), say("はい、げんきに なりました。", "hai, genki ni narimashita", "Yes, I'm well again."), say("はい、びょうきに なりたいです。", "hai, byouki ni naritai desu", "Yes, I want to get ill."), say("はい、いしゃを たべました。", "hai, isha o tabemashita", "Yes, I ate a doctor.")),
      ex(say("くすりは のみましたか。", "kusuri wa nomimashita ka", "Did you take your medicine?"), say("はい、あさ のみました。", "hai, asa nomimashita", "Yes, I took it in the morning."), say("はい、あした のみました。", "hai, ashita nomimashita", "Yes, I took it tomorrow."), say("はい、くつを のみました。", "hai, kutsu o nomimashita", "Yes, I drank my shoes.")),
      ex(say("よる なんじに ねますか。", "yoru nanji ni nemasu ka", "What time do you go to bed?"), say("じゅうじに ねます。", "juuji ni nemasu", "I go to bed at ten."), say("じゅうじに おきました。", "juuji ni okimashita", "I got up at ten."), say("じゅっぴき ねます。", "juppiki nemasu", "Ten of us sleep.")),
    ],
  },
  nakamura: {
    name: "Nakamura, the baker",
    polite: [
      ex(say("やきたてですよ！", "yakitate desu yo!", "It's fresh from the oven!"), say("いい においですね。", "ii nioi desu ne", "It smells good."), say("いい てんきでした。", "ii tenki deshita", "The weather was good."), say("ながい よるですね。", "nagai yoru desu ne", "It's a long night.")),
      ex(say("トレーと トングを どうぞ。", "toree to tongu o douzo", "Please take a tray and tongs."), say("ありがとう ございます。じぶんで とります。", "arigatou gozaimasu. jibun de torimasu", "Thank you. I'll pick them myself."), say("ありがとう ございます。トレーを たべます。", "arigatou gozaimasu. toree o tabemasu", "Thank you. I'll eat the tray."), goodNight),
      ex(say("こちらで たべますか。", "kochira de tabemasu ka", "Will you eat here?"), say("いいえ、もって かえります。", "iie, motte kaerimasu", "No, I'll take it home."), say("いいえ、あるいて たべません。", "iie, aruite tabemasen", "No, I don't eat on foot."), say("いいえ、きのう かえりました。", "iie, kinou kaerimashita", "No, I went home yesterday.")),
    ],
    casual: [
      ex(say("たま、これ あじみ して！", "tama, kore ajimi shite!", "Tama, taste this!"), say("うん！あまくて おいしい！", "un! amakute oishii!", "Yes! It's sweet and tasty!"), say("うん！せまくて おもい！", "un! semakute omoi!", "Yes! It's narrow and heavy!"), say("うん！いってきます！", "un! ittekimasu!", "Yes! I'm off!")),
      ex(say("まいあさ さんじに おきるの。", "maiasa sanji ni okiru no", "I get up at three every morning."), say("えっ、はやいね！", "e, hayai ne!", "What, that's early!"), say("えっ、やすいね！", "e, yasui ne!", "What, that's cheap!"), say("えっ、おそいね！", "e, osoi ne!", "What, that's late!")),
      ex(say("メロンパン、のこり ひとつだよ。", "meronpan, nokori hitotsu da yo", "There's one melon bread left."), say("じゃ、それ かう！", "ja, sore kau!", "Then I'll buy it!"), say("じゃ、それ きる！", "ja, sore kiru!", "Then I'll wear it!"), say("じゃ、それ うる！", "ja, sore uru!", "Then I'll sell it!")),
    ],
  },
  matsuda: {
    name: "Matsuda, a grandfather in the park",
    polite: [
      ex(say("いい てんきですね。", "ii tenki desu ne", "Nice weather, isn't it?"), say("そうですね。あたたかいですね。", "sou desu ne. atatakai desu ne", "Yes, it is. It's warm."), say("そうですね。からいですね。", "sou desu ne. karai desu ne", "Yes, it is. It's spicy."), say("いいえ、てんきは いません。", "iie, tenki wa imasen", "No, the weather isn't in.")),
      ex(say("まいあさ さんぽを しています。", "maiasa sanpo o shite imasu", "I take a walk every morning."), say("けんこうに いいですね。", "kenkou ni ii desu ne", "That's good for your health."), say("さんぽは おいしいですね。", "sanpo wa oishii desu ne", "Walks taste good."), say("けんこうは たかいですね。", "kenkou wa takai desu ne", "Health is expensive.")),
      ex(say("ここに すわりませんか。", "koko ni suwarimasen ka", "Won't you sit here?"), say("ありがとう ございます。しつれいします。", "arigatou gozaimasu. shitsurei shimasu", "Thank you. Excuse me."), say("はい、たちます。", "hai, tachimasu", "Yes, I'll stand up."), say("はい、もう たべました。", "hai, mou tabemashita", "Yes, I've already eaten.")),
    ],
    casual: [
      ex(say("おお、たま。きょうも げんきだな。", "oo, tama. kyou mo genki da na", "Oh, Tama. You're lively again today."), say("うん、げんき！おじいさんは？", "un, genki! ojiisan wa?", "Yes, I'm well! And you?"), say("うん、でんき！おじいさんは？", "un, denki! ojiisan wa?", "Yes, electricity! And you?"), say("うん、げんかん！", "un, genkan!", "Yes, the front hall!")),
      ex(say("まごが あした くるんだ。", "mago ga ashita kuru n da", "My grandchild is coming tomorrow."), say("よかったね！たのしみだね。", "yokatta ne! tanoshimi da ne", "That's great! You must be looking forward to it."), say("たいへん！にげて！", "taihen! nigete!", "Oh no! Run away!"), say("よかったね！もう かえったね。", "yokatta ne! mou kaetta ne", "That's great! They've already gone home.")),
      ex(say("さくらは まだかな。", "sakura wa mada ka na", "I wonder when the cherry trees will bloom."), say("もうすぐ さくよ。", "mou sugu saku yo", "They'll bloom soon."), say("もうすぐ なくよ。", "mou sugu naku yo", "They'll cry soon."), say("もうすぐ およぐよ。", "mou sugu oyogu yo", "They'll swim soon.")),
    ],
  },
  mei: {
    name: "Mei, a little girl on the swings",
    child: true,
    polite: [
      ex(say("ぶらんこ、すき？", "buranko, suki?", "Do you like swings?"), say("うん、だいすき！", "un, daisuki!", "Yes, I love them!"), say("うん、ごじ！", "un, goji!", "Yes, five o'clock!"), say("うん、みず！", "un, mizu!", "Yes, water!")),
      ex(say("おして！", "oshite!", "Push me!"), say("いいよ。いくよ！", "ii yo. iku yo!", "OK. Here we go!"), say("いいよ。おやすみ！", "ii yo. oyasumi!", "OK. Good night!"), afterEating),
      ex(say("つぎ、たまの ばんだよ。", "tsugi, tama no ban da yo", "It's your turn next, Tama."), say("やった！ありがとう！", "yatta! arigatou!", "Yay! Thank you!"), say("やった！まずい！", "yatta! mazui!", "Yay! It tastes bad!"), say("いらっしゃい！", "irasshai!", "Welcome to our shop!")),
    ],
    casual: [
      ex(say("たま、おにごっこ しよう！", "tama, onigokko shiyou!", "Tama, let's play tag!"), say("いいよ！まて まて！", "ii yo! mate mate!", "OK! I'll catch you!"), say("いいよ！にもつ にもつ！", "ii yo! nimotsu nimotsu!", "OK! Luggage, luggage!"), welcomeBack),
      ex(say("おなか すいた…", "onaka suita...", "I'm hungry..."), say("パン、たべる？", "pan, taberu?", "Want some bread?"), say("いす、たべる？", "isu, taberu?", "Want to eat a chair?"), say("ほん、たべる？", "hon, taberu?", "Want to eat a book?")),
      ex(say("ママが きた！ばいばい！", "mama ga kita! baibai!", "Mummy's here! Bye-bye!"), say("ばいばい！また あそぼうね。", "baibai! mata asobou ne", "Bye-bye! Let's play again."), say("ただいま！あさごはんは？", "tadaima! asagohan wa?", "I'm home! Where's breakfast?"), say("はじめまして！たまです。", "hajimemashite! tama desu", "Nice to meet you! I'm Tama.")),
    ],
  },
  nami: {
    name: "Nami, who runs the beach house",
    polite: [
      ex(say("いらっしゃいませ！あついですね。", "irasshaimase! atsui desu ne", "Welcome! It's hot, isn't it?"), say("はい、とても あついです。", "hai, totemo atsui desu", "Yes, it's very hot."), say("はい、とても からいです。", "hai, totemo karai desu", "Yes, it's very spicy."), say("はい、とても ちいさいです。", "hai, totemo chiisai desu", "Yes, it's very small.")),
      ex(say("なにあじが いいですか。", "nani aji ga ii desu ka", "What flavour would you like?"), say("いちごが いいです。", "ichigo ga ii desu", "Strawberry, please."), say("いちじが いいです。", "ichiji ga ii desu", "One o'clock, please."), say("くつが いいです。", "kutsu ga ii desu", "Shoes, please.")),
      ex(say("シャワーは あちらです。", "shawaa wa achira desu", "The shower is over there."), say("ありがとう ございます。いくらですか。", "arigatou gozaimasu. ikura desu ka", "Thank you. How much is it?"), say("ありがとう ございます。いただきます。", "arigatou gozaimasu. itadakimasu", "Thank you. Let me eat it."), say("おめでとう ございます。", "omedetou gozaimasu", "Congratulations.")),
    ],
    casual: [
      ex(say("たま！うみ、はいった？", "tama! umi, haitta?", "Tama! Have you been in the sea?"), say("うん、きもちよかった！", "un, kimochiyokatta!", "Yes, it felt great!"), say("うん、よみやすかった！", "un, yomiyasukatta!", "Yes, it was easy to read!"), say("うん、おもかった！", "un, omokatta!", "Yes, it was heavy!")),
      ex(say("すいか、いっしょに たべよう！", "suika, issho ni tabeyou!", "Let's eat watermelon together!"), say("やった！たべよう！", "yatta! tabeyou!", "Yay! Let's!"), say("やった！ねよう！", "yatta! neyou!", "Yay! Let's sleep!"), say("やった！かえろう！", "yatta! kaerou!", "Yay! Let's go home!")),
      ex(say("ひやけ したね。", "hiyake shita ne", "You've got sunburnt."), say("うん、ちょっと いたい。", "un, chotto itai", "Yes, it hurts a little."), say("うん、ちょっと あまい。", "un, chotto amai", "Yes, it's a little sweet."), say("うん、ちょっと おそい。", "un, chotto osoi", "Yes, it's a little late.")),
    ],
  },
  umino: {
    name: "Umino, who looks after the penguins",
    polite: [
      ex(say("ペンギンは はじめてですか。", "pengin wa hajimete desu ka", "Is it your first time seeing penguins?"), say("はい、はじめて みました。", "hai, hajimete mimashita", "Yes, I've never seen one before."), say("はい、はじめて のみました。", "hai, hajimete nomimashita", "Yes, I've never drunk one before."), say("はい、ペンギンです。", "hai, pengin desu", "Yes, I'm a penguin.")),
      ex(say("さんじに えさを あげますよ。", "sanji ni esa o agemasu yo", "I feed them at three."), say("みても いいですか。", "mite mo ii desu ka", "May I watch?"), say("うっても いいですか。", "utte mo ii desu ka", "May I sell them?"), say("さんじに ねましたか。", "sanji ni nemashita ka", "Did you sleep at three?")),
      ex(say("ガラスを たたかないでください。", "garasu o tatakanaide kudasai", "Please don't tap on the glass."), say("はい、わかりました。", "hai, wakarimashita", "Yes, I understand."), say("はい、たたきます。", "hai, tatakimasu", "Yes, I'll tap on it."), say("いいえ、ガラスは たべません。", "iie, garasu wa tabemasen", "No, I don't eat glass.")),
    ],
    casual: [
      ex(say("たま、あかちゃんが うまれたよ！", "tama, akachan ga umareta yo!", "Tama, a baby has been born!"), say("ほんと？みたい！", "honto? mitai!", "Really? I want to see it!"), say("ほんと？からい！", "honto? karai!", "Really? It's spicy!"), say("ほんと？さようなら！", "honto? sayounara!", "Really? Goodbye!")),
      ex(say("くらげは ずっと みていられるね。", "kurage wa zutto mite irareru ne", "You could watch jellyfish forever."), say("うん、きれいだね。", "un, kirei da ne", "Yes, they're beautiful."), say("うん、うるさいね。", "un, urusai ne", "Yes, they're noisy."), say("うん、すっぱいね。", "un, suppai ne", "Yes, they're sour.")),
      ex(say("さかな、たべちゃ だめだよ！", "sakana, tabecha dame da yo!", "No eating the fish!"), say("たべないよ！みるだけ！", "tabenai yo! miru dake!", "I won't! I'm only looking!"), say("たべないよ！いただきます！", "tabenai yo! itadakimasu!", "I won't! Let me eat!"), say("だいじょうぶ、もう たべた！", "daijoubu, mou tabeta!", "It's fine, I've already eaten them!")),
    ],
  },
  fujita: {
    name: "Fujita, who sells souvenirs",
    polite: [
      ex(say("おみやげですか。", "omiyage desu ka", "Is it a souvenir?"), say("はい、かぞくに あげます。", "hai, kazoku ni agemasu", "Yes, it's for my family."), say("はい、かぞくを あげます。", "hai, kazoku o agemasu", "Yes, I'm giving my family away."), say("はい、おととい あげます。", "hai, ototoi agemasu", "Yes, I'll give it the day before yesterday.")),
      ex(say("つつみましょうか。", "tsutsumimashou ka", "Shall I wrap it?"), say("はい、おねがいします。", "hai, onegai shimasu", "Yes, please."), say("はい、おかえりなさい。", "hai, okaerinasai", "Yes, welcome home."), say("はい、つめたいです。", "hai, tsumetai desu", "Yes, it's cold.")),
      ex(say("まねきねこは おきゃくさんを よびますよ。", "manekineko wa okyakusan o yobimasu yo", "A beckoning cat calls in customers."), say("わたしも ねこです！", "watashi mo neko desu!", "I'm a cat too!"), say("わたしも くるまです！", "watashi mo kuruma desu!", "I'm a car too!"), say("ねこは あさってです！", "neko wa asatte desu!", "The cat is the day after tomorrow!")),
    ],
    casual: [
      ex(say("たま、おちゃ のんで いきな。", "tama, ocha nonde ikina", "Tama, stay for some tea."), say("ありがとう！いただきます。", "arigatou! itadakimasu", "Thank you! I'd love some."), say("ありがとう！ごめんなさい。", "arigatou! gomennasai", "Thank you! I'm sorry."), say("ありがとう！おちゃは はしる。", "arigatou! ocha wa hashiru", "Thank you! Tea runs.")),
      ex(say("どの だるまが すき？", "dono daruma ga suki?", "Which daruma do you like?"), say("この あかいの！", "kono akai no!", "This red one!"), say("この からいの！", "kono karai no!", "This spicy one!"), say("この ねむいの！", "kono nemui no!", "This sleepy one!")),
      ex(say("おきゃくさん、すくないね。", "okyakusan, sukunai ne", "There aren't many customers."), say("あしたは くるよ！", "ashita wa kuru yo!", "They'll come tomorrow!"), say("きのうは くるよ！", "kinou wa kuru yo!", "They'll come yesterday!"), congratulations),
    ],
  },
  miko: {
    name: "the shrine maiden",
    formal: true,
    polite: [
      ex(say("ようこそ おまいりくださいました。", "youkoso omairi kudasaimashita", "Welcome to our shrine."), say("こんにちは。きれいな じんじゃですね。", "konnichiwa. kirei na jinja desu ne", "Hello. What a beautiful shrine."), say("こんにちは。おいしい じんじゃですね。", "konnichiwa. oishii jinja desu ne", "Hello. What a tasty shrine."), goodNight),
      ex(say("おみくじを ひきますか。", "omikuji o hikimasu ka", "Would you like to draw a fortune?"), say("はい、ひいてみます。", "hai, hiite mimasu", "Yes, I'll try one."), say("はい、かぜを ひきました。", "hai, kaze o hikimashita", "Yes, I've caught a cold."), say("はい、ギターを ひきます。", "hai, gitaa o hikimasu", "Yes, I play the guitar.")),
      ex(say("だいきちです！", "daikichi desu!", "It's the best luck!"), say("やった！うれしいです！", "yatta! ureshii desu!", "Yay! I'm happy!"), say("ああ、かなしいです。", "aa, kanashii desu", "Oh, I'm sad."), say("ええ、だいどころです。", "ee, daidokoro desu", "Yes, it's the kitchen.")),
    ],
    casual: [
      ex(say("おねがいごとは なんですか。", "onegaigoto wa nan desu ka", "What is your wish?"), say("にほんごが じょうずに なりたいです。", "nihongo ga jouzu ni naritai desu", "I want to get good at Japanese."), say("にほんごが さかなに なりたいです。", "nihongo ga sakana ni naritai desu", "Japanese wants to become a fish."), say("にほんごは とおいです。", "nihongo wa tooi desu", "Japanese is far away.")),
      ex(say("にど てを たたいてくださいね。", "nido te o tataite kudasai ne", "Please clap your hands twice."), say("はい、にどですね。", "hai, nido desu ne", "Yes, twice."), say("はい、にわですね。", "hai, niwa desu ne", "Yes, a garden."), say("はい、にもつですね。", "hai, nimotsu desu ne", "Yes, luggage.")),
      ex(say("おまつりは らいしゅうですよ。", "omatsuri wa raishuu desu yo", "The festival is next week."), say("たのしみです！", "tanoshimi desu!", "I'm looking forward to it!"), say("たのしかったです！", "tanoshikatta desu!", "It was fun!"), afterEating),
    ],
  },
  okami: {
    name: "the landlady of the hot spring",
    formal: true,
    polite: [
      ex(say("くつは ここで ぬいでください。", "kutsu wa koko de nuide kudasai", "Please take off your shoes here."), say("はい、わかりました。", "hai, wakarimashita", "Yes, I understand."), say("はい、くつを たべます。", "hai, kutsu o tabemasu", "Yes, I'll eat my shoes."), say("はい、くつを かいます。", "hai, kutsu o kaimasu", "Yes, I'll buy shoes.")),
      ex(say("さきに あらってくださいね。", "saki ni aratte kudasai ne", "Please wash first."), say("はい、あらいます。", "hai, araimasu", "Yes, I'll wash."), say("はい、うたいます。", "hai, utaimasu", "Yes, I'll sing."), say("はい、ねています。", "hai, nete imasu", "Yes, I'm asleep.")),
      ex(say("おゆは いかがでしたか。", "oyu wa ikaga deshita ka", "How was the water?"), say("とても きもちよかったです。", "totemo kimochiyokatta desu", "It felt very good."), say("とても むずかしかったです。", "totemo muzukashikatta desu", "It was very difficult."), say("とても からかったです。", "totemo karakatta desu", "It was very spicy.")),
    ],
    casual: [
      ex(say("ゆうがたは うみが きれいですよ。", "yuugata wa umi ga kirei desu yo", "The sea is lovely in the evening."), say("じゃあ、ゆうがたに はいります。", "jaa, yuugata ni hairimasu", "Then I'll bathe in the evening."), say("じゃあ、ゆうびんに はいります。", "jaa, yuubin ni hairimasu", "Then I'll get into the post."), say("じゃあ、うみを かいます。", "jaa, umi o kaimasu", "Then I'll buy the sea.")),
      ex(say("おふろの あとは ぎゅうにゅうですね。", "ofuro no ato wa gyuunyuu desu ne", "After the bath it has to be milk."), say("つめたくて おいしいです。", "tsumetakute oishii desu", "It's cold and tasty."), say("あつくて くろいです。", "atsukute kuroi desu", "It's hot and black."), say("ぎゅうにゅうに のります。", "gyuunyuu ni norimasu", "I ride on milk.")),
      ex(say("また いらしてくださいね。", "mata irashite kudasai ne", "Please come again."), say("はい、また きます。", "hai, mata kimasu", "Yes, I'll come again."), say("はい、また きのう きます。", "hai, mata kinou kimasu", "Yes, I'll come again yesterday."), say("はい、もう きません。", "hai, mou kimasen", "Yes, I'll never come again.")),
    ],
  },
  fisher: {
    name: "Genzou, an old fisherman",
    polite: [
      ex(say("おはよう。はやいね。", "ohayou. hayai ne", "Morning. You're early."), goodMorning, goodNight, say("こんばんは。", "konbanwa", "Good evening.")),
      ex(say("さかなは すきかい？", "sakana wa suki kai?", "Do you like fish?"), say("はい、だいすきです！", "hai, daisuki desu!", "Yes, I love it!"), say("はい、だいどころです！", "hai, daidokoro desu!", "Yes, it's the kitchen!"), say("はい、だいがくです！", "hai, daigaku desu!", "Yes, it's a university!")),
      ex(say("これは けさ つったんだ。", "kore wa kesa tsutta n da", "I caught this one this morning."), say("すごいですね！おおきいです！", "sugoi desu ne! ookii desu!", "Amazing! It's big!"), say("すごいですね！やさしいです！", "sugoi desu ne! yasashii desu!", "Amazing! It's kind!"), say("すごいですね！とおいです！", "sugoi desu ne! tooi desu!", "Amazing! It's far!")),
    ],
    casual: [
      ex(say("きょうは なみが たかいぞ。", "kyou wa nami ga takai zo", "The waves are high today."), say("じゃ、きを つけるね。", "ja, ki o tsukeru ne", "Then I'll be careful."), say("じゃ、やすく してね。", "ja, yasuku shite ne", "Then make it cheaper."), say("じゃ、なみを たべるね。", "ja, nami o taberu ne", "Then I'll eat the waves.")),
      ex(say("ふねに のって みるか？", "fune ni notte miru ka?", "Want to try a ride on the boat?"), say("うん、のりたい！", "un, noritai!", "Yes, I want to!"), say("うん、のみたい！", "un, nomitai!", "Yes, I want to drink it!"), say("うん、ぬりたい！", "un, nuritai!", "Yes, I want to paint it!")),
      ex(say("ほら、いっぴき やるよ。", "hora, ippiki yaru yo", "Here, I'll give you one."), say("いいの？ありがとう！", "ii no? arigatou!", "Really? Thank you!"), say("いいの？おやすみ！", "ii no? oyasumi!", "Really? Good night!"), say("いいの？いってらっしゃい！", "ii no? itterasshai!", "Really? See you, take care!")),
    ],
  },
  ryou: {
    name: "Ryou, a surfer",
    polite: [
      ex(say("こんにちは！サーフィン しますか。", "konnichiwa! saafin shimasu ka", "Hi! Do you surf?"), say("いいえ、したことが ありません。", "iie, shita koto ga arimasen", "No, I've never done it."), say("いいえ、サーフィンは いません。", "iie, saafin wa imasen", "No, Surfing isn't here."), say("いいえ、したが いたいです。", "iie, shita ga itai desu", "No, my tongue hurts.")),
      ex(say("いっしょに やってみませんか。", "issho ni yatte mimasen ka", "Won't you try it with me?"), say("はい、やってみたいです！", "hai, yatte mitai desu!", "Yes, I'd like to try!"), say("はい、やすんで いました！", "hai, yasunde imashita!", "Yes, I was resting!"), say("はい、やさいです！", "hai, yasai desu!", "Yes, it's vegetables!")),
      ex(say("およげますか。", "oyogemasu ka", "Can you swim?"), say("はい、すこし およげます。", "hai, sukoshi oyogemasu", "Yes, I can swim a little."), say("はい、すこし よめます。", "hai, sukoshi yomemasu", "Yes, I can read a little."), say("はい、およいで たべます。", "hai, oyoide tabemasu", "Yes, I swim and eat.")),
    ],
    casual: [
      ex(say("たま、いい なみ きてるよ！", "tama, ii nami kiteru yo!", "Tama, good waves are coming in!"), say("よし、いこう！", "yoshi, ikou!", "All right, let's go!"), say("よし、ねよう！", "yoshi, neyou!", "All right, let's sleep!"), nightNight),
      ex(say("さっき、なんかい おちた？", "sakki, nankai ochita?", "How many times did you fall just now?"), say("ごかい！でも たのしい！", "gokai! demo tanoshii!", "Five times! But it's fun!"), say("ごさい！でも たのしい！", "gosai! demo tanoshii!", "Five years old! But it's fun!"), say("ごえん！でも たのしい！", "goen! demo tanoshii!", "Five yen! But it's fun!")),
      ex(say("はらへった。なんか くう？", "hara hetta. nanka kuu?", "I'm starving. Want to eat something?"), say("うん、やきそば たべよう！", "un, yakisoba tabeyou!", "Yes, let's eat fried noodles!"), say("うん、すな たべよう！", "un, suna tabeyou!", "Yes, let's eat sand!"), say("うん、もう ねてる！", "un, mou neteru!", "Yes, I'm already asleep!")),
    ],
  },
  linh: {
    name: "Linh, a student from Vietnam",
    polite: [
      ex(say("わたしは ベトナムから きました。", "watashi wa betonamu kara kimashita", "I come from Vietnam."), say("そうですか。にほんは ながいですか。", "sou desu ka. nihon wa nagai desu ka", "I see. Have you been in Japan long?"), say("そうですか。ベトナムは みぎですか。", "sou desu ka. betonamu wa migi desu ka", "I see. Is Vietnam on the right?"), say("いただきます。ベトナムを ください。", "itadakimasu. betonamu o kudasai", "Let me eat. Vietnam, please.")),
      ex(say("やすみの ひは なにを しますか。", "yasumi no hi wa nani o shimasu ka", "What do you do on your days off?"), say("うみで しゃしんを とります。", "umi de shashin o torimasu", "I take photos by the sea."), say("うみで しゃしんを のみます。", "umi de shashin o nomimasu", "I drink photos by the sea."), say("やすみは さんにんです。", "yasumi wa sannin desu", "My day off is three people.")),
      ex(say("いっしょに しゃしんを とりませんか。", "issho ni shashin o torimasen ka", "Shall we take a photo together?"), say("いいですね。とりましょう！", "ii desu ne. torimashou!", "Good idea. Let's!"), say("いいですね。ねましょう！", "ii desu ne. nemashou!", "Good idea. Let's sleep!"), say("いいですね。とりを たべましょう！", "ii desu ne. tori o tabemashou!", "Good idea. Let's eat a bird!")),
    ],
    casual: [
      ex(say("たま！バイト、おわったよ！", "tama! baito, owatta yo!", "Tama! I've finished my shift!"), say("おつかれさま！", "otsukaresama!", "You've worked hard!"), say("はじめまして！", "hajimemashite!", "Nice to meet you!"), say("いらっしゃいませ！", "irasshaimase!", "Welcome to our shop!")),
      ex(say("けいご、むずかしいよね。", "keigo, muzukashii yo ne", "Polite Japanese is hard, isn't it?"), say("うん、いつも まちがえる。", "un, itsumo machigaeru", "Yes, I always get it wrong."), say("うん、いつも まぶしい。", "un, itsumo mabushii", "Yes, it's always too bright."), say("うん、けいごは まるい。", "un, keigo wa marui", "Yes, polite Japanese is round.")),
      ex(say("こんど、フォー つくるね。", "kondo, foo tsukuru ne", "I'll make pho next time."), say("ほんと？たのしみ！", "honto? tanoshimi!", "Really? I can't wait!"), say("ほんと？いたい！", "honto? itai!", "Really? Ouch!"), say("ほんと？たのしかった！", "honto? tanoshikatta!", "Really? That was fun!")),
    ],
  },
};

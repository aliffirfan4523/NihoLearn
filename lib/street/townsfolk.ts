import type { Exchange, Said } from "@/lib/street/neighbours";
import { NEWCOMERS, type NewcomerId } from "@/lib/street/newcomers";
import type { Level } from "@/lib/street/save";

/**
 * The people of the town at the other end of the train line, and the boss. With a stranger they are polite;
 * friends drop the polite forms, as people do in Japan. Written by Claude, so the Japanese needs a fluent speaker's check.
 */

export type TownspersonId = "stationWorker" | "tanaka" | "yui" | "ken" | "sam" | "teacher" | "satou" | "suzuki" | "mori" | "cook" | "officer" | "tetsu" | "kuroda" | NewcomerId;

export interface Townsperson {
  /** As in "says Tanaka, an office worker". */
  name: string;
  /** How strangers and how friends are spoken to. */
  polite: Exchange[];
  casual: Exchange[];
  /** Says hello like a gangster. */
  rough?: boolean;
  /** Stays polite, even with a good friend. */
  formal?: boolean;
  /** Never bothers with polite forms. */
  child?: boolean;
}

const say = (japanese: string, romaji: string, english: string): Said => ({ japanese, romaji, english });
const ex = (text: Said, right: Said, ...wrong: [Said, Said]): Exchange => ({ text, right, wrong });

const thankYou = say("ありがとう ございます。", "arigatou gozaimasu", "Thank you very much.");
const goodMorning = say("おはよう ございます。", "ohayou gozaimasu", "Good morning.");
const goodNight = say("おやすみなさい。", "oyasuminasai", "Good night.");
const beforeEating = say("いただきます。", "itadakimasu", "Said before eating.");
const afterEating = say("ごちそうさまでした。", "gochisousama deshita", "Said after eating.");
const imHome = say("ただいま。", "tadaima", "I'm home.");
const welcomeBack = say("おかえり！", "okaeri!", "Welcome back!");
const congratulations = say("おめでとう！", "omedetou!", "Congratulations!");
const wellDone = say("おつかれさま！", "otsukaresama!", "You've worked hard!");
const getWell = say("おだいじに。", "odaiji ni", "Get well soon.");
const offIGo = say("いってきます！", "ittekimasu!", "I'm off!");
const niceToMeet = say("よろしく おねがいします。", "yoroshiku onegai shimasu", "Pleased to meet you.");
const yesPlease = say("はい、おねがいします。", "hai, onegai shimasu", "Yes, please.");

/** Where the learner is from: a newcomer in Japan is asked this first of all. */
export const COUNTRIES: { id: string; kana: string; romaji: string; english: string }[] = [
  { id: "malaysia", kana: "マレーシア", romaji: "mareeshia", english: "Malaysia" },
  { id: "indonesia", kana: "インドネシア", romaji: "indoneshia", english: "Indonesia" },
  { id: "philippines", kana: "フィリピン", romaji: "firipin", english: "the Philippines" },
  { id: "india", kana: "インド", romaji: "indo", english: "India" },
  { id: "america", kana: "アメリカ", romaji: "amerika", english: "the USA" },
  { id: "britain", kana: "イギリス", romaji: "igirisu", english: "Britain" },
  { id: "elsewhere", kana: "とおい くに", romaji: "tooi kuni", english: "a faraway country" },
];
export const WHERE_FROM = say("どこから きましたか。", "doko kara kimashita ka", "Where do you come from?");
export const cameFrom = ({ kana, romaji, english }: (typeof COUNTRIES)[number]): Said => say(`${kana}から きました。`, `${romaji} kara kimashita`, `I come from ${english}.`);

export const TOWNSFOLK: Record<TownspersonId, Townsperson> = {
  stationWorker: {
    name: "the station worker",
    polite: [
      ex(say("にほんは はじめてですか。", "nihon wa hajimete desu ka", "Is this your first time in Japan?"), say("はい、はじめてです。", "hai, hajimete desu", "Yes, it's my first time."), say("はい、はちじです。", "hai, hachiji desu", "Yes, it's eight o'clock."), say("はい、さかなです。", "hai, sakana desu", "Yes, it's a fish.")),
      ex(say("にほんへ ようこそ！", "nihon e youkoso!", "Welcome to Japan!"), thankYou, beforeEating, goodNight),
      ex(say("おきを つけて。", "oki o tsukete", "Take care."), say("はい、いってきます。", "hai, ittekimasu", "Yes, I'm off."), imHome, afterEating),
    ],
    casual: [
      ex(say("おっ、たま！どこ いくの？", "o, tama! doko iku no?", "Oh, Tama! Where are you going?"), say("がっこうに いくよ。", "gakkou ni iku yo", "I'm going to school."), say("がっこうを たべるよ。", "gakkou o taberu yo", "I'm eating the school."), say("くじだよ。", "kuji da yo", "It's nine o'clock.")),
      ex(say("でんしゃ、もうすぐ くるよ。", "densha, mou sugu kuru yo", "The train is coming soon."), say("わかった、ありがとう！", "wakatta, arigatou!", "Got it, thanks!"), congratulations, say("おやすみ！", "oyasumi!", "Good night!")),
      ex(say("いってらっしゃい！", "itterasshai!", "See you, take care!"), offIGo, say("ただいま！", "tadaima!", "I'm home!"), welcomeBack),
    ],
  },
  tanaka: {
    name: "Tanaka, an office worker",
    polite: [
      ex(say("はじめまして。たなかです。", "hajimemashite. tanaka desu", "Nice to meet you. I'm Tanaka."), say("はじめまして。たまです。", "hajimemashite. tama desu", "Nice to meet you. I'm Tama."), goodNight, afterEating),
      ex(say("おしごとは なんですか。", "oshigoto wa nan desu ka", "What is your job?"), say("がくせいです。", "gakusei desu", "I'm a student."), say("さんじです。", "sanji desu", "It's three o'clock."), say("あちらです。", "achira desu", "It's over there.")),
      ex(niceToMeet, say("こちらこそ、よろしく おねがいします。", "kochira koso, yoroshiku onegai shimasu", "Pleased to meet you too."), imHome, beforeEating),
    ],
    casual: [
      ex(say("はあ、つかれた…", "haa, tsukareta...", "Phew, I'm tired..."), wellDone, congratulations, say("いただきます！", "itadakimasu!", "Said before eating.")),
      ex(say("こんばん、ラーメン どう？", "konban, raamen dou?", "How about ramen tonight?"), say("いいね、いこう！", "ii ne, ikou!", "Sounds good, let's go!"), say("うん、きのう いこう！", "un, kinou ikou!", "Yes, let's go yesterday!"), say("うん、あおい！", "un, aoi!", "Yes, it's blue!")),
      ex(say("あしたも しごとだよ…", "ashita mo shigoto da yo...", "I have work tomorrow too..."), say("たいへんだね。", "taihen da ne", "That's tough."), say("おいしいね。", "oishii ne", "It's tasty."), welcomeBack),
    ],
  },
  yui: {
    name: "Yui, a high school student",
    polite: [
      ex(say("りゅうがくせいですか。", "ryuugakusei desu ka", "Are you an exchange student?"), say("はい、にほんごを べんきょうしています。", "hai, nihongo o benkyou shite imasu", "Yes, I'm studying Japanese."), say("はい、にほんごを たべています。", "hai, nihongo o tabete imasu", "Yes, I'm eating Japanese."), say("はい、ひゃくえんです。", "hai, hyakuen desu", "Yes, it's 100 yen.")),
      ex(say("にほんごは むずかしいですか。", "nihongo wa muzukashii desu ka", "Is Japanese difficult?"), say("すこし むずかしいです。", "sukoshi muzukashii desu", "It's a little difficult."), say("すこし やすいです。", "sukoshi yasui desu", "It's a little cheap."), say("すこし まってください。", "sukoshi matte kudasai", "Please wait a little.")),
      ex(say("なにが すきですか。", "nani ga suki desu ka", "What do you like?"), say("ねこが すきです。", "neko ga suki desu", "I like cats."), say("ねこに いきます。", "neko ni ikimasu", "I'm going to the cat."), say("ここは ねこです。", "koko wa neko desu", "This place is a cat.")),
    ],
    casual: [
      ex(say("やばい、きょう テストだ！", "yabai, kyou tesuto da!", "Oh no, there's a test today!"), say("がんばって！", "ganbatte!", "Good luck!"), say("ごちそうさま！", "gochisousama!", "Said after eating."), say("いらっしゃい！", "irasshai!", "Welcome to our shop!")),
      ex(say("ほうかご、ひま？", "houkago, hima?", "Are you free after school?"), say("うん、ひまだよ。", "un, hima da yo", "Yes, I'm free."), say("うん、ひだりだよ。", "un, hidari da yo", "Yes, it's on the left."), say("うん、ひつじだよ。", "un, hitsuji da yo", "Yes, it's a sheep.")),
      ex(say("じゃ、また あした！", "ja, mata ashita!", "See you tomorrow, then!"), say("うん、また あした！", "un, mata ashita!", "Yes, see you tomorrow!"), say("うん、また きのう！", "un, mata kinou!", "Yes, see you yesterday!"), say("いただきます！", "itadakimasu!", "Said before eating.")),
    ],
  },
  ken: {
    name: "Ken, a schoolchild",
    child: true,
    // Children do not bother with polite forms.
    polite: [
      ex(say("わあ、ねこだ！なまえは？", "waa, neko da! namae wa?", "Wow, a cat! What's your name?"), say("たまだよ。", "tama da yo", "I'm Tama."), say("みっつだよ。", "mittsu da yo", "It's three."), say("ここだよ。", "koko da yo", "It's here.")),
      ex(say("なんさい？", "nansai?", "How old are you?"), say("ごさいだよ。", "gosai da yo", "I'm five years old."), say("ごじだよ。", "goji da yo", "It's five o'clock."), say("ごえんだよ。", "goen da yo", "It's five yen.")),
      ex(say("いっしょに あそぼう！", "issho ni asobou!", "Let's play together!"), say("うん、あそぼう！", "un, asobou!", "Yes, let's play!"), say("うん、さようなら！", "un, sayounara!", "Yes, goodbye!"), say("うん、いただきます！", "un, itadakimasu!", "Yes, let me eat!")),
    ],
    casual: [
      ex(say("たま、みて！むし！", "tama, mite! mushi!", "Tama, look! A bug!"), say("わあ、おおきい！", "waa, ookii!", "Wow, it's big!"), say("わあ、おやすみ！", "waa, oyasumi!", "Wow, good night!"), say("わあ、ただいま！", "waa, tadaima!", "Wow, I'm home!")),
      ex(say("かくれんぼ しよう！", "kakurenbo shiyou!", "Let's play hide and seek!"), say("いいよ、しよう！", "ii yo, shiyou!", "OK, let's!"), say("うん、にくだよ！", "un, niku da yo!", "Yes, it's meat!"), say("うん、たかいね！", "un, takai ne!", "Yes, it's expensive!")),
      ex(say("もう いいかい？", "mou ii kai?", "Can I come and find you yet?"), say("まあだだよ！", "maada da yo!", "Not yet!"), say("どういたしまして！", "dou itashimashite!", "You're welcome!"), offIGo),
    ],
  },
  sam: {
    name: "Sam, a visitor from Canada",
    polite: [
      ex(say("わたしも がいこくじんです。", "watashi mo gaikokujin desu", "I'm a foreigner too."), say("そうですか！よろしく おねがいします。", "sou desu ka! yoroshiku onegai shimasu", "Really! Pleased to meet you."), say("いいえ、げつようびです。", "iie, getsuyoubi desu", "No, it's Monday."), say("はい、ひとつ ください。", "hai, hitotsu kudasai", "Yes, one please.")),
      ex(say("カナダから きました。", "kanada kara kimashita", "I come from Canada."), say("カナダですか。いいですね。", "kanada desu ka. ii desu ne", "Canada? How nice."), say("カナダを ください。", "kanada o kudasai", "Canada, please."), say("カナダは おいしいです。", "kanada wa oishii desu", "Canada tastes good.")),
      ex(say("かんじは むずかしいですね。", "kanji wa muzukashii desu ne", "Kanji are difficult, aren't they?"), say("はい、むずかしいですね。", "hai, muzukashii desu ne", "Yes, they are difficult."), say("はい、さむいですね。", "hai, samui desu ne", "Yes, it's cold."), say("はい、しずかに。", "hai, shizuka ni", "Yes, be quiet.")),
    ],
    casual: [
      ex(say("たま！ひさしぶり！", "tama! hisashiburi!", "Tama! Long time no see!"), say("ひさしぶり！げんき？", "hisashiburi! genki?", "Long time no see! How are you?"), say("はじめまして！", "hajimemashite!", "Nice to meet you!"), say("おやすみ！", "oyasumi!", "Good night!")),
      ex(say("なっとう、たべた？", "nattou, tabeta?", "Did you try the natto?"), say("うん、たべたよ。", "un, tabeta yo", "Yes, I ate it."), say("うん、あした たべた。", "un, ashita tabeta", "Yes, I ate it tomorrow."), say("うん、およいだよ。", "un, oyoida yo", "Yes, I swam.")),
      ex(say("にほんは たのしいね。", "nihon wa tanoshii ne", "Japan is fun, isn't it?"), say("うん、たのしいね！", "un, tanoshii ne!", "Yes, it's fun!"), say("うん、いたいね！", "un, itai ne!", "Yes, it hurts!"), say("うん、からいね！", "un, karai ne!", "Yes, it's spicy!")),
    ],
  },
  teacher: {
    name: "Yamada, the teacher",
    formal: true,
    polite: [
      ex(goodMorning, say("せんせい、おはよう ございます。", "sensei, ohayou gozaimasu", "Good morning, teacher."), goodNight, beforeEating),
      ex(say("きょうかしょは ありますか。", "kyoukasho wa arimasu ka", "Do you have your textbook?"), say("はい、あります。", "hai, arimasu", "Yes, I have it."), say("はい、いきます。", "hai, ikimasu", "Yes, I'm going."), say("はい、あいます。", "hai, aimasu", "Yes, I'm meeting someone.")),
      ex(say("わかりましたか。", "wakarimashita ka", "Did you understand?"), say("はい、わかりました。", "hai, wakarimashita", "Yes, I understood."), say("はい、かいました。", "hai, kaimashita", "Yes, I bought it."), say("はい、わすれました。", "hai, wasuremashita", "Yes, I forgot.")),
    ],
    // A teacher stays polite, but has something nicer to say.
    casual: [
      ex(say("にほんごが じょうずに なりましたね。", "nihongo ga jouzu ni narimashita ne", "Your Japanese has become good."), say("いいえ、まだまだです。", "iie, madamada desu", "No, I still have a lot to learn."), say("いいえ、けっこうです。", "iie, kekkou desu", "No, thank you."), say("いいえ、ちがう ひとです。", "iie, chigau hito desu", "No, that's a different person.")),
      ex(say("しゅくだいは しましたか。", "shukudai wa shimashita ka", "Have you done your homework?"), say("はい、しました。", "hai, shimashita", "Yes, I've done it."), say("はい、しずかです。", "hai, shizuka desu", "Yes, it's quiet."), say("はい、しろいです。", "hai, shiroi desu", "Yes, it's white.")),
      ex(say("では、また あした。", "dewa, mata ashita", "Well then, see you tomorrow."), say("せんせい、さようなら。", "sensei, sayounara", "Goodbye, teacher."), say("せんせい、おかえりなさい。", "sensei, okaerinasai", "Welcome home, teacher."), beforeEating),
    ],
  },
  satou: {
    name: "Satou, the shop assistant",
    polite: [
      ex(say("おべんとう、あたためますか。", "obentou, atatamemasu ka", "Shall I warm up your lunch?"), yesPlease, say("はい、さむいです。", "hai, samui desu", "Yes, I'm cold."), say("はい、にちようびです。", "hai, nichiyoubi desu", "Yes, it's Sunday.")),
      ex(say("ふくろは いりますか。", "fukuro wa irimasu ka", "Do you need a bag?"), say("いいえ、だいじょうぶです。", "iie, daijoubu desu", "No, I'm fine."), say("いいえ、ふくろうです。", "iie, fukurou desu", "No, it's an owl."), say("いいえ、たまごです。", "iie, tamago desu", "No, it's an egg.")),
      ex(say("おはしは いりますか。", "ohashi wa irimasu ka", "Do you need chopsticks?"), yesPlease, say("はい、はしります。", "hai, hashirimasu", "Yes, I'll run."), say("はい、はれです。", "hai, hare desu", "Yes, it's sunny.")),
    ],
    casual: [
      ex(say("たま！きょうは なに かうの？", "tama! kyou wa nani kau no?", "Tama! What are you buying today?"), say("おにぎり！", "onigiri!", "A rice ball!"), say("にちようび！", "nichiyoubi!", "Sunday!"), say("ごじはん！", "goji han!", "Half past five!")),
      ex(say("よるは ねむいんだ…", "yoru wa nemui n da...", "I get sleepy at night..."), say("コーヒー、のむ？", "koohii, nomu?", "Want some coffee?"), say("くつ、のむ？", "kutsu, nomu?", "Want to drink some shoes?"), say("つくえ、のむ？", "tsukue, nomu?", "Want to drink a desk?")),
      ex(say("もうすぐ やすみだよ。", "mou sugu yasumi da yo", "I have a day off soon."), say("よかったね！", "yokatta ne!", "Good for you!"), welcomeBack, say("ごめんね！", "gomen ne!", "Sorry!")),
    ],
  },
  suzuki: {
    name: "Suzuki, the cashier",
    polite: [
      ex(say("ポイントカードは ありますか。", "pointo kaado wa arimasu ka", "Do you have a points card?"), say("いいえ、ありません。", "iie, arimasen", "No, I don't have one."), say("いいえ、のみません。", "iie, nomimasen", "No, I don't drink."), say("いいえ、とびません。", "iie, tobimasen", "No, I don't fly.")),
      ex(say("りんごは いくつですか。", "ringo wa ikutsu desu ka", "How many apples?"), say("みっつ ください。", "mittsu kudasai", "Three, please."), say("さんにん ください。", "sannin kudasai", "Three people, please."), say("さんじに ください。", "sanji ni kudasai", "At three o'clock, please.")),
      ex(say("ありがとう ございました。", "arigatou gozaimashita", "Thank you very much."), say("どうも。", "doumo", "Thanks."), say("どうして？", "doushite?", "Why?"), say("どこ？", "doko?", "Where?")),
    ],
    casual: [
      ex(say("きょうは さかなが やすいよ！", "kyou wa sakana ga yasui yo!", "Fish is cheap today!"), say("ほんと？かうよ！", "honto? kau yo!", "Really? I'll buy some!"), say("ほんと？うるよ！", "honto? uru yo!", "Really? I'll sell some!"), say("ほん？よむよ！", "hon? yomu yo!", "A book? I'll read it!")),
      ex(say("あめが ふってきたね。", "ame ga futte kita ne", "It has started to rain."), say("かさ、ある？", "kasa, aru?", "Do you have an umbrella?"), say("かお、ある？", "kao, aru?", "Do you have a face?"), say("いえ、ある？", "ie, aru?", "Do you have a house?")),
      ex(say("きを つけて かえってね。", "ki o tsukete kaette ne", "Get home safely."), say("うん、またね！", "un, mata ne!", "Yes, see you!"), say("うん、ただいま！", "un, tadaima!", "Yes, I'm home!"), say("うん、いらっしゃい！", "un, irasshai!", "Yes, welcome to our shop!")),
    ],
  },
  mori: {
    name: "Mori, who sells clothes",
    polite: [
      ex(say("なにか おさがしですか。", "nanika osagashi desu ka", "Are you looking for something?"), say("ぼうしを さがしています。", "boushi o sagashite imasu", "I'm looking for a hat."), say("ぼうしを たべています。", "boushi o tabete imasu", "I'm eating a hat."), say("ぼうしに のります。", "boushi ni norimasu", "I'm riding a hat.")),
      ex(say("サイズは いかがですか。", "saizu wa ikaga desu ka", "How is the size?"), say("ちょっと ちいさいです。", "chotto chiisai desu", "It's a little small."), say("ちょっと からいです。", "chotto karai desu", "It's a little spicy."), say("ちょっと とおいです。", "chotto tooi desu", "It's a little far.")),
      ex(say("よく おにあいですね！", "yoku oniai desu ne!", "It looks good on you!"), thankYou, getWell, say("いってきます。", "ittekimasu", "I'm off.")),
    ],
    casual: [
      ex(say("あたらしい ふく、みた？", "atarashii fuku, mita?", "Have you seen the new clothes?"), say("まだ！みせて！", "mada! misete!", "Not yet! Show me!"), say("まだ！にげて！", "mada! nigete!", "Not yet! Run away!"), say("まだ！おきて！", "mada! okite!", "Not yet! Wake up!")),
      ex(say("あかと あお、どっちが いい？", "aka to ao, docchi ga ii?", "Red or blue, which is better?"), say("あかが いい！", "aka ga ii!", "Red is better!"), say("あさが いい！", "asa ga ii!", "Morning is better!"), say("あしが いい！", "ashi ga ii!", "The foot is better!")),
      ex(say("それ、かわいい！", "sore, kawaii!", "That's cute!"), say("でしょ？", "desho?", "Isn't it?"), say("だれ？", "dare?", "Who?"), say("いつ？", "itsu?", "When?")),
    ],
  },
  cook: {
    name: "the ramen cook",
    polite: [
      ex(say("いらっしゃい！なんめいさまですか。", "irasshai! nanmei-sama desu ka", "Welcome! How many people?"), say("ひとりです。", "hitori desu", "Just one person."), say("ひとつです。", "hitotsu desu", "One thing."), say("いちじです。", "ichiji desu", "It's one o'clock.")),
      ex(say("ごちゅうもんは？", "gochuumon wa?", "What would you like?"), say("ラーメンを ひとつ おねがいします。", "raamen o hitotsu onegai shimasu", "One ramen, please."), say("でんしゃを ひとつ おねがいします。", "densha o hitotsu onegai shimasu", "One train, please."), say("ラーメンは げんきです。", "raamen wa genki desu", "The ramen is well.")),
      ex(say("おまたせしました！", "omatase shimashita!", "Sorry to keep you waiting!"), beforeEating, imHome, goodNight),
    ],
    casual: [
      ex(say("おう、たま！いつものか？", "ou, tama! itsumo no ka?", "Hey, Tama! The usual?"), say("うん、いつもの！", "un, itsumo no!", "Yes, the usual!"), say("うん、いつか！", "un, itsuka!", "Yes, someday!"), say("うん、いとこ！", "un, itoko!", "Yes, a cousin!")),
      ex(say("うまいか？", "umai ka?", "Is it good?"), say("うまい！さいこう！", "umai! saikou!", "Delicious! The best!"), say("うしろ！", "ushiro!", "Behind you!"), say("うみ！", "umi!", "The sea!")),
      ex(say("また こいよ！", "mata koi yo!", "Come again!"), say("うん、また くるね！", "un, mata kuru ne!", "Yes, I'll come again!"), say("うん、はじめまして！", "un, hajimemashite!", "Yes, nice to meet you!"), say("うん、いただきます！", "un, itadakimasu!", "Yes, let me eat!")),
    ],
  },
  officer: {
    name: "the police officer",
    polite: [
      ex(say("どうしましたか。", "dou shimashita ka", "What's the matter?"), say("みちに まよいました。", "michi ni mayoimashita", "I'm lost."), say("みちを たべました。", "michi o tabemashita", "I ate the road."), say("みちは あまいです。", "michi wa amai desu", "The road is sweet.")),
      ex(say("どこに いきたいですか。", "doko ni ikitai desu ka", "Where do you want to go?"), say("えきに いきたいです。", "eki ni ikitai desu", "I want to go to the station."), say("えきが いたいです。", "eki ga itai desu", "My station hurts."), say("えきを のみたいです。", "eki o nomitai desu", "I want to drink the station.")),
      ex(say("まっすぐ いって、みぎです。", "massugu itte, migi desu", "Go straight, then it's on the right."), say("わかりました。ありがとう ございます。", "wakarimashita. arigatou gozaimasu", "I see. Thank you very much."), say("おいしかったです。", "oishikatta desu", "It was delicious."), welcomeBack),
    ],
    casual: [
      ex(say("きょうも パトロールだよ。", "kyou mo patorooru da yo", "I'm on patrol again today."), wellDone, congratulations, say("ただいま！", "tadaima!", "I'm home!")),
      ex(say("さいふ、みなかった？", "saifu, minakatta?", "Have you seen a wallet?"), say("ううん、みてないよ。", "uun, mitenai yo", "No, I haven't seen one."), say("ううん、ねてないよ。", "uun, netenai yo", "No, I haven't slept."), say("うん、にがかったよ。", "un, nigakatta yo", "Yes, it was bitter.")),
      ex(say("くろださんには きを つけて。", "kuroda-san ni wa ki o tsukete", "Watch out for Kuroda."), say("だいじょうぶ、ともだちだよ。", "daijoubu, tomodachi da yo", "It's fine, we're friends."), say("だいじょうぶ、さかなだよ。", "daijoubu, sakana da yo", "It's fine, it's a fish."), say("だいじょうぶ、どようびだよ。", "daijoubu, doyoubi da yo", "It's fine, it's Saturday.")),
    ],
  },
  tetsu: {
    name: "Tetsu, who works for the boss",
    rough: true,
    polite: [
      ex(say("おい、なに みてんだ？", "oi, nani miten da?", "Hey, what are you looking at?"), say("すみません、なんでも ないです。", "sumimasen, nandemo nai desu", "Sorry, it's nothing."), say("すみません、みっつです。", "sumimasen, mittsu desu", "Sorry, it's three."), say("すみません、ふゆです。", "sumimasen, fuyu desu", "Sorry, it's winter.")),
      ex(say("おやぶんに ようか？", "oyabun ni you ka?", "Got business with the boss?"), say("はい、あいさつに きました。", "hai, aisatsu ni kimashita", "Yes, I came to say hello."), say("はい、あらいに きました。", "hai, arai ni kimashita", "Yes, I came to wash."), say("はい、あきに きました。", "hai, aki ni kimashita", "Yes, I came in autumn.")),
      ex(say("よし、いって いいぞ。", "yoshi, itte ii zo", "All right, you can go."), say("ありがとう ございます。しつれいします。", "arigatou gozaimasu. shitsurei shimasu", "Thank you. Excuse me."), say("ごちそうさまでした。", "gochisousama deshita", "Said after eating."), say("ただいま。おなか すきました。", "tadaima. onaka sukimashita", "I'm home. I'm hungry.")),
    ],
    casual: [
      ex(say("おやぶん、きげん いいぜ。", "oyabun, kigen ii ze", "The boss is in a good mood."), say("よかった！", "yokatta!", "I'm glad!"), say("いたかった！", "itakatta!", "That hurt!"), say("たかかった！", "takakatta!", "It was expensive!")),
      ex(say("じつは おれ、ねこが すきなんだ。", "jitsu wa ore, neko ga suki nan da", "To be honest, I like cats."), say("ほんと？うれしい！", "honto? ureshii!", "Really? I'm happy!"), say("ほんと？からい！", "honto? karai!", "Really? It's spicy!"), say("ほんと？おそい！", "honto? osoi!", "Really? You're late!")),
      ex(say("ないしょだぞ！", "naisho da zo!", "It's a secret!"), say("うん、ないしょ！", "un, naisho!", "Yes, a secret!"), say("うん、ないよ！", "un, nai yo!", "Yes, there isn't any!"), say("うん、なつ！", "un, natsu!", "Yes, summer!")),
    ],
  },
  kuroda: {
    name: "Kuroda, the boss",
    rough: true,
    // The wrong replies to the boss make sense, but they are casual or rude.
    polite: [
      ex(say("おい。みない かおだな。", "oi. minai kao da na", "Hey. I don't know your face."), say("はじめまして。たまと もうします。", "hajimemashite. tama to moushimasu", "How do you do. My name is Tama."), say("たまだよ。", "tama da yo", "I'm Tama. (Casual.)"), say("だれ？", "dare?", "Who are you? (Rude.)")),
      ex(say("ここで なにを している？", "koko de nani o shite iru?", "What are you doing here?"), say("にほんごを べんきょうしています。", "nihongo o benkyou shite imasu", "I'm studying Japanese."), say("べんきょうしてる。", "benkyou shiteru", "Studying. (Casual.)"), say("べつに。", "betsu ni", "Nothing much. (Rude.)")),
      ex(say("そうか。がんばれよ。", "sou ka. ganbare yo", "I see. Do your best."), say("ありがとう ございます。がんばります。", "arigatou gozaimasu. ganbarimasu", "Thank you. I'll do my best."), say("うん、ありがとう。", "un, arigatou", "Yeah, thanks. (Casual.)"), say("うるさい。", "urusai", "Shut up. (Rude.)")),
    ],
    casual: [
      ex(say("おう、たま！げんきか？", "ou, tama! genki ka?", "Hey, Tama! You well?"), say("はい、おかげさまで。", "hai, okagesama de", "Yes, thank you for asking."), say("うん、げんき。", "un, genki", "Yeah, I'm good. (Casual.)"), say("まあね。", "maa ne", "Sort of. (Too casual.)")),
      ex(say("めし、くったか？", "meshi, kutta ka?", "Had your grub yet?"), say("いいえ、まだです。", "iie, mada desu", "No, not yet."), say("まだ。", "mada", "Not yet. (Casual.)"), say("くってない。", "kuttenai", "Ain't had it. (Rough.)")),
      ex(say("こまったら、おれに いえ。", "komattara, ore ni ie", "If you're in trouble, tell me."), say("はい、ありがとう ございます。", "hai, arigatou gozaimasu", "Yes, thank you very much."), say("うん、わかった。", "un, wakatta", "Yeah, got it. (Casual.)"), say("いらない。", "iranai", "Don't need it. (Rude.)")),
    ],
  },
  ...NEWCOMERS,
};

/** Said to the boss after a lost argument, in place of the first line. */
export const APOLOGY: Exchange = ex(
  say("また おまえか。なんだ？", "mata omae ka. nan da?", "You again. What is it?"),
  say("さきほどは すみませんでした。", "sakihodo wa sumimasen deshita", "I'm sorry about earlier."),
  say("ごめんね。", "gomen ne", "Sorry! (Casual.)"),
  say("なんでも ない。", "nandemo nai", "It's nothing. (Rude.)"),
);

/** What the boss claims in an argument, and the one reply that answers it. */
export const ARGUMENTS: Exchange[] = [
  ex(say("ここは おれの みちだ！", "koko wa ore no michi da!", "This is my road!"), say("ちがいます！みんなの みちです！", "chigaimasu! minna no michi desu!", "No! It's everyone's road!"), say("ちがいます！わたしの くつです！", "chigaimasu! watashi no kutsu desu!", "No! It's my shoe!"), say("はい！おいしい みちです！", "hai! oishii michi desu!", "Yes! It's a tasty road!")),
  ex(say("この ラーメンは おれのだ！", "kono raamen wa ore no da!", "This ramen is mine!"), say("わたしが さきに ちゅうもんしました！", "watashi ga saki ni chuumon shimashita!", "I ordered first!"), say("わたしが さきに ねました！", "watashi ga saki ni nemashita!", "I fell asleep first!"), say("わたしは ラーメンです！", "watashi wa raamen desu!", "I am ramen!")),
  ex(say("おまえ、あしを ふんだな！", "omae, ashi o funda na!", "You stepped on my foot!"), say("ふんでいません！", "funde imasen!", "I did not step on it!"), say("ふねに のりません！", "fune ni norimasen!", "I won't get on the ship!"), say("ふゆでは ありません！", "fuyu dewa arimasen!", "It isn't winter!")),
  ex(say("こえが でかいぞ！", "koe ga dekai zo!", "Your voice is too loud!"), say("くろださんの ほうが おおきいです！", "kuroda-san no hou ga ookii desu!", "Yours is louder!"), say("くろださんの ほうが やすいです！", "kuroda-san no hou ga yasui desu!", "You are cheaper!"), say("くろださんの ほうが あおいです！", "kuroda-san no hou ga aoi desu!", "You are bluer!")),
  ex(say("はやく あやまれ！", "hayaku ayamare!", "Say sorry, now!"), say("わるい ことは していません！", "warui koto wa shite imasen!", "I've done nothing wrong!"), say("わるい さかなは かいません！", "warui sakana wa kaimasen!", "I won't buy bad fish!"), say("はやく あらいません！", "hayaku araimasen!", "I won't wash quickly!")),
  ex(say("ねこに なにが できる！", "neko ni nani ga dekiru!", "What can a cat do!"), say("にほんごが はなせます！", "nihongo ga hanasemasu!", "I can speak Japanese!"), say("にほんごが のめます！", "nihongo ga nomemasu!", "I can drink Japanese!"), say("にほんごが とべます！", "nihongo ga tobemasu!", "Japanese can fly!")),
];
/** Points of nerve each side has in an argument. */
export const NERVE = 3;
export const BOSS_BEATEN = say("はっはっは！きに いった！", "hahhahha! ki ni itta!", "Ha ha ha! I like you!");
export const BOSS_WINS = say("ふん、でなおして こい。", "fun, denaoshite koi", "Hmph. Come back when you're ready.");

/** Asked before Tama picks something to talk about. */
export function askTopic(friend: boolean, { rough = false, formal = false } = {}): Said {
  if (rough) return say("なんの はなしだ？", "nan no hanashi da?", "What is it about?");
  return friend && !formal ? say("なに はなす？", "nani hanasu?", "What shall we talk about?") : say("なにを はなしましょうか。", "nani o hanashimashou ka", "What shall we talk about?");
}

/** How someone says hello, from a stranger to a good friend. */
const HELLOS: [Said, Said, Said, Said] = [
  say("こんにちは。", "konnichiwa", "Hello."),
  say("たまさん、こんにちは。", "tama-san, konnichiwa", "Hello, Tama."),
  say("あ、たま！", "a, tama!", "Oh, Tama!"),
  say("たま、まってたよ！", "tama, matteta yo!", "Tama, I was waiting for you!"),
];
const FORMAL_HELLOS: [Said, Said, Said, Said] = [
  HELLOS[0],
  HELLOS[1],
  say("たまさん、おげんきですか。", "tama-san, ogenki desu ka", "How are you, Tama?"),
  say("たまさん、まっていましたよ。", "tama-san, matte imashita yo", "I was waiting for you, Tama."),
];
const ROUGH_HELLOS: [Said, Said, Said, Said] = [
  say("おい。", "oi", "Hey."),
  say("ああ、おまえか。", "aa, omae ka", "Oh, it's you."),
  say("おう、たま！", "ou, tama!", "Hey there, Tama!"),
  say("たま、まってたぞ！", "tama, matteta zo!", "Tama, I was waiting for you!"),
];
export const helloOf = (level: Level, { rough = false, formal = false } = {}): Said => (rough ? ROUGH_HELLOS : formal ? FORMAL_HELLOS : HELLOS)[level];

export const HERE_YOU_ARE = say("どうぞ。", "douzo", "Here you are.");
/** What someone says about a gift, or about a job done. */
export function thanksFor(friend: boolean, { loved = false, rough = false } = {}): Said {
  if (rough) return loved ? say("おっ、これ だいすきなんだ！ありがとよ！", "o, kore daisuki nan da! arigato yo!", "Oh, I love this! Thanks!") : say("おう、ありがとよ。", "ou, arigato yo", "Hey, thanks.");
  if (loved) return friend ? say("わあ、これ だいすき！ありがとう！", "waa, kore daisuki! arigatou!", "Wow, I love it! Thank you!") : say("わあ、これ だいすきなんです！ありがとう ございます！", "waa, kore daisuki nan desu! arigatou gozaimasu!", "Wow, I love it! Thank you very much!");
  return friend ? say("ありがとう！", "arigatou!", "Thank you!") : thankYou;
}

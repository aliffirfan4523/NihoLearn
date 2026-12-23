import { shuffle } from "@/lib/practice/steps";
import type { HostShopId, NewShopId, ShopArtId } from "@/lib/street/pixels";
import { readingOf, ROOM_THINGS } from "@/lib/street/rooms";
import { KANJI_SHOPS } from "@/lib/street/shops";

/** Who is at home in each house: a shopkeeper to pay, or a neighbour to answer. Written by Claude, so the Japanese needs a fluent speaker's check. */

export interface Said { japanese: string; romaji: string; english: string; /** What the voice says instead, where hearing the line would give the answer away. */ spoken?: string }
export interface Exchange { text: Said; right: Said; wrong: [Said, Said] }
/** A line where every reply fits, and what they say to each. */
export interface OpenLine { text: Said; answers: { reply: Said; then: Said }[] }
export type TalkLine = Exchange | OpenLine;

export type Host =
  | { game: "till"; name: string; /** What is bought, one thing for each price. */ goods: string[] }
  | { game: "chat"; name: string; /** Until they are friends, then after. */ polite: Exchange[]; casual: Exchange[] }
  /** Asks how the kanji in the house are read. */
  | { game: "read"; name: string };

export const TURNS = 3;

const say = (japanese: string, romaji: string, english: string): Said => ({ japanese, romaji, english });

const morning = say("おはよう！", "ohayou!", "Good morning!");
const evening = say("こんばんは。", "konbanwa", "Good evening.");
const night = say("おやすみ。", "oyasumi", "Good night.");
const seeYou = say("またね！", "mata ne!", "See you!");
const home = say("ただいま。", "tadaima", "I'm home.");
const thanks = say("ありがとう。", "arigatou", "Thank you.");
const goodbye = say("さようなら。", "sayounara", "Goodbye.");
const tasty = say("うん、おいしい！", "un, oishii!", "Yes, it's tasty!");

const politeMorning = say("おはよう ございます。", "ohayou gozaimasu", "Good morning.");
const politeNight = say("おやすみなさい。", "oyasuminasai", "Good night.");
const politeThanks = say("ありがとう ございます。", "arigatou gozaimasu", "Thank you very much.");

export const HOSTS: Record<HostShopId, Host> = {
  house: {
    game: "chat", name: "the person next door",
    polite: [
      { text: politeMorning, right: politeMorning, wrong: [politeNight, say("いただきます。", "itadakimasu", "Said before eating.")] },
      { text: say("おげんきですか。", "ogenki desu ka", "How are you?"), right: say("はい、げんきです。", "hai, genki desu", "Yes, I'm well."), wrong: [goodbye, home] },
      { text: say("では、また あした。", "dewa, mata ashita", "Well then, see you tomorrow."), right: say("はい、また あした。", "hai, mata ashita", "Yes, see you tomorrow."), wrong: [home, say("はい、また きのう。", "hai, mata kinou", "Yes, see you yesterday.")] },
    ],
    casual: [
      { text: morning, right: morning, wrong: [night, say("いただきます。", "itadakimasu", "Said before eating.")] },
      { text: say("げんき？", "genki?", "How are you?"), right: say("うん、げんき！", "un, genki!", "Yes, I'm well!"), wrong: [goodbye, home] },
      { text: seeYou, right: seeYou, wrong: [home, say("はじめまして。", "hajimemashite", "Nice to meet you.")] },
    ],
  },
  persimmon: { game: "till", name: "the fruit seller", goods: ["かき", "きく", "かき"] },
  sushi: { game: "till", name: "the sushi seller", goods: ["すし", "さけ", "いか"] },
  clock: {
    game: "chat", name: "the clock maker",
    polite: [
      { text: say("いま、なんじですか。", "ima, nanji desu ka", "What time is it now?"), right: say("さんじです。", "sanji desu", "It's three o'clock."), wrong: [say("さんにんです。", "sannin desu", "It's three people."), say("ここです。", "koko desu", "It's here.")] },
      { text: evening, right: evening, wrong: [politeMorning, say("ごちそうさまでした。", "gochisousama deshita", "Said after eating.")] },
      { text: say("やすみは いつですか。", "yasumi wa itsu desu ka", "When is your day off?"), right: say("にちようびです。", "nichiyoubi desu", "It's Sunday."), wrong: [say("ここです。", "koko desu", "It's here."), say("みっつです。", "mittsu desu", "It's three of them.")] },
    ],
    casual: [
      { text: say("いま、なんじ？", "ima, nanji?", "What time is it now?"), right: say("さんじだよ。", "sanji da yo", "It's three o'clock."), wrong: [say("さんにんだよ。", "sannin da yo", "It's three people."), say("ここだよ。", "koko da yo", "It's here.")] },
      { text: evening, right: evening, wrong: [morning, say("ごちそうさま。", "gochisousama", "Said after eating.")] },
      { text: say("やすみは いつ？", "yasumi wa itsu?", "When is your day off?"), right: say("にちようび。", "nichiyoubi", "Sunday."), wrong: [say("ここ。", "koko", "Here."), say("みっつ。", "mittsu", "Three of them.")] },
    ],
  },
  butcher: { game: "till", name: "the butcher", goods: ["にく", "にく", "にく"] },
  flower: { game: "till", name: "the flower seller", goods: ["はな", "はこ", "はな"] },
  riceCake: { game: "till", name: "the rice cake seller", goods: ["もち", "まめ", "のみもの"] },
  bath: {
    game: "chat", name: "a neighbour",
    polite: [
      { text: say("あついですか。", "atsui desu ka", "Is it hot?"), right: say("すこし あついです。", "sukoshi atsui desu", "It's a little hot."), wrong: [say("すこし たかいです。", "sukoshi takai desu", "It's a little expensive."), say("すこし まってください。", "sukoshi matte kudasai", "Please wait a little.")] },
      { text: say("おさきに どうぞ。", "osaki ni douzo", "Please go first."), right: politeThanks, wrong: [home, politeMorning] },
      { text: politeNight, right: politeNight, wrong: [politeMorning, say("いただきます。", "itadakimasu", "Said before eating.")] },
    ],
    casual: [
      { text: say("あつい？", "atsui?", "Is it hot?"), right: say("ちょっと あつい。", "chotto atsui", "It's a little hot."), wrong: [say("ちょっと たかい。", "chotto takai", "It's a little expensive."), say("ちょっと まって。", "chotto matte", "Wait a moment.")] },
      { text: say("さきに どうぞ。", "saki ni douzo", "You go first."), right: thanks, wrong: [home, morning] },
      { text: night, right: night, wrong: [morning, say("いただきます。", "itadakimasu", "Said before eating.")] },
    ],
  },
  bird: {
    game: "chat", name: "the bird keeper",
    polite: [
      { text: say("これは なんですか。", "kore wa nan desu ka", "What is this?"), right: say("とりです。", "tori desu", "It's a bird."), wrong: [say("ここです。", "koko desu", "It's here."), say("あしたです。", "ashita desu", "It's tomorrow.")] },
      { text: say("かわいいですね。", "kawaii desu ne", "It's cute, isn't it?"), right: say("はい、かわいいですね。", "hai, kawaii desu ne", "Yes, it's cute."), wrong: [say("はい、おいしいです。", "hai, oishii desu", "Yes, it's tasty."), goodbye] },
      { text: say("なまえは なんですか。", "namae wa nan desu ka", "What is its name?"), right: say("そらです。", "sora desu", "It's Sora."), wrong: [say("みっつです。", "mittsu desu", "It's three."), say("あしたです。", "ashita desu", "It's tomorrow.")] },
    ],
    casual: [
      { text: say("これ、なに？", "kore, nani?", "What's this?"), right: say("とりだよ。", "tori da yo", "It's a bird."), wrong: [say("ここだよ。", "koko da yo", "It's here."), say("あしただよ。", "ashita da yo", "It's tomorrow.")] },
      { text: say("かわいいね。", "kawaii ne", "It's cute, isn't it?"), right: say("うん、かわいい！", "un, kawaii!", "Yes, it's cute!"), wrong: [tasty, goodbye] },
      { text: say("なまえは？", "namae wa?", "What's its name?"), right: say("そらだよ。", "sora da yo", "It's Sora."), wrong: [say("みっつだよ。", "mittsu da yo", "It's three."), say("あしただよ。", "ashita da yo", "It's tomorrow.")] },
    ],
  },
  book: {
    game: "chat", name: "the bookseller",
    polite: [
      { text: say("なにを よんでいますか。", "nani o yonde imasu ka", "What are you reading?"), right: say("ねこの ほんです。", "neko no hon desu", "It's a book about cats."), wrong: [say("ねこの みずです。", "neko no mizu desu", "It's the cat's water."), say("ねこの くつです。", "neko no kutsu desu", "They're the cat's shoes.")] },
      { text: say("おもしろいですか。", "omoshiroi desu ka", "Is it interesting?"), right: say("はい、おもしろいです。", "hai, omoshiroi desu", "Yes, it's interesting."), wrong: [say("はい、おいしいです。", "hai, oishii desu", "Yes, it's tasty."), say("はい、さむいです。", "hai, samui desu", "Yes, it's cold.")] },
      { text: say("かして くれませんか。", "kashite kuremasen ka", "Would you lend it to me?"), right: say("はい、どうぞ。", "hai, douzo", "Yes, here you are."), wrong: [say("はい、にちようびです。", "hai, nichiyoubi desu", "Yes, it's Sunday."), politeNight] },
    ],
    casual: [
      { text: say("なに よんでるの？", "nani yonderu no?", "What are you reading?"), right: say("ねこの ほん。", "neko no hon", "A book about cats."), wrong: [say("ねこの みず。", "neko no mizu", "The cat's water."), say("ねこの くつ。", "neko no kutsu", "The cat's shoes.")] },
      { text: say("おもしろい？", "omoshiroi?", "Is it interesting?"), right: say("うん、おもしろい！", "un, omoshiroi!", "Yes, it's interesting!"), wrong: [tasty, say("うん、さむい！", "un, samui!", "Yes, it's cold!")] },
      { text: say("かして くれる？", "kashite kureru?", "Will you lend it to me?"), right: say("うん、どうぞ。", "un, douzo", "Yes, here you are."), wrong: [say("うん、ただいま。", "un, tadaima", "Yes, I'm home."), night] },
    ],
  },
  wear: {
    game: "chat", name: "the sportswear seller",
    polite: [
      { text: say("スポーツは すきですか。", "supootsu wa suki desu ka", "Do you like sports?"), right: say("はい、すきです。", "hai, suki desu", "Yes, I like them."), wrong: [say("はい、つきです。", "hai, tsuki desu", "Yes, it's the moon."), say("はい、ここです。", "hai, koko desu", "Yes, it's here.")] },
      { text: say("サイズは いくつですか。", "saizu wa ikutsu desu ka", "What size are you?"), right: say("エスです。", "esu desu", "Small."), wrong: [say("ろくじです。", "rokuji desu", "It's six o'clock."), say("アイスです。", "aisu desu", "It's ice cream.")] },
      { text: say("きてみますか。", "kite mimasu ka", "Would you like to try it on?"), right: say("はい、おねがいします。", "hai, onegai shimasu", "Yes, please."), wrong: [say("はい、いってきます。", "hai, ittekimasu", "Yes, I'm off."), politeNight] },
    ],
    casual: [
      { text: say("きょうも はしるの？", "kyou mo hashiru no?", "Are you running again today?"), right: say("うん、はしるよ。", "un, hashiru yo", "Yes, I'm running."), wrong: [say("うん、はしだよ。", "un, hashi da yo", "Yes, it's a bridge."), say("うん、きのう はしる。", "un, kinou hashiru", "Yes, I'll run yesterday.")] },
      { text: say("この いろ、どう？", "kono iro, dou?", "How's this colour?"), right: say("いいね、かっこいい！", "ii ne, kakkoii!", "Nice, it's cool!"), wrong: [tasty, say("うん、ごじだよ。", "un, goji da yo", "Yes, it's five o'clock.")] },
      { text: say("がんばってね！", "ganbatte ne!", "Good luck!"), right: say("うん、がんばる！", "un, ganbaru!", "Yes, I'll do my best!"), wrong: [home, say("ごちそうさま。", "gochisousama", "Said after eating.")] },
    ],
  },
  cake: { game: "till", name: "the cake maker", goods: ["ケーキ", "ココア", "ケーキ"] },
  iceCream: { game: "till", name: "the ice cream seller", goods: ["アイス", "ソース", "アイス"] },
  steak: { game: "till", name: "the grill cook", goods: ["ステーキ", "トースト", "ステーキ"] },
  tennis: {
    game: "chat", name: "the tennis coach",
    polite: [
      { text: say("テニスを しますか。", "tenisu o shimasu ka", "Do you play tennis?"), right: say("はい、ときどき します。", "hai, tokidoki shimasu", "Yes, sometimes."), wrong: [say("はい、ときどき たべます。", "hai, tokidoki tabemasu", "Yes, I sometimes eat it."), say("はい、とけいです。", "hai, tokei desu", "Yes, it's a clock.")] },
      { text: say("いつ れんしゅうしますか。", "itsu renshuu shimasu ka", "When do you practise?"), right: say("どようびに します。", "doyoubi ni shimasu", "On Saturday."), wrong: [say("こうえんです。", "kouen desu", "It's a park."), say("さんにんです。", "sannin desu", "It's three people.")] },
      { text: say("いっしょに しませんか。", "issho ni shimasen ka", "Shall we play together?"), right: say("はい、しましょう。", "hai, shimashou", "Yes, let's."), wrong: [say("はい、しずかです。", "hai, shizuka desu", "Yes, it's quiet."), goodbye] },
    ],
    casual: [
      { text: say("テニス、しない？", "tenisu, shinai?", "Want to play tennis?"), right: say("うん、しよう！", "un, shiyou!", "Yes, let's!"), wrong: [say("うん、しおだよ。", "un, shio da yo", "Yes, it's salt."), night] },
      { text: say("ボール、どこ？", "booru, doko?", "Where's the ball?"), right: say("そこだよ。", "soko da yo", "It's there."), wrong: [say("さんじだよ。", "sanji da yo", "It's three o'clock."), say("ねこだよ。", "neko da yo", "It's a cat.")] },
      { text: say("つかれた？", "tsukareta?", "Are you tired?"), right: say("ううん、だいじょうぶ。", "uun, daijoubu", "No, I'm fine."), wrong: [say("ううん、だいこん。", "uun, daikon", "No, a radish."), morning] },
    ],
  },
  coffee: { game: "till", name: "the café owner", goods: ["コーヒー", "コーヒー", "コーヒー"] },
  phone: {
    game: "chat", name: "the phone seller",
    polite: [
      { text: say("スマホを もっていますか。", "sumaho o motte imasu ka", "Do you have a smartphone?"), right: say("はい、もっています。", "hai, motte imasu", "Yes, I have one."), wrong: [say("はい、まっています。", "hai, matte imasu", "Yes, I'm waiting."), say("はい、あまいです。", "hai, amai desu", "Yes, it's sweet.")] },
      { text: say("でんわばんごうは なんばんですか。", "denwa bangou wa nanban desu ka", "What is your phone number?"), right: say("すみません、わかりません。", "sumimasen, wakarimasen", "Sorry, I don't know."), wrong: [say("すみません、おいしいです。", "sumimasen, oishii desu", "Sorry, it's tasty."), say("すみません、つくえです。", "sumimasen, tsukue desu", "Sorry, it's a desk.")] },
      { text: say("しゃしんを とりますか。", "shashin o torimasu ka", "Do you take photos?"), right: say("はい、よく とります。", "hai, yoku torimasu", "Yes, often."), wrong: [say("はい、とりです。", "hai, tori desu", "Yes, it's a bird."), say("はい、よく のみます。", "hai, yoku nomimasu", "Yes, I often drink it.")] },
    ],
    casual: [
      { text: say("スマホ、あたらしいの？", "sumaho, atarashii no?", "Is your phone new?"), right: say("うん、きのう かった。", "un, kinou katta", "Yes, I bought it yesterday."), wrong: [say("うん、あした かった。", "un, ashita katta", "Yes, I bought it tomorrow."), say("うん、きのう ねた。", "un, kinou neta", "Yes, I slept yesterday.")] },
      { text: say("しゃしん、みせて！", "shashin, misete!", "Show me your photos!"), right: say("いいよ、はい。", "ii yo, hai", "Sure, here."), wrong: [say("いいえ、しちじ。", "iie, shichiji", "No, seven o'clock."), home] },
      { text: say("あとで メッセージ してね。", "ato de messeeji shite ne", "Message me later."), right: say("わかった、するね！", "wakatta, suru ne!", "Got it, I will!"), wrong: [say("わかい、するね！", "wakai, suru ne!", "Young, I will!"), say("いただきます。", "itadakimasu", "Said before eating.")] },
    ],
  },
  tyre: {
    game: "chat", name: "the mechanic",
    polite: [
      { text: say("どうしましたか。", "dou shimashita ka", "What's the matter?"), right: say("タイヤが ふるいです。", "taiya ga furui desu", "My tyre is old."), wrong: [say("タイヤが おいしいです。", "taiya ga oishii desu", "My tyre is tasty."), say("タイヤを のみます。", "taiya o nomimasu", "I drink a tyre.")] },
      { text: say("くるまは なにいろですか。", "kuruma wa nani iro desu ka", "What colour is your car?"), right: say("あかです。", "aka desu", "It's red."), wrong: [say("あついです。", "atsui desu", "It's hot."), say("あさです。", "asa desu", "It's morning.")] },
      { text: say("あしたまで かかります。", "ashita made kakarimasu", "It will take until tomorrow."), right: say("わかりました。おねがいします。", "wakarimashita. onegai shimasu", "I see. Please go ahead."), wrong: [say("わすれました。おやすみなさい。", "wasuremashita. oyasuminasai", "I forgot. Good night."), politeMorning] },
    ],
    casual: [
      { text: say("くるま、すき？", "kuruma, suki?", "Do you like cars?"), right: say("うん、だいすき！", "un, daisuki!", "Yes, I love them!"), wrong: [say("うん、だいどころ！", "un, daidokoro!", "Yes, a kitchen!"), tasty] },
      { text: say("これ、もってくれる？", "kore, motte kureru?", "Can you hold this for me?"), right: say("いいよ。おもいね！", "ii yo. omoi ne!", "Sure. It's heavy!"), wrong: [say("いいよ。おそいね！", "ii yo. osoi ne!", "Sure. It's late!"), say("いいえ、どようび！", "iie, doyoubi!", "No, Saturday!")] },
      { text: say("たすかったよ！", "tasukatta yo!", "You were a big help!"), right: say("どういたしまして。", "dou itashimashite", "You're welcome."), wrong: [say("いってきます。", "ittekimasu", "I'm off."), evening] },
    ],
  },
  hotel: {
    game: "chat", name: "the receptionist",
    polite: [
      { text: say("おなまえは？", "onamae wa?", "Your name, please?"), right: say("たまです。", "tama desu", "I'm Tama."), wrong: [say("たかいです。", "takai desu", "It's expensive."), say("たまごです。", "tamago desu", "It's an egg.")] },
      { text: say("なんぱくですか。", "nanpaku desu ka", "How many nights?"), right: say("いっぱくです。", "ippaku desu", "One night."), wrong: [say("いっぴきです。", "ippiki desu", "One animal."), say("いちえんです。", "ichien desu", "One yen.")] },
      { text: say("へやは さんかいです。", "heya wa sankai desu", "Your room is on the third floor."), right: politeThanks, wrong: [say("いただきます。", "itadakimasu", "Said before eating."), home] },
    ],
    casual: [
      { text: say("おかえり、たま！", "okaeri, tama!", "Welcome back, Tama!"), right: say("ただいま！", "tadaima!", "I'm back!"), wrong: [say("いってきます！", "ittekimasu!", "I'm off!"), say("はじめまして。", "hajimemashite", "Nice to meet you.")] },
      { text: say("へや、さむくない？", "heya, samuku nai?", "Isn't your room cold?"), right: say("うん、ちょっと さむい。", "un, chotto samui", "Yes, it's a little cold."), wrong: [say("うん、ちょっと あまい。", "un, chotto amai", "Yes, it's a little sweet."), say("うん、ちょっと やすい。", "un, chotto yasui", "Yes, it's a little cheap.")] },
      { text: say("ゆっくり やすんでね。", "yukkuri yasunde ne", "Have a good rest."), right: say("うん、おやすみ。", "un, oyasumi", "Yes, good night."), wrong: [say("うん、おはよう。", "un, ohayou", "Yes, good morning."), say("うん、いらっしゃい。", "un, irasshai", "Yes, welcome to our shop.")] },
    ],
  },
  tower: {
    game: "chat", name: "the tower guide",
    polite: [
      { text: say("タワーは はじめてですか。", "tawaa wa hajimete desu ka", "Is this your first time at the tower?"), right: say("はい、はじめてです。", "hai, hajimete desu", "Yes, it's my first time."), wrong: [say("はい、はじまります。", "hai, hajimarimasu", "Yes, it's starting."), say("はい、はんぶんです。", "hai, hanbun desu", "Yes, it's a half.")] },
      { text: say("なにが みえますか。", "nani ga miemasu ka", "What can you see?"), right: say("やまが みえます。", "yama ga miemasu", "I can see a mountain."), wrong: [say("やまを たべます。", "yama o tabemasu", "I eat a mountain."), say("やすみです。", "yasumi desu", "It's a day off.")] },
      { text: say("たかいですね。", "takai desu ne", "It's high, isn't it?"), right: say("はい、ちょっと こわいです。", "hai, chotto kowai desu", "Yes, it's a little scary."), wrong: [say("はい、ちょっと からいです。", "hai, chotto karai desu", "Yes, it's a little spicy."), politeNight] },
    ],
    casual: [
      { text: say("みて！いえが ちいさい！", "mite! ie ga chiisai!", "Look! The houses are tiny!"), right: say("ほんとだ、ちいさいね。", "honto da, chiisai ne", "You're right, they're tiny."), wrong: [say("ほんとだ、にがいね。", "honto da, nigai ne", "You're right, it's bitter."), say("ほんだよ。", "hon da yo", "It's a book.")] },
      { text: say("こわくない？", "kowaku nai?", "Aren't you scared?"), right: say("ぜんぜん！", "zenzen!", "Not at all!"), wrong: [say("ぜんぶで！", "zenbu de!", "Altogether!"), say("せんえん！", "sen'en!", "1,000 yen!")] },
      { text: say("よるも きれいだよ。", "yoru mo kirei da yo", "It's beautiful at night too."), right: say("じゃ、よるも くるね！", "ja, yoru mo kuru ne!", "Then I'll come at night too!"), wrong: [say("じゃ、よるを たべるね！", "ja, yoru o taberu ne!", "Then I'll eat the night!"), morning] },
    ],
  },
  dumplings: { game: "read", name: "the dumpling seller" },
  mountain: { game: "read", name: "the mountain guide" },
  pottery: { game: "read", name: "the potter" },
  moon: { game: "read", name: "the stargazer" },
  photo: { game: "read", name: "the photographer" },
  school: { game: "read", name: "the old teacher" },
  trains: { game: "read", name: "the train driver" },
  bank: { game: "read", name: "the banker" },
  castle: { game: "read", name: "the lord of the castle" },
};

/** Who runs each house further along: someone met already, with the same face, voice and talks. */
const RUN_BY: Record<NewShopId, HostShopId> = {
  locksmith: "clock", toys: "bird", windows: "house", bags: "butcher", pudding: "riceCake",
  guitar: "tennis", radio: "phone", doors: "tower", bananas: "iceCream", bakery2: "cake",
  sevens: "dumplings", tens: "school", family: "photo", hours: "pottery", sizes: "castle", middle: "moon", sides: "mountain", words: "bank",
};

export const hostIdOf = (house: ShopArtId): HostShopId => (Object.hasOwn(RUN_BY, house) ? RUN_BY[house as NewShopId] : (house as HostShopId));

/** Whoever is at home. A shopkeeper sells what is in the house they stand in. */
export function hostOf(house: ShopArtId): Host {
  const host = HOSTS[hostIdOf(house)];
  if (host.game !== "till" || !Object.hasOwn(RUN_BY, house)) return host;
  const [one, two] = ROOM_THINGS[house];
  return { ...host, goods: [one.word, two.word, one.word] };
}

/** Other readings that are right too, so they are never offered as wrong: 山 is さん in 富士山. */
const ALSO_READ: Record<string, string[]> = { 山: ["さん"] };

/** How are these read? The three words in a house, with wrong readings from words met by then. */
export function readingTalk(house: ShopArtId, friend: boolean, random = Math.random): Exchange[] {
  const at = KANJI_SHOPS.findIndex(({ id }) => id === house);
  const near = KANJI_SHOPS.slice(Math.max(0, at - 1), at + 1).flatMap(({ id }) => ROOM_THINGS[id]);
  return shuffle([...ROOM_THINGS[house]], random).map((thing) => {
    const read = ({ romaji, meaning, ...word }: (typeof near)[number]) => say(readingOf(word), romaji, meaning);
    // 日 and 火 are both read ひ, so the choices go by reading.
    const others = new Map(shuffle(near, random).map((other) => [readingOf(other), other]));
    for (const reading of [readingOf(thing), ...(ALSO_READ[thing.word] ?? [])]) others.delete(reading);
    const [one, two] = [...others.values()];
    const text = friend
      ? say(`${thing.word}、なんて よむ？`, "nante yomu?", "How do you read it?")
      : say(`${thing.word}は なんと よみますか。`, "wa nan to yomimasu ka", "How do you read this?");
    return { text: { ...text, spoken: friend ? "なんてよむ？" : "これはなんとよみますか。" }, right: read(thing), wrong: [read(one), read(two)] };
  });
}

export interface ChatTurn { text: Said; right: Said; choices: Said[] }
/** Nothing is wrong here, so there is no right reply either. */
export interface OpenTurn { text: Said; right: null; choices: Said[]; answers: OpenLine["answers"] }

/** The talk in its own order, as it runs from hello to goodbye, with the replies mixed. */
export function dealTalk(talk: Exchange[], random?: () => number): ChatTurn[];
export function dealTalk(talk: TalkLine[], random?: () => number): (ChatTurn | OpenTurn)[];
export function dealTalk(talk: TalkLine[], random = Math.random): (ChatTurn | OpenTurn)[] {
  return talk.map((line) =>
    "answers" in line
      ? { text: line.text, right: null, choices: shuffle(line.answers.map(({ reply }) => reply), random), answers: line.answers }
      : { text: line.text, right: line.right, choices: shuffle([line.right, ...line.wrong], random) });
}

/** Three prices below 1,000 yen. Until the house is open they are whole hundreds. */
export function shopPrices(open: boolean, random = Math.random): number[] {
  const all = open ? Array.from({ length: 95 }, (_, i) => (i + 5) * 10) : Array.from({ length: 9 }, (_, i) => (i + 1) * 100);
  return shuffle(all, random).slice(0, TURNS);
}

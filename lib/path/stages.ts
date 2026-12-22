/** The path: every stage in order, and what it teaches. The content itself lives where it always did. */
export interface Stage {
  number: number;
  title: string;
  /** Shown on the stage's square. */
  character: string;
  /** What the learner can do afterwards. */
  goal: string;
  /** Kana rows, as named in the Kana table. */
  letters?: { script: "hiragana" | "katakana"; rows: string[]; combined?: boolean };
  /** N5 words as "word/reading". */
  words: string[];
  /** Ids from lib/data/n5-grammar, ./beginner and lib/everyday/points. */
  patterns: string[];
  /** Id of a conversation in ./talks or ShadowingExercise. */
  talk?: string;
  /** Id of a story in lib/stories. */
  story?: string;
  /** A game made for this stage, besides the ones every stage has. */
  game?: "shop-till" | "quick-reply";
}

export const PARTS = [
  { title: "Read and write", from: 1, to: 8 },
  { title: "First conversations", from: 9, to: 16 },
  { title: "Talk like a friend", from: 17, to: 24 },
] as const;

/** The last stage that teaches letters. Someone who can read kana starts after it. */
export const LAST_LETTER_STAGE = 8;

const words = (list: string) => list.split(" ");

export const STAGES: Stage[] = [
  {
    number: 1,
    title: "Your first letters",
    character: "あ",
    goal: "Read and write あ to こ, and read words such as いえ (house).",
    letters: { script: "hiragana", rows: ["a", "ka"] },
    words: words("家/いえ 駅/えき 顔/かお 赤い/あかい 青い/あおい 秋/あき 声/こえ ここ/ここ"),
    patterns: [],
  },
  {
    number: 2,
    title: "さ and た",
    character: "さ",
    goal: "Read and write さ to と, and read words such as くつ (shoes).",
    letters: { script: "hiragana", rows: ["sa", "ta"] },
    words: words("足/あし 椅子/いす 靴/くつ 北/きた 口/くち 傘/かさ 遅い/おそい 美味しい/おいしい"),
    patterns: [],
  },
  {
    number: 3,
    title: "な and は",
    character: "な",
    goal: "Read and write な to ほ, and read words such as ねこ (cat).",
    letters: { script: "hiragana", rows: ["na", "ha"] },
    words: words("犬/いぬ 猫/ねこ 肉/にく 魚/さかな 箱/はこ 花/はな 国/くに お金/おかね"),
    patterns: [],
  },
  {
    number: 4,
    title: "ま and や",
    character: "ま",
    goal: "Read and write ま to よ, and read words such as うみ (sea).",
    letters: { script: "hiragana", rows: ["ma", "ya"] },
    words: words("雨/あめ 海/うみ 頭/あたま 山/やま 紙/かみ 耳/みみ 飲む/のむ 冬/ふゆ"),
    patterns: [],
  },
  {
    number: 5,
    title: "ら and わ",
    character: "ら",
    goal: "Read every basic hiragana letter, and words such as くるま (car).",
    letters: { script: "hiragana", rows: ["ra", "wa"] },
    words: words("川/かわ 車/くるま 本/ほん お母さん/おかあさん お父さん/おとうさん 色/いろ 明るい/あかるい 面白い/おもしろい"),
    patterns: [],
  },
  {
    number: 6,
    title: "Marks and small letters",
    character: "が",
    goal: "Read が, ぱ and きゃ, and with them any word written in hiragana.",
    letters: { script: "hiragana", rows: ["ga", "za", "da", "ba", "pa"], combined: true },
    words: words("お茶/おちゃ 電車/でんしゃ 学校/がっこう 風/かぜ 鍵/かぎ 誕生日/たんじょうび 上着/うわぎ 牛乳/ぎゅうにゅう"),
    patterns: [],
  },
  {
    number: 7,
    title: "Katakana ア to ノ",
    character: "ア",
    goal: "Read words borrowed from English, such as タクシー (taxi).",
    letters: { script: "katakana", rows: ["a", "ka", "sa", "ta", "na", "ga", "za", "da"] },
    words: words("ギター/ギター コート/コート スカート/スカート セーター/セーター タクシー/タクシー テスト/テスト ドア/ドア ネクタイ/ネクタイ ノート/ノート"),
    patterns: [],
  },
  {
    number: 8,
    title: "Katakana ハ to ン",
    character: "ハ",
    goal: "Read every letter on a café menu, such as コーヒー (coffee).",
    letters: { script: "katakana", rows: ["ha", "ma", "ya", "ra", "wa", "ba", "pa"], combined: true },
    words: words("コーヒー/コーヒー パン/パン バス/バス トイレ/トイレ ホテル/ホテル テレビ/テレビ レストラン/レストラン カメラ/カメラ ペン/ペン シャツ/シャツ ニュース/ニュース ベッド/ベッド"),
    patterns: [],
  },
  {
    number: 9,
    title: "Meet someone",
    character: "人",
    goal: "Say your name and where you are from.",
    words: words("私/わたし あなた/あなた 名前/なまえ 学生/がくせい 先生/せんせい 人/ひと 友達/ともだち 大学/だいがく 会社/かいしゃ 仕事/しごと 英語/えいご 外国人/がいこくじん 留学生/りゅうがくせい はい/はい いいえ/いいえ 誰/だれ どなた/どなた 子供/こども 大人/おとな"),
    patterns: ["n5_g001", "n5_g009", "n5_g002", "talk_janai", "talk_yo", "talk_ne"],
    talk: "sh-1",
    story: "story_next_door",
  },
  {
    number: 10,
    title: "Order food",
    character: "食",
    goal: "Order, and ask for one or two of something.",
    words: words("水/みず 紅茶/こうちゃ 御飯/ごはん 卵/たまご 野菜/やさい 果物/くだもの 食べる/たべる 食べ物/たべもの 飲み物/のみもの 喫茶店/きっさてん どうぞ/どうぞ 一つ/ひとつ 二つ/ふたつ 三つ/みっつ 四つ/よっつ 五つ/いつつ 牛肉/ぎゅうにく 豚肉/ぶたにく 鶏肉/とりにく 塩/しお 砂糖/さとう 醤油/しょうゆ"),
    patterns: ["n5_g004", "start_kudasai", "n5_g007", "n5_g008", "start_de"],
    talk: "sh-2",
    story: "story_ramen_shop",
  },
  {
    number: 11,
    title: "Shop and pay",
    character: "円",
    goal: "Understand a price, and choose this one or that one.",
    words: words("いくら/いくら 百/ひゃく 千/せん 万/まん 店/みせ 買う/かう 買い物/かいもの 高い/たかい 安い/やすい 大きい/おおきい 小さい/ちいさい 服/ふく かばん/かばん これ/これ それ/それ あれ/あれ どれ/どれ 新しい/あたらしい"),
    patterns: ["start_kore", "start_ikura"],
    talk: "path_shop",
    story: "story_flowers",
    game: "shop-till",
  },
  {
    number: 12,
    title: "Days and times",
    character: "時",
    goal: "Say when something happens.",
    words: words("今/いま 今日/きょう 明日/あした 昨日/きのう 時間/じかん 午前/ごぜん 午後/ごご 半/はん 月曜日/げつようび 火曜日/かようび 水曜日/すいようび 木曜日/もくようび 金曜日/きんようび 土曜日/どようび 日曜日/にちようび いつ/いつ 朝/あさ 昼/ひる 夜/よる 毎日/まいにち 来週/らいしゅう"),
    patterns: ["start_ji", "n5_g005"],
    talk: "path_when",
    story: "story_rubbish_day",
  },
  {
    number: 13,
    title: "Get around",
    character: "駅",
    goal: "Ask where something is, and follow the answer.",
    words: words("道/みち どこ/どこ そこ/そこ あそこ/あそこ 右/みぎ 左/ひだり まっすぐ/まっすぐ 前/まえ 後ろ/うしろ 近い/ちかい 遠い/とおい 地図/ちず 切符/きっぷ 銀行/ぎんこう 病院/びょういん 行く/いく 乗る/のる"),
    patterns: ["start_aru", "n5_g006", "talk_rise"],
    talk: "sh-3",
    story: "story_my_house",
  },
  {
    number: 14,
    title: "Your day",
    character: "家",
    goal: "Say what you did today, and what you will do.",
    words: words("起きる/おきる 寝る/ねる 来る/くる 帰る/かえる 見る/みる 聞く/きく 読む/よむ 書く/かく 話す/はなす する/する 勉強/べんきょう 働く/はたらく お風呂/おふろ 朝御飯/あさごはん 晩御飯/ばんごはん 休む/やすむ 入る/はいる 出る/でる"),
    patterns: ["start_past", "n5_g012", "talk_drop"],
    talk: "path_day",
    story: "story_morning_routine",
  },
  {
    number: 15,
    title: "Say what you like",
    character: "好",
    goal: "Talk about hobbies, and compare two things.",
    words: words("好き/すき 嫌い/きらい 上手/じょうず 下手/へた 音楽/おんがく 映画/えいが 歌/うた 料理/りょうり 旅行/りょこう スポーツ/スポーツ 楽しい/たのしい つまらない/つまらない 可愛い/かわいい 綺麗/きれい 難しい/むずかしい 易しい/やさしい"),
    patterns: ["n5_g003", "n5_g015", "talk_yone"],
    talk: "path_like",
    story: "story_tama_me",
  },
  {
    number: 16,
    title: "Make plans",
    character: "友",
    goal: "Invite a friend, agree, or say no kindly.",
    words: words("会う/あう 一緒/いっしょ 遊ぶ/あそぶ 暇/ひま 忙しい/いそがしい 次/つぎ 今晩/こんばん 公園/こうえん パーティー/パーティー 電話/でんわ 待つ/まつ 欲しい/ほしい 大丈夫/だいじょうぶ ちょっと/ちょっと 天気/てんき 晴れ/はれ"),
    patterns: ["n5_g011", "n5_g013", "talk_nai_q", "talk_tara_dou", "talk_youkana", "talk_chotto"],
    talk: "sh-5",
    story: "story_public_bath",
  },
  {
    number: 17,
    title: "Right now",
    character: "今",
    goal: "Say what is happening, or already done.",
    words: words("持つ/もつ 着る/きる 住む/すむ 知る/しる 立つ/たつ 座る/すわる 忘れる/わすれる 消える/きえる 消す/けす つける/つける 開ける/あける 閉める/しめる 写真/しゃしん 撮る/とる 置く/おく 電気/でんき 窓/まど"),
    patterns: ["n5_g010", "talk_teru", "talk_chau", "talk_toku"],
    talk: "path_now",
    story: "story_no_key",
    game: "quick-reply",
  },
  {
    number: 18,
    title: "Have to, must not",
    character: "薬",
    goal: "Give a reason to leave, or warn someone.",
    words: words("宿題/しゅくだい 薬/くすり 病気/びょうき 風邪/かぜ お腹/おなか 痛い/いたい 早い/はやい 危ない/あぶない 吸う/すう たばこ/たばこ 疲れる/つかれる 医者/いしゃ 番号/ばんごう 押す/おす"),
    patterns: ["talk_nakya", "talk_chadame", "talk_hougaii", "talk_sugiru"],
    talk: "path_must",
    story: "story_medicine",
    game: "quick-reply",
  },
  {
    number: 19,
    title: "Ask a favour",
    character: "手",
    goal: "Ask for help, and for permission.",
    words: words("貸す/かす 借りる/かりる 見せる/みせる 教える/おしえる 頼む/たのむ 手/て 荷物/にもつ 渡す/わたす 取る/とる 鉛筆/えんぴつ 辞書/じしょ 返す/かえす 切る/きる 作る/つくる 使う/つかう 呼ぶ/よぶ ゆっくりと/ゆっくりと"),
    patterns: ["talk_kureru", "talk_morau", "talk_te_ii"],
    talk: "path_favour",
    story: "story_heavy_parcel",
    game: "quick-reply",
  },
  {
    number: 20,
    title: "Pass on news",
    character: "聞",
    goal: "Say what you heard, and ask what you forgot.",
    words: words("言う/いう 話/はなし 新聞/しんぶん 本当/ほんとう 兄/あに 姉/あね 弟/おとうと 妹/いもうと 家族/かぞく 結婚/けっこん 有名/ゆうめい みんな/みんな 雑誌/ざっし 手紙/てがみ 答える/こたえる"),
    patterns: ["talk_tte_said", "talk_tte_topic", "talk_kke", "talk_no"],
    talk: "path_news",
    story: "story_mochi_rumour",
    game: "quick-reply",
  },
  {
    number: 21,
    title: "Not quite sure",
    character: "思",
    goal: "Sound less blunt when you are guessing.",
    words: words("多分/たぶん 分かる/わかる 違う/ちがう 同じ/おなじ 若い/わかい 古い/ふるい 暑い/あつい 寒い/さむい 雪/ゆき 空/そら 静か/しずか にぎやか/にぎやか 元気/げんき 色々/いろいろ 大変/たいへん 意味/いみ 質問/しつもん"),
    patterns: ["talk_kamo", "talk_mitai", "talk_ppoi", "talk_omou", "talk_kana"],
    talk: "path_unsure",
    story: "story_balcony_bird",
    game: "quick-reply",
  },
  {
    number: 22,
    title: "React",
    character: "声",
    goal: "Keep a chat going.",
    words: words("なぜ/なぜ どうして/どうして もう/もう まだ/まだ とても/とても うるさい/うるさい 嫌/いや 強い/つよい 弱い/よわい 重い/おもい 軽い/かるい 汚い/きたない 暗い/くらい 辛い/からい 甘い/あまい まずい/まずい 悪い/わるい いい/いい"),
    patterns: ["talk_sounanda", "talk_jan", "talk_mon", "talk_nda"],
    talk: "path_react",
    story: "story_spicy_curry",
    game: "quick-reply",
  },
  {
    number: 23,
    title: "Things you have tried",
    character: "旅",
    goal: "Swap travel and food stories.",
    words: words("始まる/はじまる 終る/おわる 泳ぐ/およぐ 登る/のぼる 走る/はしる 歩く/あるく 飛行機/ひこうき 外国/がいこく 飛ぶ/とぶ 初めて/はじめて いつも/いつも 時々/ときどき 練習/れんしゅう 覚える/おぼえる 習う/ならう 自転車/じてんしゃ 自動車/じどうしゃ 橋/はし"),
    patterns: ["talk_koto_aru", "talk_temiru", "talk_tara"],
    talk: "path_tried",
    story: "story_first_book",
    game: "quick-reply",
  },
  {
    number: 24,
    title: "Tell a story",
    character: "話",
    goal: "Say what happened, and why.",
    words: words("でも/でも それから/それから そして/そうして しかし/しかし 去年/きょねん 今年/ことし 来年/らいねん 春/はる 夏/なつ 財布/さいふ 無くす/なくす 困る/こまる 警官/けいかん 交番/こうばん 死ぬ/しぬ 生まれる/うまれる 町/まち 鳥/とり"),
    patterns: ["n5_g014", "talk_kara", "talk_shi", "talk_toka", "talk_bakka", "talk_ndakedo", "talk_flip"],
    talk: "path_story",
    story: "story_wrong_train",
    game: "quick-reply",
  },
];

export const getStage = (number: number): Stage | undefined => STAGES[number - 1];

/** Same sound as じ and ず, and rare. They can be read in the kana charts, but are not asked from memory. */
export const NOT_ASKED = ["ぢ", "づ", "ヂ", "ヅ"];

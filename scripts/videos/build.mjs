// Turns a video maker's subtitles into lines of tappable words.
//
//   node scripts/videos/build.mjs raw.json jamdict.db videos.json
//
// raw.json: [{ id, level, title, maker, seconds, ja: [[startMs, lengthMs, text]], en: [...] }]
// jamdict.db: from the PyPI package jamdict-data (JMdict and KANJIDIC2, CC BY-SA 4.0).
//
// The subtitles belong to the video's maker. Keep raw.json and videos.json out of this
// public repository; load-videos.mjs puts videos.json in the database.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const require = createRequire(import.meta.url);
const kuromoji = require("@sglkc/kuromoji");
const [rawPath, dictPath, outPath] = process.argv.slice(2);
const db = new DatabaseSync(dictPath, { readOnly: true });
const tokenizer = await new Promise((resolve, reject) =>
  kuromoji.builder({ dicPath: path.join(path.dirname(require.resolve("@sglkc/kuromoji/package.json")), "dict") })
    .build((error, built) => (error ? reject(error) : resolve(built))));

const HAN = /[\p{Script=Han}々]/u;
const JAPANESE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー]/u;
const hira = (text) => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

// Small words a dictionary explains badly.
const PARTICLES = {
  は: "marks the topic", が: "marks who or what", を: "marks what the action is done to", に: "to; at; in",
  で: "at; with; by", と: "and; with; marks a quote", も: "also, too", の: "of; 's", へ: "towards", や: "and (among others)",
  か: "makes a question", ね: "…, isn't it?", よ: "adds emphasis", な: "softens or stresses", から: "from; because",
  まで: "until, as far as", より: "than; from", て: "and then", とか: "things like", けど: "but", けれど: "but",
  ので: "because, so", のに: "although; in order to", し: "and, besides", ば: "if", など: "and so on", だけ: "only",
  しか: "only (with a negative)", くらい: "about", ぐらい: "about", って: "marks a quote or topic", かな: "I wonder",
  ながら: "while", たり: "doing things like",
};
const FIXED = {
  です: "is, am, are (polite)", だ: "is, am, are", そして: "and then", はい: "yes",
};
// Words the analyser cuts up or the dictionary misreads in these videos: [written, reading, meaning].
const PHRASES = [
  ["スマートフォン", "スマートフォン", "smartphone"],
  ["モーニングルーティーン", "モーニングルーティーン", "morning routine"],
  ["モーニングルーティン", "モーニングルーティン", "morning routine"],
  ["おはようございます", "おはようございます", "good morning (polite)"],
  ["味噌汁", "みそしる", "miso soup"], ["みそ汁", "みそしる", "miso soup"],
  ["歯磨き粉", "はみがきこ", "toothpaste"], ["着がえる", "きがえる", "to change clothes"],
  ["京浜東北線", "けいひんとうほくせん", "Keihin-Tohoku Line, a train line"],
  ["京品東北線", "けいひんとうほくせん", "Keihin-Tohoku Line (misspelled in these subtitles)"],
  ["景品東北線", "けいひんとうほくせん", "Keihin-Tohoku Line (misspelled in these subtitles)"],
  ["山手線", "やまのてせん", "Yamanote Line, a train line in Tokyo"],
  ["スペイン語", "スペインご", "Spanish (language)"],
  ["筑前煮", "ちくぜんに", "chikuzen-ni, simmered chicken and vegetables"],
  ["れんこん", "れんこん", "lotus root"], ["とりにく", "とりにく", "chicken meat"],
  ["からあげ", "からあげ", "fried chicken"], ["さしみ", "さしみ", "sashimi"],
  ["森山", "もりやま", "forests and mountains (two words run together)"],
  ["日韓", "にっかん", "Japan and South Korea"], ["首脳会談", "しゅのうかいだん", "summit meeting"],
  ["総理大臣", "そうりだいじん", "prime minister"],
  ["かもしれない", "かもしれない", "might, may"],
  ["ひらがな", "ひらがな", "hiragana"], ["カタカナ", "カタカナ", "katakana"],
];
const PHRASE = new RegExp(`(${PHRASES.map(([w]) => w).sort((a, b) => b.length - a.length).join("|")})`, "u");
// Better meanings than the dictionary's first, by dictionary form and reading.
const BETTER = {
  "いる|いる": "to be; is doing (after -te)", "ある|ある": "to be, to exist", "すごい|すごい": "amazing, great",
  "間|ま": "between; during", "ところ|ところ": "place; part", "万人|まんにん": "ten thousand people",
  "日|にち": "day of the month; counts days", "月|つき": "month; moon", "起こす|おこす": "to wake up",
  "消す|けす": "to put out (a fire); to turn off", "つく|つく": "to stick to, to be on", "目|め": "eye; marks order, as in second",
  "後|あと": "after", "あと|あと": "after; and also",
  "ない|ない": "not; there is no", "てる|てる": "is doing (short for ている)", "ちゃう|ちゃう": "to end up doing (short for てしまう)",
  "さ|さ": "turns an adjective into a noun, as in 高さ (height)", "ます|ます": "polite verb ending", "もの|もの": "thing",
  "あ|あ": "oh, ah", "いける|いける": "to go well; いけない after と means must", "なー|なー": "…, I wonder; …, isn't it",
  "んで|んで": "and so (casual)", "代|だい": "age group, as in 20代 (twenties)",
};
// Readings the analyser gets wrong in these videos.
const SAID = { "日本人": "にほんじん", "何": "なに", "日本": "にほん", "一日": "いちにち", "昼": "ひる", "方": "ほう", "後": "あと" };
const NAMES = { なおこ: "Naoko, a name", あき子: "Akiko, a name", ゆうた: "Yuta, a name", Yuta: "Yuta, a name" };

const readingFor = (word) => {
  if (SAID[word]) return SAID[word];
  return tokenizer.tokenize(word).map((t) => (HAN.test(t.surface_form) && t.reading ? hira(t.reading) : t.surface_form)).join("");
};

const byKanji = db.prepare("SELECT idseq, ID id FROM Kanji WHERE text = ?");
const byKana = db.prepare("SELECT idseq, ID id FROM Kana WHERE text = ?");
const kanaOf = db.prepare("SELECT text FROM Kana WHERE idseq = ?");
const hasKanji = db.prepare("SELECT 1 FROM Kanji WHERE idseq = ?");
const kanjiTags = db.prepare("SELECT COUNT(*) n FROM KJP WHERE kid = ?");
const kanaTags = db.prepare("SELECT COUNT(*) n FROM KNP WHERE kid = ?");
const senses = db.prepare("SELECT ID id FROM Sense WHERE idseq = ? ORDER BY ID");
const posOf = db.prepare("SELECT text FROM pos WHERE sid = ?");
const miscOf = db.prepare("SELECT text FROM misc WHERE sid = ?");
const glosses = db.prepare("SELECT text FROM SenseGloss WHERE sid = ? AND lang IN ('eng', '') LIMIT 3");

function meaningOf(word, reading, kind) {
  const written = HAN.test(word);
  const rows = (written ? byKanji : byKana).all(word);
  const scored = rows.flatMap(({ idseq, id }) => {
    if (written && !kanaOf.all(idseq).some((k) => hira(k.text) === reading)) return [];
    const sense = senses.all(idseq)[0];
    if (!sense) return [];
    const pos = posOf.all(sense.id).map((p) => p.text).join(" ");
    const usuallyKana = miscOf.all(sense.id).some((m) => /kana alone/.test(m.text));
    let score = (written ? kanjiTags : kanaTags).get(id).n * 10;
    if (!written && (usuallyKana || !hasKanji.get(idseq))) score += 25;
    if (kind && pos.includes(kind)) score += 100;
    return [{ sense, score }];
  }).sort((a, b) => b.score - a.score);
  if (scored.length === 0) return null;
  return glosses.all(scored[0].sense.id).map((g) => g.text).join(", ");
}

const kanjiMeaning = db.prepare(
  "SELECT m.value v FROM character c JOIN rm_group g ON g.cid = c.ID JOIN meaning m ON m.gid = g.ID WHERE c.literal = ? AND m.m_lang = '' LIMIT 2");

/** 食べます + たべます -> [{食, た}, "べます"] */
function partsOf(surface, reading) {
  if (!HAN.test(surface)) return [surface];
  const runs = surface.match(/[\p{Script=Han}々]+|[^\p{Script=Han}々]+/gu);
  const pattern = new RegExp(`^${runs.map((r) => (HAN.test(r) ? "(.+?)" : `(${hira(r).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`)).join("")}$`, "u");
  const found = hira(reading).match(pattern);
  const part = (kanji, kana) => ({ kanji, kana, meaning: kanji.length === 1 ? kanjiMeaning.all(kanji).map((r) => r.v).join(", ") : "" });
  if (!found) return [part(surface, reading)];
  return runs.map((run, i) => (HAN.test(run) ? part(run, found[i + 1]) : run));
}

const inflects = (t) => t.pos === "動詞" || t.pos === "形容詞" || t.pos === "助動詞";

/** Keeps a verb with its endings and a noun with its suffix, so a tap gives the whole word. */
function units(text) {
  const list = [];
  for (const t of tokenizer.tokenize(text)) {
    const unit = list.at(-1);
    const head = unit?.[0];
    const before = unit?.at(-1);
    const joins = head && (
      (inflects(head) && head.pos !== "助動詞" && (
        (t.pos === "助動詞" && !["です", "だろう"].includes(t.basic_form)) ||
        t.pos_detail_1 === "接続助詞" && ["て", "で", "ば", "ちゃ"].includes(t.surface_form) ||
        (t.pos === "動詞" && (t.pos_detail_1 === "非自立" || t.pos_detail_1 === "接尾") && ["て", "で"].includes(before.surface_form)) ||
        (t.pos === "動詞" && t.pos_detail_1 === "接尾")
      )) ||
      (head.basic_form === "です" && t.pos === "助動詞") ||
      (head.basic_form === "ござる" && t.pos === "助動詞") ||
      (head.pos === "名詞" && t.pos === "名詞" && t.pos_detail_1 === "接尾" && JAPANESE.test(t.surface_form))
    );
    if (joins) unit.push(t);
    else list.push([t]);
  }
  return list;
}

function tokensOf(text) {
  const pieces = text.split(PHRASE);
  if (pieces.length > 1) {
    return pieces.flatMap((piece, i) => {
      if (i % 2 === 0) return piece ? tokensOf(piece) : [];
      const [word, reading, meaning] = PHRASES.find(([w]) => w === piece);
      return [{ parts: partsOf(word, reading), meaning, kind: "word", vocab: { word, reading } }];
    });
  }
  const out = [];
  const push = (token) => {
    if (typeof token === "string" && typeof out.at(-1) === "string") out[out.length - 1] += token;
    else out.push(token);
  };
  for (const unit of units(text)) {
    const head = unit[0];
    const surface = unit.map((t) => t.surface_form).join("");
    if (!JAPANESE.test(surface) || head.pos === "記号" || head.pos_detail_1 === "数" && !HAN.test(surface)) {
      push(surface);
      continue;
    }
    const reading = unit.map((t) => (HAN.test(t.surface_form) ? SAID[t.surface_form] ?? (t.reading ? hira(t.reading) : t.surface_form) : t.surface_form)).join("");
    let lemma = head.basic_form && head.basic_form !== "*" ? head.basic_form : head.surface_form;
    // A noun with its suffix is looked up whole, as in 洗濯物.
    if (head.pos === "名詞" && unit.length > 1) lemma = surface;
    // One maker writes "wake up" in kana, which reads as "put".
    if (surface === "おきます" && /アラーム/.test(text)) lemma = "おきる";
    const lemmaReading = lemma === surface ? reading : readingFor(lemma);
    // The analyser reads the particles は and ね together as a verb.
    if (lemma === "はねる") {
      for (const small of ["は", "ね"]) push({ parts: [small], meaning: PARTICLES[small], kind: "particle", vocab: { word: small, reading: small } });
      continue;
    }
    if (surface === "ん" && head.pos === "助動詞") {
      push({ parts: ["ん"], meaning: "not (short for ぬ)", kind: "particle", vocab: { word: "ん", reading: "ん" } });
      continue;
    }
    // の and ん that stand for a thing or an explanation, not the dictionary's "field" or "some".
    const nominal = ["の", "ん"].includes(surface) && head.pos === "名詞" && head.pos_detail_1 === "非自立";
    const particle = nominal ? (surface === "の" ? "the one; turns a phrase into a noun" : "explains or softens (short for の)")
      : head.pos === "助詞" && PARTICLES[surface];
    const kind = head.pos === "動詞" ? "verb" : head.pos === "形容詞" ? "adjective" : head.pos === "副詞" ? "adverb" : head.pos === "名詞" ? "noun" : "";
    let meaning = particle || NAMES[surface] || FIXED[lemma] || BETTER[`${lemma}|${lemmaReading}`] || meaningOf(lemma, lemmaReading, kind);
    if (!meaning && unit.length > 1 && head.pos === "名詞") {
      for (const t of unit) push(...tokensOf(t.surface_form));
      continue;
    }
    if (!meaning && head.pos_detail_1 === "固有名詞") meaning = "a name";
    if (!meaning) {
      push(surface);
      continue;
    }
    push({
      parts: partsOf(surface, reading),
      meaning,
      kind: particle ? "particle" : head.pos_detail_1 === "固有名詞" || NAMES[surface] ? "name" : "word",
      vocab: { word: lemma, reading: lemmaReading },
      ...(lemma !== surface && !particle && { note: `From ${lemma}${lemma === lemmaReading ? "" : ` (${lemmaReading})`}.` }),
    });
  }
  return out;
}

/** 時 after a number is the hour. */
function hours(tokens) {
  return tokens.map((token, i) => {
    const before = tokens[i - 1];
    if (token.vocab?.word !== "時" || typeof before !== "string" || !/[0-9０-９]$/.test(before)) return token;
    return { parts: partsOf("時", "じ"), meaning: "o'clock", kind: "word", vocab: { word: "時", reading: "じ" } };
  });
}

/** Some makers add a second row in kana, or wrap one sentence over two rows. */
function joinRows(text) {
  const rows = text.split("⏎").map((r) => r.trim()).filter(Boolean);
  const kept = rows.filter((row, i) => !(i > 0 && !HAN.test(row) && HAN.test(rows[i - 1]) && hira(readingFor(rows[i - 1])).replace(/[\s　、。]/g, "").slice(0, 3) === hira(row).replace(/[\s　、。]/g, "").slice(0, 3)));
  return kept.join("");
}

const videos = JSON.parse(readFileSync(rawPath, "utf8")).map((video) => {
  const english = new Map(video.en.map(([start, , text]) => [start, text.replaceAll("⏎", " ").trim()]));
  return {
    id: video.id, level: video.level, title: video.title, maker: video.maker, seconds: video.seconds,
    lines: video.ja.map(([start, length, text]) => ({
      start: start / 1000, end: (start + length) / 1000, tokens: hours(tokensOf(joinRows(text))), english: english.get(start) ?? "",
    })),
  };
});
writeFileSync(outPath, JSON.stringify(videos));
for (const v of videos) console.log(v.id, v.level, v.lines.length, "lines");

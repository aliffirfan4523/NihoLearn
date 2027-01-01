import type { Day } from "./schedule";

export interface DailyWord {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  /** A picture to remember the shape by. A memory aid, not the character's real history. */
  hint: string;
  /** Written in kana, with spaces between words. */
  sentence: string;
  translation: string;
  /** How the sentence is read, where it is written with kanji. */
  sentenceReading?: string;
}

const w = (word: string, reading: string, romaji: string, meaning: string, hint: string, sentence: string, translation: string): DailyWord =>
  ({ word, reading, romaji, meaning, hint, sentence, translation });

// Every word is in the N5 list. Sentences need a check by a fluent speaker before launch.
export const DAILY_WORDS: DailyWord[] = [
  w("雨", "あめ", "ame", "rain", "A cloud hangs from the sky, and four drops fall inside it.", "あめが ふって います。", "It is raining."),
  w("山", "やま", "yama", "mountain", "Three peaks, with the tallest in the middle.", "やまに のぼります。", "I climb a mountain."),
  w("猫", "ねこ", "neko", "cat", "An animal on the left, next to a field with grass growing on top. The cat is hiding there.", "ねこが ねて います。", "The cat is sleeping."),
  w("水", "みず", "mizu", "water", "A stream down the middle, with a splash on each side.", "みずを のみます。", "I drink water."),
  w("木", "き", "ki", "tree", "A trunk, with a branch across it and roots spreading below.", "きの したで やすみます。", "I rest under a tree."),
  w("本", "ほん", "hon", "book", "A tree with a line across its trunk. Paper comes from trees.", "ほんを よみます。", "I read a book."),
  w("川", "かわ", "kawa", "river", "Three lines of water, flowing side by side.", "かわで およぎます。", "I swim in the river."),
  w("犬", "いぬ", "inu", "dog", "The shape for big, 大, with a dot for an ear: a big dog.", "いぬと あそびます。", "I play with the dog."),
  w("花", "はな", "hana", "flower", "The two small crosses on top are grass. A flower grows under them.", "きれいな はなですね。", "What a pretty flower."),
  w("魚", "さかな", "sakana", "fish", "A head on top, scales in the middle and four dots for the tail.", "さかなを たべます。", "I eat fish."),
  w("目", "め", "me", "eye", "An eye turned on its side. The two lines mark the iris.", "めが いたいです。", "My eyes hurt."),
  w("口", "くち", "kuchi", "mouth", "A mouth, wide open.", "くちを あけて ください。", "Please open your mouth."),
  w("手", "て", "te", "hand", "Lines for fingers, crossing the line of your arm.", "てを あらいます。", "I wash my hands."),
  w("耳", "みみ", "mimi", "ear", "The outline of an ear, with its folds inside.", "うさぎの みみは ながいです。", "A rabbit's ears are long."),
  w("人", "ひと", "hito", "person", "Two legs, in the middle of a step.", "あの ひとは だれですか。", "Who is that person?"),
  w("車", "くるま", "kuruma", "car", "A cart seen from above: an axle through the middle and a wheel at each end.", "くるまで いきます。", "I go by car."),
  w("駅", "えき", "eki", "station", "A horse stands on the left, waiting where travellers used to change horses.", "えきは どこですか。", "Where is the station?"),
  w("電車", "でんしゃ", "densha", "train", "The first part has rain on top, like a thunderstorm. A car, 車, that runs on lightning.", "でんしゃに のります。", "I get on the train."),
  w("朝", "あさ", "asa", "morning", "The sun, 日, is up on the left, and the moon, 月, is still out on the right.", "あさ、はやく おきます。", "I get up early in the morning."),
  w("空", "そら", "sora", "sky", "A wide roof high above, with a tall frame, 工, holding it up.", "そらが あおいです。", "The sky is blue."),
  w("海", "うみ", "umi", "sea", "Three drops of water on the left. The right side is every, 毎: every drop ends up in the sea.", "うみへ いきます。", "I go to the sea."),
  w("食べる", "たべる", "taberu", "to eat", "A lid on top, over a full bowl of food.", "いっしょに たべましょう。", "Let's eat together."),
  w("飲む", "のむ", "nomu", "to drink", "Food on the left. On the right, someone opens wide to take a sip.", "おちゃを のみます。", "I drink tea."),
  w("見る", "みる", "miru", "to see", "An eye, 目, on two legs, going out to look around.", "えいがを みます。", "I watch a film."),
  w("聞く", "きく", "kiku", "to listen", "An ear, 耳, pressed to the gap in a gate, 門.", "おんがくを ききます。", "I listen to music."),
  w("書く", "かく", "kaku", "to write", "A hand at the top holds a brush, straight up and down.", "てがみを かきます。", "I write a letter."),
  w("行く", "いく", "iku", "to go", "The left and right sides of a crossroads. Which way will you go?", "がっこうへ いきます。", "I go to school."),
  w("休む", "やすむ", "yasumu", "to rest", "A person on the left leans on a tree, 木.", "きょうは やすみます。", "I am taking today off."),
  w("家", "いえ", "ie", "house", "A roof on top, with a family and their animals squeezed in below.", "いえに かえります。", "I go home."),
  w("門", "もん", "mon", "gate", "Two swinging doors, side by side.", "もんを しめて ください。", "Please close the gate."),
  w("傘", "かさ", "kasa", "umbrella", "An open umbrella, with four people keeping dry under it.", "かさを わすれました。", "I forgot my umbrella."),
  w("大きい", "おおきい", "ookii", "big", "A person stretching their arms and legs as wide as they go.", "おおきい いえですね。", "That is a big house."),
  w("小さい", "ちいさい", "chiisai", "small", "Someone with their arms pulled in tight, trying to look small.", "ちいさい いぬです。", "It is a small dog."),
  w("上", "うえ", "ue", "above, on top", "Everything stands above the long line.", "やまの うえは さむいです。", "It is cold on top of the mountain."),
  w("下", "した", "shita", "below, under", "Everything hangs below the long line.", "いすの したに ねこが います。", "There is a cat under the chair."),
  w("電話", "でんわ", "denwa", "telephone", "The same lightning as in 電車, train, next to 話, talk: talking by electricity.", "でんわを かけます。", "I make a phone call."),
  w("明るい", "あかるい", "akarui", "bright", "The sun, 日, and the moon, 月, shining side by side.", "この へやは あかるいです。", "This room is bright."),
  w("東", "ひがし", "higashi", "east", "The sun, 日, comes up behind a tree, 木.", "ひは ひがしから のぼります。", "The sun rises in the east."),
  w("卵", "たまご", "tamago", "egg", "Two halves, each with a dot of yolk.", "たまごを たべます。", "I eat an egg."),
  w("道", "みち", "michi", "road", "The part along the left and bottom is a path, carrying a traveller along.", "この みちを まっすぐ いきます。", "I go straight along this road."),
  w("先生", "せんせい", "sensei", "teacher", "先 is ahead and 生 is life: someone further ahead in life than you.", "せんせいに ききます。", "I ask the teacher."),
  w("鳥", "とり", "tori", "bird", "A crest on top, wing feathers in the middle and four dots for the claws.", "とりが とんで います。", "A bird is flying."),
];

/** The word for this day. It moves past words the learner met on an earlier day. */
export function pickDailyWord<W extends DailyWord>(day: Day, metBefore: ReadonlySet<string>, words: W[] = DAILY_WORDS as W[]): W {
  const start = Math.floor(Date.parse(day) / 86_400_000) % words.length;
  for (let i = 0; i < words.length; i++) {
    const word = words[(start + i) % words.length];
    if (!metBefore.has(word.word)) return word;
  }
  return words[start];
}

export function findDailyWord(word: string): DailyWord | undefined {
  return DAILY_WORDS.find((entry) => entry.word === word);
}

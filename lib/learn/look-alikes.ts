/** Kanji that are mixed up by shape. Only the characters: meanings come from the kanji list itself. */
export const KANJI_LOOK_ALIKES = [
  "日目白自", "人入八", "大犬太天夫", "木本休体", "右石", "土士", "千干十", "午牛半", "間聞問門開閉", "話語読", "持待特",
  "見貝", "力刀", "小少", "矢失知", "王玉主住注", "万方", "手毛", "鳥島", "田由申甲", "末未", "水氷永", "今令", "名各",
  "学字", "書画昼", "売買", "使便", "清晴青静情", "西酒", "若苦右", "旅族", "遠園", "暑署", "先洗", "車東", "雪雲電",
  "問間", "体休", "科料", "緑録", "微徴", "復複腹", "険検験", "識織職", "績積", "観勧歓", "構講購", "倍部", "官宮",
].map((group) => [...group]);

/** The kanji that look like this one, each once. */
export const lookAlikesOf = (character: string) => [...new Set(KANJI_LOOK_ALIKES.filter((group) => group.includes(character)).flat())].filter((c) => c !== character);

export const HAS_LOOK_ALIKE = [...new Set(KANJI_LOOK_ALIKES.flat())];

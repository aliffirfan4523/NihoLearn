export interface Card {
  text: string;
  reading: string;
  meaning: string;
}

// A tab or a line break would split a card, and a quote would start a quoted field.
const field = (value: string) => value.replace(/[\t\r\n]+/g, " ").replace(/"/g, "'").trim();

/** A text file Anki imports as it stands: the header lines tell it how the columns are laid out. */
export function ankiFile(cards: Card[]): string {
  const lines = cards.map(({ text, reading, meaning }) => {
    const first = field(text);
    // Anki skips a line that starts with #.
    return [first.startsWith("#") ? ` ${first}` : first, field(reading), field(meaning)].join("\t");
  });
  return ["#separator:tab", "#html:false", "#columns:Word\tReading\tMeaning", ...lines].join("\n") + "\n";
}

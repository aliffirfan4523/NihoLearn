import { describe, expect, it } from "vitest";
import { ankiFile } from "./anki";

describe("the words file for Anki", () => {
  it("has a header and one line for each word, safe from stray tabs and line breaks", () => {
    expect(ankiFile([{ text: "水", reading: "みず", meaning: "water\tcold\nfresh" }])).toBe(
      "#separator:tab\n#html:false\n#columns:Word\tReading\tMeaning\n水\tみず\twater cold fresh\n",
    );
  });

  it("never lets a line be read as a header or a quoted field", () => {
    expect(ankiFile([{ text: "#", reading: "", meaning: '"hash"' }]).split("\n")[3]).toBe(" #\t\t'hash'");
  });
});

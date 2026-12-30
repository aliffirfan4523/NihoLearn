import { describe, expect, it } from "vitest";
import { noteCorner, type Held } from "@/lib/street/note-place";

// The corner of a 940 px wide street: the buttons, the map, the purse row and the music switch.
const corner: Held[] = [
  { left: 527, top: 10, right: 712, bottom: 58, corner: "right" },
  { left: 769, top: 10, right: 930, bottom: 45, corner: "right" },
  { left: 720, top: 51, right: 930, bottom: 97, corner: "right" },
  { left: 882, top: 109, right: 930, bottom: 156, corner: "right" },
];
const note = { width: 303, height: 162, box: 940 };

describe("noteCorner", () => {
  it("stays over someone when nothing is in the way", () => {
    expect(noteCorner({ ...note, wanted: 200, top: 60, lowest: 90, held: corner })).toEqual({ left: 200, top: 60 });
  });

  it("slides down under the corner to stay over someone at the right end", () => {
    expect(noteCorner({ ...note, wanted: 614, top: 130, lowest: 220, held: corner })).toEqual({ left: 614, top: 164 });
  });

  it("goes only as far aside as what is level with it asks, not past the whole corner", () => {
    // No room to slide: only the music switch is at this height.
    expect(noteCorner({ ...note, wanted: 614, top: 130, lowest: 130, held: corner })).toEqual({ left: 569, top: 130 });
  });

  it("keeps clear of what holds the left corner", () => {
    expect(noteCorner({ ...note, wanted: 10, top: 60, lowest: 60, held: [{ left: 10, top: 50, right: 190, bottom: 120, corner: "left" }] })).toEqual({ left: 204, top: 60 });
  });

  it("keeps left of a row of buttons that reaches past the middle", () => {
    const row: Held[] = [{ left: 330, top: 12, right: 378, bottom: 56, corner: "right" }, { left: 620, top: 57, right: 780, bottom: 101, corner: "right" }];
    expect(noteCorner({ wanted: 500, top: 10, lowest: 10, width: 300, height: 90, box: 793, held: row })).toEqual({ left: 20, top: 10 });
  });

  it("gives up its margin on a narrow phone before it covers more of the box on the left", () => {
    const job: Held[] = [{ left: 12, top: 124, right: 202, bottom: 290, corner: "left" }];
    expect(noteCorner({ wanted: 90, top: 200, lowest: 200, width: 196, height: 127, box: 390, held: job })).toEqual({ left: 190, top: 200 });
  });

  it("stays inside a narrow screen", () => {
    expect(noteCorner({ wanted: 200, top: 10, lowest: 10, width: 300, height: 100, box: 390, held: [] })).toEqual({ left: 80, top: 10 });
  });
});

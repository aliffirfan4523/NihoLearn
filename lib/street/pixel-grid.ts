/** A small grid of coloured squares, turned into a few SVG paths. */

type Cell = string | null;

/** One coloured path covering every square of that colour. */
export type PixelLayer = { fill: string; d: string };

export class PixelGrid {
  readonly cells: Cell[][];

  constructor(readonly width: number, readonly height: number) {
    this.cells = Array.from({ length: height }, () => Array<Cell>(width).fill(null));
  }

  rect(x: number, y: number, w: number, h: number, colour: string) {
    for (let j = Math.max(0, y); j < Math.min(this.height, y + h); j++) {
      for (let i = Math.max(0, x); i < Math.min(this.width, x + w); i++) this.cells[j][i] = colour;
    }
    return this;
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, colour: string) {
    for (let j = 0; j < this.height; j++) {
      for (let i = 0; i < this.width; i++) {
        if (((i + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cy) / ry) ** 2 <= 1) this.cells[j][i] = colour;
      }
    }
    return this;
  }

  /** Rows of letters, each letter a colour from `key`. Anything else is left as it was. */
  art(x: number, y: number, rows: string[], key: Record<string, string>) {
    rows.forEach((row, j) => [...row].forEach((c, i) => key[c] && this.rect(x + i, y + j, 1, 1, key[c])));
    return this;
  }

  /** Draws a line of `colour` around everything drawn so far. */
  outline(colour: string) {
    const drawn = this.cells.map((row) => row.map(Boolean));
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (!drawn[y][x] && (drawn[y][x - 1] || drawn[y][x + 1] || drawn[y - 1]?.[x] || drawn[y + 1]?.[x])) this.cells[y][x] = colour;
      }
    }
    return this;
  }

  isEmpty(x: number, y: number) {
    return this.cells[y]?.[x] == null;
  }

  touchesEmpty(x: number, y: number) {
    return this.isEmpty(x + 1, y) || this.isEmpty(x - 1, y) || this.isEmpty(x, y + 1) || this.isEmpty(x, y - 1);
  }

  /** Merges neighbouring squares of one colour into rectangles, to keep the SVG small. */
  layers(recolour: (colour: string, x: number, y: number) => string = (c) => c): PixelLayer[] {
    const colours = this.cells.map((row, y) => row.map((c, x) => (c ? recolour(c, x, y) : null)));
    const byColour = new Map<string, string>();
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const colour = colours[y][x];
        if (!colour) continue;
        let w = 1;
        while (colours[y][x + w] === colour) w++;
        let h = 1;
        const rowMatches = (row: Cell[] | undefined) => row?.slice(x, x + w).every((c) => c === colour) ?? false;
        while (rowMatches(colours[y + h])) h++;
        for (let j = y; j < y + h; j++) colours[j].fill(null, x, x + w);
        byColour.set(colour, `${byColour.get(colour) ?? ""}M${x} ${y}h${w}v${h}h-${w}z`);
      }
    }
    return Array.from(byColour, ([fill, d]) => ({ fill, d }));
  }
}

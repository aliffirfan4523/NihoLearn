// Makes the Romaji and Meaning settings count in lists and pop-up notes too, not only in the talk box.

const MORA = /^(?:(?:ky|gy|sh|sy|ch|ty|ts|ny|hy|by|py|my|ry|jy|dz|[kgsztdnhbpmyrwjfv])?[aiueo]|n(?![aiueoy])|([kstpcgzdbj])(?=\1)|t(?=ch))+$/;
const romajiWord = (w: string) => !w || /^[0-9A-Z¥]+$/.test(w) || MORA.test(w.toLowerCase().replace(/['_-]/g, ""));
const isRomaji = (s: string) => /[a-z]/i.test(s) && s.replace(/[^A-Za-z0-9¥' _-]+/g, " ").split(" ").every(romajiWord);
const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;

/** A row's second line, "romaji, meaning" or "romaji / meaning", with the switched-off part left out. */
export function second(sub: string, romaji: boolean, english: boolean): string {
  if (romaji && english) return sub;
  const parts = sub.split(/(, | \/ )/);
  let n = 0;
  while (n < parts.length && isRomaji(parts[n])) n += 2;
  const reading = parts.slice(0, Math.max(0, n - 1)).join("");
  const meaning = parts.slice(n).join("");
  return [romaji ? reading : "", english ? meaning : ""].filter(Boolean).join(", ");
}

/** A short note that says something in Japanese and then explains it: "やけました！ (They are ready.)" */
export function note(text: string, romaji: boolean, english: boolean): string {
  if ((romaji && english) || !JAPANESE.test(text)) return text;
  return text
    .replace(/\s*\(([^()]*)\)/g, (all, inside: string) => (JAPANESE.test(inside) || (isRomaji(inside) ? romaji : english) ? all : ""))
    .replace(/([\u3040-\u30ff\u4e00-\u9fff。！？])\s+([A-Z][a-z][^\u3040-\u30ff\u4e00-\u9fff]*)$/, (all, end: string, rest: string) => ((isRomaji(rest) ? romaji : english) ? all : end));
}

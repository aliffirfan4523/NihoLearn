// Friend codes: eight letters and digits, without the ones that look alike (0 O, 1 I L).
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 8;

export function newCode(): string {
  // Bytes past the last whole run of the letters are thrown away, so every letter is as likely.
  const fair = 256 - (256 % LETTERS.length);
  let code = "";
  while (code.length < CODE_LENGTH) {
    for (const byte of crypto.getRandomValues(new Uint8Array(CODE_LENGTH))) {
      if (byte < fair && code.length < CODE_LENGTH) code += LETTERS[byte % LETTERS.length];
    }
  }
  return code;
}

/** A code as typed or pasted, or null when it cannot be one. */
export function cleanCode(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 40) return null;
  const code = value.toUpperCase().replace(/[\s-]/g, "");
  return code.length === CODE_LENGTH && [...code].every((c) => LETTERS.includes(c)) ? code : null;
}

export const showCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

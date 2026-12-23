/** The browser's speech recognition, which TypeScript has no types for. Firefox has none. */

export interface Recognition {
  lang: string;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function recognition(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const found = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return found.SpeechRecognition ?? found.webkitSpeechRecognition ?? null;
}

/** What to tell the learner when the browser gives up. Tapping a reply always works. */
export function troubleOf(error: string): string {
  if (error === "not-allowed") return "The microphone is blocked. Allow it for this site in your browser, or tap a reply.";
  if (error === "no-speech" || error === "aborted") return "I did not hear anything. Try again, or tap a reply.";
  if (error === "audio-capture") return "No microphone was found. Tap a reply.";
  return "Speaking does not work here just now. Tap a reply.";
}

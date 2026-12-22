import type { GrammarPoint, JLPTLevel } from "@/types";

/** Builds one lesson. Each example is "Japanese|reading|English". */
export const lesson = (level: JLPTLevel) =>
  (id: string, title: string, meaning: string, structure: string, examples: string[], spoken?: string): GrammarPoint => ({
    id: `${level.toLowerCase()}_${id}`,
    level,
    title,
    meaning,
    structure,
    examples: examples.map((example) => {
      const [japanese, reading, english] = example.split("|");
      return { japanese, reading, english };
    }),
    spoken,
  });

import type { JlptLevelSlug } from "@/lib/routes";
import type { GrammarPoint } from "@/types";
import { n1Points } from "./n1";
import { n2Points } from "./n2";
import { n3Points } from "./n3";
import { n4Points } from "./n4";
import { n5Points } from "./n5";

/** Every grammar lesson, by level. */
export const grammarByLevel: Record<JlptLevelSlug, GrammarPoint[]> = { n5: n5Points, n4: n4Points, n3: n3Points, n2: n2Points, n1: n1Points };

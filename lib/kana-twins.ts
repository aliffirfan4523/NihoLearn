// じ and ぢ are both "ji", ず and づ both "zu". Asked to write one, a learner has to be told which.
const MADE_FROM: Record<string, string> = { じ: "し", ぢ: "ち", ず: "す", づ: "つ", ジ: "シ", ヂ: "チ", ズ: "ス", ヅ: "ツ" };

/** ", the one made from し" for a letter whose sound it shares, and nothing for the rest. */
export const whichOne = (character: string) => (MADE_FROM[character] ? `, the one made from ${MADE_FROM[character]}` : "");

// Turns a suggestion from anyone, signed in or not, into an issue on the public GitHub repository.
// The token is a fine-grained one that may only read and write issues there, and never leaves the server.

const REPOSITORY = "aliffirfan4523/NihoLearn";
const LABEL = "suggestion";

/** Across everybody, counted from the issues themselves, so it holds however many servers are running. */
export const PER_HOUR = 10;
export const PER_DAY = 30;
/** For one visitor, counted in this server's memory: a first brake, not a guarantee. */
export const PER_VISITOR_HOUR = 3;

const HOUR = 60 * 60 * 1000;

export function suggestionsOpen() {
  return Boolean(process.env.GITHUB_ISSUES_TOKEN);
}

/**
 * The visitor's words go inside a code block, where GitHub sends no @mention notifications and shows
 * no links or pictures. The fence is longer than any run of backticks in the text, so it can't be closed early.
 */
export function formatIssue(text: string) {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(Math.max(3, longest + 1));
  const line = text.split("\n", 1)[0].replace(/\s+/g, " ").trim();
  const letters = Array.from(line);
  return {
    title: `Suggestion: ${letters.length > 60 ? `${letters.slice(0, 60).join("").trim()}…` : line}`,
    body: `Sent from the suggestion box on NihoLearn.\n\n${fence}text\n${text}\n${fence}\n`,
    labels: [LABEL],
  };
}

const visitors = new Map<string, number[]>();

/** Takes one of this visitor's places for the hour. False when there are none left. */
export function takeTurn(visitor: string, now = Date.now()) {
  if (visitors.size > 5000) visitors.clear();
  const recent = (visitors.get(visitor) ?? []).filter((at) => now - at < HOUR);
  if (recent.length >= PER_VISITOR_HOUR) return false;
  visitors.set(visitor, [...recent, now]);
  return true;
}

function giveBack(visitor: string) {
  visitors.get(visitor)?.pop();
}

export function tooMany(createdAt: string[], now = Date.now()) {
  const ages = createdAt.map((at) => now - Date.parse(at));
  return ages.filter((age) => age < HOUR).length >= PER_HOUR || ages.filter((age) => age < 24 * HOUR).length >= PER_DAY;
}

export function github(path: string, init?: RequestInit) {
  const base = process.env.GITHUB_API_URL || "https://api.github.com";
  return fetch(`${base}/repos/${REPOSITORY}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_ISSUES_TOKEN}`,
      "User-Agent": "NihoLearn",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
}

export type Sent = { ok: true; url: string } | { ok: false; reason: "busy" | "failed" };

export async function sendSuggestion(text: string, visitor: string): Promise<Sent> {
  if (!takeTurn(visitor)) return { ok: false, reason: "busy" };
  try {
    // Newest first, and no more than we need to see whether today is full.
    const recent = await github(`/issues?labels=${LABEL}&state=all&sort=created&direction=desc&per_page=${PER_DAY}`);
    if (!recent.ok) throw new Error(`GitHub answered ${recent.status} when listing issues`);
    const issues = (await recent.json()) as { created_at: string }[];
    if (tooMany(issues.map((issue) => issue.created_at))) {
      giveBack(visitor);
      return { ok: false, reason: "busy" };
    }
    const made = await github("/issues", { method: "POST", body: JSON.stringify(formatIssue(text)) });
    if (!made.ok) throw new Error(`GitHub answered ${made.status} when making an issue`);
    const issue = (await made.json()) as { html_url: string };
    return { ok: true, url: issue.html_url };
  } catch (error) {
    console.error("Suggestion not sent:", error instanceof Error ? error.message : error);
    giveBack(visitor);
    return { ok: false, reason: "failed" };
  }
}

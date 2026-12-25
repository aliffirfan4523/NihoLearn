// What the owner's admin page shows. Read only, and counts rather than people: no names or emails.
import { prisma } from "@/lib/db";
import { stories } from "@/lib/stories/stories";
import { github, suggestionsOpen } from "@/lib/suggest/server";
import { fillDays, startOfDay } from "./days";

export const DAYS = 14;

export async function getLearners() {
  const since = (ago: number) => ({ createdAt: { gte: startOfDay(ago) } });
  const [total, joinedToday, week, month, active, friendships, publicProfiles, reminders] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: since(0) }),
    prisma.user.count({ where: since(6) }),
    prisma.user.count({ where: since(29) }),
    Promise.all([0, 6, 29].map((ago) => activeSince(startOfDay(ago)))),
    optional(prisma.friendship.count({ where: { accepted: true } })),
    optional(prisma.socialProfile.count({ where: { isPublic: true } })),
    optional(prisma.pushSubscription.count()),
  ]);
  const [today, activeWeek, activeMonth] = active;
  return { total, joinedToday, week, month, today, activeWeek, activeMonth, friendships, publicProfiles, reminders };
}

/** Learners who answered something or studied since then. */
async function activeSince(from: Date) {
  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    SELECT count(*)::int AS count FROM (
      SELECT "userId" FROM "Answer" WHERE "createdAt" >= ${from}
      UNION
      SELECT "userId" FROM "StudySession" WHERE "date" >= ${from}
    ) AS active`;
  return row.count;
}

/** A table that has not been added yet counts as unknown, not as an error. */
async function optional(count: Promise<number>) {
  try {
    return await count;
  } catch (error) {
    if ((error as { code?: string }).code === "P2021") return null;
    throw error;
  }
}

/** Right and wrong answers for each of the last days, oldest first. */
export async function getActivity() {
  const from = startOfDay(DAYS - 1);
  const rows = await prisma.$queryRaw<{ day: string; right: number; wrong: number }[]>`
    SELECT to_char("createdAt" + interval '8 hours', 'YYYY-MM-DD') AS day,
      count(*) FILTER (WHERE correct)::int AS "right",
      count(*) FILTER (WHERE NOT correct)::int AS wrong
    FROM "Answer" WHERE "createdAt" >= ${from} GROUP BY 1`;
  const right = fillDays(rows.map((r) => ({ day: r.day, count: r.right })), DAYS);
  const wrong = fillDays(rows.map((r) => ({ day: r.day, count: r.wrong })), DAYS);
  const days = right.map((d, i) => ({ day: d.day, right: d.count, wrong: wrong[i].count }));
  const total = days.reduce((sum, d) => sum + d.right + d.wrong, 0);
  return { days, total, right: days.reduce((sum, d) => sum + d.right, 0) };
}

export interface HardSpot {
  key: string;
  kind: string;
  label: string;
  wrong: number;
  asked: number;
  /** The most common thing that went wrong when writing, if any. */
  mistake: string | null;
}

/** The letters, words and kanji answered wrong most often, by everybody, all time. */
export async function getHardSpots(limit = 10): Promise<HardSpot[]> {
  const rows = await prisma.$queryRaw<{ kind: string; itemId: string; wrong: number; asked: number; mistake: string | null }[]>`
    SELECT kind, "itemId",
      count(*) FILTER (WHERE NOT correct)::int AS wrong,
      count(*)::int AS asked,
      mode() WITHIN GROUP (ORDER BY mistake) AS mistake
    FROM "Answer"
    GROUP BY kind, "itemId"
    HAVING count(*) FILTER (WHERE NOT correct) > 0
    ORDER BY wrong DESC, asked ASC, "itemId"
    LIMIT ${limit}`;
  const ids = (kind: string) => rows.filter((row) => row.kind === kind).map((row) => row.itemId);
  const [kana, words] = await Promise.all([
    prisma.kana.findMany({ where: { id: { in: ids("kana") } }, select: { id: true, character: true } }),
    prisma.vocabulary.findMany({ where: { id: { in: ids("word") } }, select: { id: true, word: true } }),
  ]);
  const names = new Map<string, string>([...kana.map((k) => [`kana ${k.id}`, k.character] as const), ...words.map((w) => [`word ${w.id}`, w.word] as const)]);
  return rows.map(({ itemId, ...row }) => ({
    ...row,
    key: `${row.kind} ${itemId}`,
    // Words from a story or video have no list entry: their id ends with the word itself.
    label: names.get(`${row.kind} ${itemId}`) ?? itemId.split(":").pop()!.split("|")[0],
  }));
}

export interface Suggestion {
  url: string;
  title: string;
  text: string;
  open: boolean;
  sentAt: string;
}

export type Suggestions = { ok: true; list: Suggestion[] } | { ok: false; reason: "closed" | "failed" };

export async function getSuggestions(): Promise<Suggestions> {
  if (!suggestionsOpen()) return { ok: false, reason: "closed" };
  try {
    const answer = await github("/issues?labels=suggestion&state=all&sort=created&direction=desc&per_page=30");
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
    const issues = (await answer.json()) as { html_url: string; title: string; body: string | null; state?: string; created_at: string }[];
    return {
      ok: true,
      list: issues.map((issue) => ({
        url: issue.html_url,
        title: issue.title.replace(/^Suggestion: /, ""),
        text: wordsIn(issue.body ?? ""),
        open: issue.state !== "closed",
        sentAt: issue.created_at,
      })),
    };
  } catch (error) {
    console.error("Suggestions not read:", error instanceof Error ? error.message : error);
    return { ok: false, reason: "failed" };
  }
}

/** The sender's own words: what formatIssue put inside the code block. */
export function wordsIn(body: string) {
  return /(`{3,})text\r?\n([\s\S]*?)\r?\n\1/.exec(body)?.[2] ?? body.trim();
}

export async function getContent() {
  const [words, kanji, videos] = await Promise.all([
    prisma.vocabulary.groupBy({ by: ["level"], _count: true }),
    prisma.kanji.groupBy({ by: ["jlpt"], _count: true }),
    optionalVideos(),
  ]);
  const levels = ["N5", "N4", "N3", "N2", "N1"].map((level) => ({
    level,
    words: words.find((row) => row.level === level)?._count ?? 0,
    kanji: kanji.find((row) => row.jlpt === level)?._count ?? 0,
    stories: stories.filter((story) => story.level === level).length,
    videos: videos.filter((video) => video.level === level).length,
  }));
  return { levels, videos, stories: stories.length, unchecked: stories.filter((story) => !story.checkedBy) };
}

async function optionalVideos() {
  try {
    return await prisma.video.findMany({ select: { id: true, level: true, title: true, maker: true }, orderBy: [{ level: "desc" }, { title: "asc" }] });
  } catch (error) {
    if ((error as { code?: string }).code === "P2021") return [];
    throw error;
  }
}

// Friends and shared profiles. Server only. Every function takes the signed-in learner's own id,
// and nothing here returns an email address or another learner's id.
import { Prisma, type User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { cleanName, LONGEST_NAME, readPicture, type PictureId } from "@/lib/profile/pictures";
import { getProfile } from "@/lib/profile/server";
import type { Clock } from "@/lib/reviews/server";
import { getStanding } from "@/lib/town25-save-server";
import { newCode } from "./code";

export const MOST_FRIENDS = 100;
export const MOST_REQUESTS = 30;

/** The tables may not be there yet. Then friends are off, and the rest of the app carries on. */
export const noTable = (error: unknown) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";
const taken = (error: unknown) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

/** What other learners see of a name. */
export const shownName = (name: string | null) => cleanName(name) ?? (name?.trim().slice(0, LONGEST_NAME) || "A learner");

export interface Person {
  /** The friendship, not the person. */
  id: string;
  name: string;
  picture: PictureId;
}

const person = (id: string, user: Pick<User, "name" | "avatarUrl">): Person => ({ id, name: shownName(user.name), picture: readPicture(user.avatarUrl) });
const face = { select: { name: true, avatarUrl: true } } as const;

/** The learner's code and sharing choice, made the first time they are asked for. */
export async function getSharing(userId: string) {
  const found = await prisma.socialProfile.findUnique({ where: { userId } });
  if (found) return found;
  await prisma.socialProfile.createMany({ data: { userId, code: newCode() }, skipDuplicates: true });
  return prisma.socialProfile.findUniqueOrThrow({ where: { userId } });
}

export async function setSharing(userId: string, change: { isPublic?: boolean; code?: string }) {
  await getSharing(userId);
  return prisma.socialProfile.update({ where: { userId }, data: change });
}

export async function getFriends(userId: string) {
  const rows = await prisma.friendship.findMany({
    where: { OR: [{ fromId: userId }, { toId: userId }] },
    orderBy: { createdAt: "desc" },
    include: { from: face, to: face },
  });
  const other = (row: (typeof rows)[number]) => person(row.id, row.fromId === userId ? row.to : row.from);
  return {
    friends: rows.filter((row) => row.accepted).map(other),
    asking: rows.filter((row) => !row.accepted && row.toId === userId).map(other),
    waiting: rows.filter((row) => !row.accepted && row.fromId === userId).map(other),
  };
}

/** For the profile page: how many friends, and how many are asking. Null while friends are off. */
export async function countFriends(userId: string) {
  try {
    const [friends, asking] = await Promise.all([
      prisma.friendship.count({ where: { accepted: true, OR: [{ fromId: userId }, { toId: userId }] } }),
      prisma.friendship.count({ where: { accepted: false, toId: userId } }),
    ]);
    return { friends, asking };
  } catch (error) {
    // The profile works without it, so it never keeps the page from opening.
    if (!noTable(error)) console.error("Could not count friends:", error);
    return null;
  }
}

export type Asked =
  | { ok: true; name: string; friends: boolean }
  | { ok: false; reason: "unknown" | "self" | "already" | "waiting" | "full" };

/** Asks the owner of a code to be friends. Accepts at once when they had already asked. */
export async function askFriend(userId: string, code: string): Promise<Asked> {
  const found = await prisma.socialProfile.findUnique({ where: { code }, include: { user: face } });
  if (!found) return { ok: false, reason: "unknown" };
  if (found.userId === userId) return { ok: false, reason: "self" };
  const name = shownName(found.user.name);
  const both = { OR: [{ fromId: userId, toId: found.userId }, { fromId: found.userId, toId: userId }] };

  const answer = async (): Promise<Asked | null> => {
    const row = await prisma.friendship.findFirst({ where: both });
    if (!row) return null;
    if (row.accepted) return { ok: false, reason: "already" };
    if (row.fromId === userId) return { ok: false, reason: "waiting" };
    return (await acceptFriend(userId, row.id)) ? { ok: true, name, friends: true } : { ok: false, reason: "full" };
  };
  const before = await answer();
  if (before) return before;

  const [friends, requests] = await Promise.all([
    countOf(userId),
    prisma.friendship.count({ where: { fromId: userId, accepted: false } }),
  ]);
  if (friends >= MOST_FRIENDS || requests >= MOST_REQUESTS) return { ok: false, reason: "full" };
  try {
    await prisma.friendship.create({ data: { fromId: userId, toId: found.userId } });
  } catch (error) {
    // Both asked at the same moment.
    const after = taken(error) ? await answer() : null;
    if (!after) throw error;
    return after;
  }
  return { ok: true, name, friends: false };
}

const countOf = (userId: string) => prisma.friendship.count({ where: { accepted: true, OR: [{ fromId: userId }, { toId: userId }] } });

/** Only the one who was asked can accept. */
export async function acceptFriend(userId: string, id: string): Promise<boolean> {
  if ((await countOf(userId)) >= MOST_FRIENDS) return false;
  const { count } = await prisma.friendship.updateMany({ where: { id, toId: userId }, data: { accepted: true } });
  return count > 0;
}

/** Declines, takes back or removes. Either of the two can. */
export async function removeFriend(userId: string, id: string): Promise<boolean> {
  const { count } = await prisma.friendship.deleteMany({ where: { id, OR: [{ fromId: userId }, { toId: userId }] } });
  return count > 0;
}

/**
 * Everything another learner may see, and nothing else: no email, money, answers,
 * accuracy, handwriting or calendar. Pick fields one by one, never spread.
 */
export async function getShared(userId: string, clock: Clock) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const [{ joined, stage, currentRun, totals, badges }, town] = await Promise.all([getProfile(user, clock), getStanding(userId)]);
  return {
    name: shownName(user.name),
    picture: readPicture(user.avatarUrl),
    joined,
    stage: stage && { number: stage.number, title: stage.title },
    numbers: {
      currentRun,
      longestRun: totals.longestRun,
      days: totals.days,
      letters: totals.hiragana + totals.katakana,
      words: totals.words,
      kanji: totals.kanji,
    },
    badges: badges.filter((badge) => badge.earned),
    home: town?.home ?? {},
  };
}

export type Shared = Awaited<ReturnType<typeof getShared>>;

/** A friend's profile, or null when this friendship is not the learner's or was never accepted. */
export async function getFriend(userId: string, id: string, clock: Clock) {
  const row = await prisma.friendship.findFirst({ where: { id, accepted: true, OR: [{ fromId: userId }, { toId: userId }] } });
  return row && getShared(row.fromId === userId ? row.toId : row.fromId, clock);
}

/** The profile behind a link, only while its owner has it turned on. */
export async function getPublic(code: string, clock: Clock) {
  try {
    const found = await prisma.socialProfile.findUnique({ where: { code } });
    return found?.isPublic ? await getShared(found.userId, clock) : null;
  } catch (error) {
    if (noTable(error)) return null;
    throw error;
  }
}

/** For the data download. Friends by name only: their details are theirs. */
export async function exportSocial(userId: string) {
  try {
    const [sharing, { friends, asking, waiting }] = await Promise.all([
      prisma.socialProfile.findUnique({ where: { userId }, select: { code: true, isPublic: true } }),
      getFriends(userId),
    ]);
    return { sharing, friends: friends.map((f) => f.name), askingYou: asking.map((f) => f.name), youAsked: waiting.map((f) => f.name) };
  } catch (error) {
    if (noTable(error)) return null;
    throw error;
  }
}

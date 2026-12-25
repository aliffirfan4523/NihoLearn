import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { TownSave } from "@/lib/street/save";
import { getTownSave } from "@/lib/street/save-server";
import { carry, CARRIED, standing } from "@/lib/town25-carry";
import { cleanTown25, NEW_SAVE, type Kept, type Town25Save } from "@/lib/town25-save";

/** The table may not be there yet. Then the save stays in the learner's browser. */
const noTable = (error: unknown) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";

/** What the account holds, or null when nothing can be stored. */
export async function getTown25Save(userId: string): Promise<Kept | null> {
  try {
    const row = await prisma.town25Save.findUnique({ where: { userId } });
    if (!row) return { rev: 0, save: NEW_SAVE };
    return { rev: row.rev, save: cleanTown25(row.data) ?? NEW_SAVE };
  } catch (error) {
    if (noTable(error)) return null;
    throw error;
  }
}

/** Stores `save` only if the account still holds `rev`. Otherwise answers with what it holds, to be joined first. */
export async function putTown25Save(userId: string, rev: number, save: Town25Save): Promise<(Kept & { stored: boolean }) | null> {
  const data = save as unknown as Prisma.InputJsonValue;
  try {
    const { count } = rev
      ? await prisma.town25Save.updateMany({ where: { userId, rev }, data: { rev: rev + 1, data } })
      : await prisma.town25Save.createMany({ data: { userId, rev: 1, data }, skipDuplicates: true });
    if (count > 0) return { stored: true, rev: rev + 1, save };
    const now = await getTown25Save(userId);
    return now && { stored: false, ...now };
  } catch (error) {
    if (noTable(error)) return null;
    throw error;
  }
}

/**
 * The account's copy for the town, with the usual street's progress copied into it the first time there is any.
 * The street's own save is left as it is.
 */
export async function openTown25Save(userId: string): Promise<Kept | null> {
  const kept = await getTown25Save(userId);
  if (!kept || kept.save.flags[CARRIED]) return kept;
  const street = await getTownSave(userId);
  if (!street?.rev) return kept;
  const stored = await putTown25Save(userId, kept.rev, carry(street, kept.save));
  return stored && { rev: stored.rev, save: stored.save };
}

/** How the learner stands on both streets together, for the profile and for friends. */
export async function getStanding(userId: string): Promise<TownSave | null> {
  const [street, rows] = await Promise.all([
    getTownSave(userId),
    Promise.all([
      prisma.town25Save.findUnique({ where: { userId } }),
      prisma.townSave.findUnique({ where: { userId }, select: { updatedAt: true } }),
    ]).catch((error) => {
      // Neither page depends on it, so it never keeps one from opening.
      if (!noTable(error)) console.error("Could not read the new town's save:", error);
      return null;
    }),
  ]);
  const [town, old] = rows ?? [null, null];
  return standing(street, town && cleanTown25(town.data), !!town && (!old || town.updatedAt > old.updatedAt));
}

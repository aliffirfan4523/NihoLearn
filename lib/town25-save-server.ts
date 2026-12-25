import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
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

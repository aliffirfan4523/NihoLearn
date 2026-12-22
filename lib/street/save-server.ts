import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { cleanSave, type TownSave } from "@/lib/street/save";

/** The table may not be there yet. Then the save stays in the learner's browser. */
const noTable = (error: unknown) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";

export async function getTownSave(userId: string): Promise<TownSave | null> {
  try {
    return cleanSave((await prisma.townSave.findUnique({ where: { userId } }))?.data);
  } catch (error) {
    // The street works without it, so it never keeps the page from opening.
    if (!noTable(error)) console.error("Could not read the town save:", error);
    return null;
  }
}

/** Stores a newer save. Returns what is stored afterwards, which is another device's copy if that is newer, or null when nothing can be stored. */
export async function putTownSave(userId: string, save: TownSave): Promise<TownSave | null> {
  const data = save as unknown as Prisma.InputJsonValue;
  try {
    const { count } = await prisma.townSave.updateMany({ where: { userId, rev: { lt: save.rev } }, data: { rev: save.rev, data } });
    if (count > 0) return save;
    const { count: made } = await prisma.townSave.createMany({ data: { userId, rev: save.rev, data }, skipDuplicates: true });
    return made > 0 ? save : await getTownSave(userId);
  } catch (error) {
    if (noTable(error)) return null;
    throw error;
  }
}

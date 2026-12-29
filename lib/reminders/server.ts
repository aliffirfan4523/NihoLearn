import { generateVAPIDKeys, sendNotification } from "web-push";
import { prisma } from "@/lib/db";
import { dayStart } from "@/lib/reviews/schedule";
import { isPushEndpoint, isTimeToRemind, localTime, reminderText } from "@/lib/reminders/rules";

const SUBJECT = "https://niholearn.chiai.my";

/** The site's key pair. Made once and kept in the database, so there is nothing to set up by hand. */
export async function pushKeys() {
  const kept = await prisma.pushKey.findUnique({ where: { id: 1 } });
  if (kept) return kept;
  const made = generateVAPIDKeys();
  // Two requests may get here together. The first one wins.
  await prisma.pushKey.createMany({ data: { id: 1, ...made }, skipDuplicates: true });
  return prisma.pushKey.findUniqueOrThrow({ where: { id: 1 } });
}

type Device = { endpoint: string; p256dh: string; auth: string };

/** True when the push service took it. A device that is gone is forgotten. */
export async function send(device: Device, message: { title: string; body: string; url: string }) {
  if (!isPushEndpoint(device.endpoint)) return false;
  const { publicKey, privateKey } = await pushKeys();
  try {
    await sendNotification({ endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } }, JSON.stringify(message), {
      vapidDetails: { subject: SUBJECT, publicKey, privateKey },
      TTL: 4 * 60 * 60, // A reminder that could not arrive for hours is not worth waking anyone for.
      timeout: 10_000,
    });
    return true;
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) await prisma.pushSubscription.deleteMany({ where: { endpoint: device.endpoint } });
    else console.error("A reminder could not be sent:", status ?? error);
    return false;
  }
}

export function dueCount(userId: string, now: Date) {
  return prisma.reviewItem.count({ where: { userId, kind: { in: ["kana", "word", "kanji"] }, dueAt: { lte: now } } });
}

/** Sends every reminder whose hour has come. Safe to call as often as anyone likes. */
export async function sendDueReminders(now = new Date()) {
  const devices = await prisma.pushSubscription.findMany();
  for (const device of devices) {
    if (!isTimeToRemind(now, device)) continue;
    const { day, offset } = localTime(now, device.timeZone);
    // Marked before sending, so two calls at once send one reminder.
    const { count } = await prisma.pushSubscription.updateMany({
      where: { endpoint: device.endpoint, OR: [{ lastSentOn: null }, { lastSentOn: { not: day } }] },
      data: { lastSentOn: day },
    });
    if (count === 0) continue;
    // Someone who has already studied today needs no reminder.
    const studied = await prisma.answer.findFirst({ where: { userId: device.userId, createdAt: { gte: dayStart(day, offset) } }, select: { id: true } });
    if (!studied) await send(device, reminderText(await dueCount(device.userId, now)));
  }
}

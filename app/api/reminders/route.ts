import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { localTime, readSubscription } from "@/lib/reminders/rules";
import { pushKeys } from "@/lib/reminders/server";

const MAX_DEVICES = 10;

/** The key a browser needs to subscribe, and the reminder hour of this device if it has one. */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const endpoint = request.headers.get("x-push-endpoint");
  const device = endpoint ? await prisma.pushSubscription.findFirst({ where: { endpoint, userId: user.id }, select: { hour: true } }) : null;
  return NextResponse.json({ data: { publicKey: (await pushKeys()).publicKey, hour: device?.hour ?? null }, error: null });
}

/** Turns the reminder on for this device, or changes its hour. */
export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const device = readSubscription(await request.json().catch(() => null));
  if (!device) return NextResponse.json({ data: null, error: "This browser's reminder address is not one we know." }, { status: 400 });

  // If the hour has already gone by today, the first reminder is tomorrow's.
  const local = localTime(new Date(), device.timeZone);
  const lastSentOn = local.hour >= device.hour ? local.day : null;
  const { endpoint, ...rest } = device;
  await prisma.pushSubscription.upsert({
    where: { endpoint },
    create: { endpoint, userId: user.id, lastSentOn, ...rest },
    update: { userId: user.id, lastSentOn, ...rest },
  });

  const old = await prisma.pushSubscription.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, skip: MAX_DEVICES, select: { endpoint: true } });
  if (old.length > 0) await prisma.pushSubscription.deleteMany({ where: { endpoint: { in: old.map((d) => d.endpoint) } } });
  return NextResponse.json({ data: { hour: device.hour }, error: null });
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { endpoint?: unknown } | null;
  if (typeof body?.endpoint === "string") {
    await prisma.pushSubscription.deleteMany({ where: { endpoint: body.endpoint, userId: user.id } });
  }
  return NextResponse.json({ data: { off: true }, error: null });
}

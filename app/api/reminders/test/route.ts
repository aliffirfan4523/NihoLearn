import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { send } from "@/lib/reminders/server";

/** Sends a sample to the learner's own device, so they can see that reminders reach it. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { endpoint?: unknown } | null;
  const device =
    typeof body?.endpoint === "string" ? await prisma.pushSubscription.findFirst({ where: { endpoint: body.endpoint, userId: user.id } }) : null;
  if (!device) return NextResponse.json({ data: null, error: "Turn the reminder on first." }, { status: 404 });
  const sent = await send(device, { title: "Time for Japanese", body: "This is how your daily reminder will look.", url: "/" });
  if (!sent) return NextResponse.json({ data: null, error: "That did not send. Turn the reminder off and on again." }, { status: 502 });
  return NextResponse.json({ data: { sent }, error: null });
}

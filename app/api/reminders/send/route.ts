import { NextResponse } from "next/server";
import { sendDueReminders } from "@/lib/reminders/server";

export const maxDuration = 60;

/**
 * Called once an hour by .github/workflows/reminders.yml. It needs no secret: each device gets at most one
 * reminder a day, at the hour its owner chose, however often this is called. It tells the caller nothing.
 */
export async function GET() {
  await sendDueReminders();
  return NextResponse.json({ ok: true });
}

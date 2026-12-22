import { cookies } from "next/headers";

const FURTHEST_OFFSET = 14 * 60;

/** Minutes behind UTC, as the browser reports it: Kuala Lumpur is -480. Set by AppShell. */
export async function getTimezoneOffset(): Promise<number> {
  const offset = Number((await cookies()).get("x-timezone-offset")?.value);
  return Number.isInteger(offset) && Math.abs(offset) <= FURTHEST_OFFSET ? offset : 0;
}

/** Today's calendar date for the learner, held as midnight UTC. */
export function localDay(offset: number, at = new Date()): Date {
  const local = new Date(at.getTime() - offset * 60_000);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()));
}

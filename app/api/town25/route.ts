import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { cleanTown25 } from "@/lib/town25-save";
import { openTown25Save, putTown25Save } from "@/lib/town25-save-server";

const later = () => NextResponse.json({ data: null, error: "This is kept in your browser for now." }, { status: 503 });

/** The account's copy of the town. The owner is named so that a page left open cannot write into another account. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const kept = await openTown25Save(user.id);
  return kept ? NextResponse.json({ data: kept, error: null }) : later();
}

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => null)) as { owner?: unknown; rev?: unknown; save?: unknown } | null;
  if (body?.owner !== user.id) return unauthorized();
  const save = cleanTown25(body.save);
  const rev = body.rev;
  if (!save || typeof rev !== "number" || !Number.isInteger(rev) || rev < 0) {
    return NextResponse.json({ data: null, error: "This is not a town save." }, { status: 400 });
  }
  const kept = await putTown25Save(user.id, rev, save);
  if (!kept) return later();
  return NextResponse.json({ data: { rev: kept.rev, save: kept.save }, error: null }, { status: kept.stored ? 200 : 409 });
}

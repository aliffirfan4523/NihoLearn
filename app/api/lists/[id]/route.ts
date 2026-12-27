import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { deleteList, NAME_LENGTH, renameList, tidyName } from "@/lib/lists";

export async function DELETE(_request: NextRequest, { params }: RouteContext<"/api/lists/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  if (!(await deleteList(user.id, (await params).id))) return NextResponse.json({ data: null, error: "There is no such list." }, { status: 404 });
  return NextResponse.json({ data: { deleted: true }, error: null });
}

/** Gives a list another name: { name }. */
export async function PATCH(request: NextRequest, { params }: RouteContext<"/api/lists/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const name = tidyName(((await request.json().catch(() => null)) as { name?: unknown } | null)?.name);
  if (!name) return NextResponse.json({ data: null, error: `Give the list a name of up to ${NAME_LENGTH} letters.` }, { status: 400 });
  if (!(await renameList(user.id, (await params).id, name))) return NextResponse.json({ data: null, error: "There is no such list." }, { status: 404 });
  return NextResponse.json({ data: { name }, error: null });
}

import { NextRequest, NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { deleteList } from "@/lib/lists";

export async function DELETE(_request: NextRequest, { params }: RouteContext<"/api/lists/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  if (!(await deleteList(user.id, (await params).id))) return NextResponse.json({ data: null, error: "There is no such list." }, { status: 404 });
  return NextResponse.json({ data: { deleted: true }, error: null });
}

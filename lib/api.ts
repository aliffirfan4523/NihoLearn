import { NextResponse } from "next/server";

export function unauthorized() {
  return NextResponse.json({ data: null, error: "Please sign in." }, { status: 401 });
}

import { NextResponse } from "next/server";

export function unauthorized() {
  return NextResponse.json({ data: null, error: "Please sign in." }, { status: 401 });
}

/** The most progress rows one request may save. More would hold up the database for everyone. */
export const MOST_AT_ONCE = 500;

export function tooManyAtOnce() {
  return NextResponse.json({ data: null, error: `Send up to ${MOST_AT_ONCE} at a time.` }, { status: 400 });
}

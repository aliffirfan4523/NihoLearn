import { NextResponse, type NextRequest } from "next/server";
import { sendSuggestion, suggestionsOpen } from "@/lib/suggest/server";
import { MAX_LENGTH, MIN_LENGTH } from "@/lib/suggest/shared";

const answer = (status: number, error: string | null, url: string | null = null) =>
  NextResponse.json({ data: url ? { url } : null, error }, { status });

/** Open to visitors with no account, so it trusts nothing that arrives. */
export async function POST(request: NextRequest) {
  // Only our own page may send: another site's page can't use a visitor to post here.
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return answer(403, "Send this from NihoLearn.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, "Send this from NihoLearn.");
  if (Number(request.headers.get("content-length")) > MAX_LENGTH * 8) return answer(413, `Keep it under ${MAX_LENGTH} characters.`);

  const sent = (await request.json().catch(() => null)) as { text?: unknown; website?: unknown } | null;
  if (typeof sent?.text !== "string") return answer(400, "Write your suggestion first.");
  // A field people never see. Bots fill it in; tell them it worked and post nothing.
  if (sent.website) return answer(200, null);

  const text = sent.text.replace(/\r\n?/g, "\n").trim();
  if (text.length < MIN_LENGTH) return answer(400, `Write at least ${MIN_LENGTH} characters.`);
  if (text.length > MAX_LENGTH) return answer(400, `Keep it under ${MAX_LENGTH} characters.`);
  if (!suggestionsOpen()) return answer(503, "The suggestion box is closed right now.");

  const visitor = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const result = await sendSuggestion(text, visitor);
  if (result.ok) return answer(201, null, result.url);
  return result.reason === "busy"
    ? answer(429, "That is a lot of suggestions. Please try again later.")
    : answer(502, "We couldn't send it. Your words are still here, so try again in a moment.");
}

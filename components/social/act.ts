import { patience } from "@/lib/patience";

/** Sends a change to the server and gives back what it said. */
export async function send<T>(method: "POST" | "PATCH" | "DELETE", url: string, body?: object): Promise<{ data: T; error: null } | { data: null; error: string }> {
  const response = await fetch(url, { signal: patience(),
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  }).catch(() => null);
  const answer = (await response?.json().catch(() => null)) as { data?: T; error?: string } | null;
  if (response?.ok && answer?.data) return { data: answer.data, error: null };
  return { data: null, error: answer?.error ?? "That did not work. Check your connection and try again." };
}

/** Changes each time the server has saved something for the learner. Set in proxy.ts, read by the browser. */
export const SAVED_COOKIE = "niholearn-saved";

const read = () => document.cookie.split("; ").find((c) => c.startsWith(`${SAVED_COOKIE}=`)) ?? "";

let seen = typeof document === "undefined" ? "" : read();

/** Whether anything was saved since the last call, in this tab or another. */
export function savedSinceLastLook() {
  const now = read();
  const changed = now !== seen;
  seen = now;
  return changed;
}

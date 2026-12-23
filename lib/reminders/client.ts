// The browser's side of the daily reminder.

async function api(method: string, body?: unknown, headers: Record<string, string> = {}) {
  const response = await fetch("/api/reminders", {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => null);
  const answer = await response?.json().catch(() => null);
  if (!response?.ok) throw new Error(answer?.error ?? "That did not save. Check your connection and try again.");
  return answer.data;
}

async function registration() {
  // Without waiting for the app to do it, which it does a little later.
  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  const late = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("The app is still getting ready. Reload and try again.")), 8000));
  return Promise.race([navigator.serviceWorker.ready, late]);
}

const bytes = (base64url: string) =>
  Uint8Array.from(atob(base64url.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));

/** The reminder this device has with the account, or null. */
export async function currentSubscription(): Promise<{ hour: number } | null> {
  const subscription = await (await registration()).pushManager.getSubscription();
  if (!subscription) return null;
  const { hour } = await api("GET", undefined, { "x-push-endpoint": subscription.endpoint });
  return hour === null ? null : { hour };
}

export async function subscribe(hour: number) {
  // Asked first, while the tap still counts: some browsers only ask then.
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("Notifications are blocked. Allow them for NihoLearn in your browser's settings.");
  }
  const worker = await registration();
  const { publicKey } = await api("GET");
  const subscription =
    (await worker.pushManager.getSubscription()) ??
    (await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(publicKey) }));
  await api("PUT", { subscription: subscription.toJSON(), hour, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
}

/** Also used on log out, so the next person on this device gets none of these. */
export async function unsubscribeThisDevice() {
  if (!("serviceWorker" in navigator)) return;
  const worker = await navigator.serviceWorker.getRegistration();
  const subscription = await worker?.pushManager?.getSubscription();
  if (!subscription) return;
  await subscription.unsubscribe();
  await api("DELETE", { endpoint: subscription.endpoint });
}

"use client";

import { useEffect, useState } from "react";
import { SettingRow } from "@/components/settings/SettingRow";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { isApple, isStandalone, useInstall } from "@/lib/pwa";
import { DEFAULT_HOUR, REMINDER_HOURS } from "@/lib/reminders/rules";
import { currentSubscription, subscribe, unsubscribeThisDevice } from "@/lib/reminders/client";
import { patience } from "@/lib/patience";

export function InstallSetting() {
  const { state, install } = useInstall();
  const detail = {
    installed: "Installed. You are using the app.",
    ask: "Its own icon, its own window, and today's pages even without a connection.",
    apple: "On iPhone or iPad: tap Share in Safari, then Add to Home Screen.",
    menu: "Open your browser's menu and choose Install app or Add to Home screen.",
  };
  return (
    <SettingRow title="Install the app" detail={state ? detail[state] : "Its own icon on your phone or computer."}>
      {state === "ask" && (
        <Button variant="second" onClick={install}>
          Install
        </Button>
      )}
    </SettingRow>
  );
}

type Reminder =
  | { state: "loading" }
  | { state: "unsupported"; why: string }
  | { state: "off" }
  | { state: "on"; hour: number };

const clock = (hour: number) => new Date(2000, 0, 1, hour).toLocaleTimeString("en", { hour: "numeric" });

export function ReminderSetting() {
  const [reminder, setReminder] = useState<Reminder>({ state: "loading" });
  const [hour, setHour] = useState<number>(DEFAULT_HOUR);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load(): Promise<Reminder> {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        const why = isApple() && !isStandalone() ? "On iPhone and iPad, add NihoLearn to your Home Screen first." : "This browser cannot show reminders.";
        return { state: "unsupported", why };
      }
      const chosen = await currentSubscription();
      return chosen && Notification.permission === "granted" ? { state: "on", hour: chosen.hour } : { state: "off" };
    }
    load()
      .catch((): Reminder => ({ state: "off" }))
      .then((found) => {
        setReminder(found);
        if (found.state === "on") setHour(found.hour);
      });
  }, []);

  async function turn(on: boolean, at = hour) {
    setBusy(true);
    setMessage("");
    try {
      if (on) {
        await subscribe(at);
        setReminder({ state: "on", hour: at });
        setMessage("Saved.");
      } else {
        await unsubscribeThisDevice();
        setReminder({ state: "off" });
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "That did not work. Try again.");
    }
    setBusy(false);
  }

  async function test() {
    setMessage("");
    const subscription = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    const response = await fetch("/api/reminders/test", { signal: patience(),
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subscription?.endpoint }),
    }).catch(() => null);
    const body = await response?.json().catch(() => null);
    setMessage(response?.ok ? "Sent. It should appear in a moment." : (body?.error ?? "That did not send. Check your connection."));
  }

  const on = reminder.state === "on";
  return (
    <SettingRow
      title="Daily reminder"
      detail={
        <>
          {reminder.state === "unsupported" ? reminder.why : "A notification on this device, only on days you have not studied yet. "}
          <span role="status">{message}</span>
        </>
      }
    >
      {reminder.state !== "unsupported" && reminder.state !== "loading" && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <label className="flex items-center gap-2 font-bold">
            Around
            <select
              value={hour}
              disabled={busy}
              onChange={(event) => {
                const next = Number(event.target.value);
                setHour(next);
                if (on) void turn(true, next);
              }}
              className="min-h-11 px bg-sheet px-2 font-bold"
            >
              {REMINDER_HOURS.map((value) => (
                <option key={value} value={value}>
                  {clock(value)}
                </option>
              ))}
            </select>
          </label>
          <Switch label="Daily reminder" checked={on} onChange={(next) => !busy && void turn(next)} />
          {on && (
            <Button variant="quiet" onClick={test}>
              Send a test
            </Button>
          )}
        </div>
      )}
    </SettingRow>
  );
}

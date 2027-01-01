"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { Switch } from "@/components/ui/Switch";
import { cn } from "@/lib/utils";
import { SettingRow } from "@/components/settings/SettingRow";
import { DAILY_AMOUNTS, STUDY_WAYS, type DailyAmount, type StudyWay } from "@/lib/settings";
import { playJapaneseAudio } from "@/lib/audio";
import { useStore } from "@/lib/store";
import { WHERE_VOICE_GOES } from "@/lib/speech/notice";
import { unsubscribeThisDevice } from "@/lib/reminders/client";
import { NARRATORS, type NarratorId, type VoiceChoice } from "@/lib/voices/cast";
import { patience } from "@/lib/patience";

/** Saved with the account, so it is the same on every device. */
export function DailyAmountSetting({ initial }: { initial: number }) {
  const [amount, setAmount] = useState(initial);
  const [message, setMessage] = useState("");

  async function save(next: DailyAmount) {
    const before = amount;
    setAmount(next);
    setMessage("");
    const response = await fetch("/api/user/settings", { signal: patience(),
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyVocabGoal: next }),
    }).catch(() => null);
    if (response?.ok) return setMessage("Saved.");
    setAmount(before);
    setMessage("That did not save. Check your connection and try again.");
  }

  return (
    <SettingRow
      title="Daily lesson"
      detail={
        <>
          New letters or words a day. <span role="status">{message}</span>
        </>
      }
    >
      <Segmented<number>
        label="New letters or words a day"
        options={DAILY_AMOUNTS.map((value) => ({ label: String(value), value }))}
        value={amount}
        onChange={(value) => save(value as DailyAmount)}
      />
    </SettingRow>
  );
}

/** Saved with the account. Changing it keeps everything already learned. */
export function StudyWaySetting({ initial }: { initial: StudyWay | null }) {
  const [way, setWay] = useState(initial);
  const [message, setMessage] = useState("");

  async function save(next: StudyWay) {
    const before = way;
    setWay(next);
    setMessage("");
    const response = await fetch("/api/user/settings", { signal: patience(),
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studyWay: next }),
    }).catch(() => null);
    if (response?.ok) return setMessage("Saved.");
    setWay(before);
    setMessage("That did not save. Check your connection and try again.");
  }

  return (
    <SettingRow
      title="Your pace"
      detail={
        <>
          {STUDY_WAYS.find((w) => w.value === way)?.text ?? "Not picked yet. Pick one to get kanji in your daily lesson"}.{" "}
          <span role="status">{message}</span>
        </>
      }
    >
      <Segmented<StudyWay | "">
        label="Your pace"
        options={STUDY_WAYS.map(({ value, label }) => ({ label, value }))}
        value={way ?? ""}
        onChange={(value) => value && save(value)}
      />
    </SettingRow>
  );
}

const VOICES: { label: string; value: VoiceChoice }[] = [
  ...(Object.keys(NARRATORS) as NarratorId[]).map((id) => ({ label: NARRATORS[id].name, value: id })),
  { label: "My device", value: "device" },
];

/** Who reads aloud. Each voice introduces itself when it is picked. */
function VoiceSetting() {
  const { voice, setPreference } = useStore();
  return (
    <SettingRow title="Voice" detail="Reads letters, words and sentences. Harder words, from N3 up, use your device's voice. People on the street and the stories have their own.">
      <div role="group" aria-label="Voice" className="flex flex-wrap gap-2.5">
        {VOICES.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={voice === value}
            onClick={() => {
              setPreference({ voice: value });
              playJapaneseAudio("はじめまして。", { voice: value });
            }}
            className={cn("min-h-11 px-key px-3.5 pt-1.5 pb-2.5 font-bold", voice === value ? "bg-gold text-cocoa" : "bg-sheet")}
          >
            {label}
          </button>
        ))}
      </div>
    </SettingRow>
  );
}

/** Kept on this device, as are the sound and screen choices below. */
export function WritingSettings() {
  const { strokeChecking, anyOrder, showRomaji, setPreference } = useStore();
  return (
    <>
      <SettingRow title="Stroke checking" detail="Relaxed forgives shaky lines.">
        <Segmented
          label="Stroke checking"
          options={[
            { label: "Relaxed", value: "relaxed" },
            { label: "Standard", value: "standard" },
            { label: "Strict", value: "strict" },
          ]}
          value={strokeChecking}
          onChange={(value) => setPreference({ strokeChecking: value })}
        />
      </SettingRow>
      <SettingRow title="Stroke order" detail="Any order lets you write the strokes your own way round. The letter still has to look right.">
        <Segmented
          label="Stroke order"
          options={[
            { label: "Follow it", value: "follow" },
            { label: "Any order", value: "any" },
          ]}
          value={anyOrder ? "any" : "follow"}
          onChange={(value) => setPreference({ anyOrder: value === "any" })}
        />
      </SettingRow>
      <SettingRow title="Show romaji" detail="Turn off once you can read kana.">
        <Switch label="Show romaji" checked={showRomaji} onChange={(value) => setPreference({ showRomaji: value })} />
      </SettingRow>
    </>
  );
}

export function SoundSettings() {
  const { listening, music, speaking, setPreference } = useStore();
  return (
    <>
      <VoiceSetting />
      <SettingRow title="Listening mode" detail="People on the street are heard first. Their words show when you answer, or when you ask.">
        <Switch label="Listening mode" checked={listening} onChange={(value) => setPreference({ listening: value })} />
      </SettingRow>
      <SettingRow title="Music" detail="The theme on the street. It turns down while someone speaks. A story’s song plays when you press Play.">
        <Switch label="Music" checked={music} onChange={(value) => setPreference({ music: value })} />
      </SettingRow>
      <SettingRow title="Speak your replies" detail={WHERE_VOICE_GOES}>
        <Switch label="Speak your replies" checked={speaking !== "off"} onChange={(value) => setPreference({ speaking: value ? "ask" : "off" })} />
      </SettingRow>
    </>
  );
}

export function ScreenSettings() {
  const { appearance, movement, setPreference } = useStore();
  return (
    <>
      <SettingRow title="Appearance" detail="Auto follows your device.">
        <Segmented
          label="Appearance"
          options={[
            { label: "Auto", value: "auto" },
            { label: "Day", value: "day" },
            { label: "Night", value: "night" },
          ]}
          value={appearance}
          onChange={(value) => setPreference({ appearance: value })}
        />
      </SettingRow>
      <SettingRow title="Movement" detail="Auto follows your device. Choose On if the train and Tama stand still.">
        <Segmented
          label="Movement"
          options={[
            { label: "Auto", value: "auto" },
            { label: "On", value: "on" },
            { label: "Off", value: "off" },
          ]}
          value={movement}
          onChange={(value) => setPreference({ movement: value })}
        />
      </SettingRow>
    </>
  );
}

export function LogOut() {
  const [state, setState] = useState<"idle" | "working" | "failed">("idle");
  async function logOut() {
    setState("working");
    // Never keeps anyone from logging out.
    await unsubscribeThisDevice().catch(() => {});
    const response = await fetch("/api/auth/logout", { signal: patience(), method: "POST" }).catch(() => null);
    if (!response?.ok) return setState("failed");
    // A full load, so nothing of this account stays in memory.
    window.location.assign("/login");
  }
  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="second" disabled={state === "working"} onClick={logOut}>
        Log out
      </Button>
      <p role="status" className="text-mark-text">
        {state === "failed" && "That did not work. Try again."}
      </p>
    </div>
  );
}

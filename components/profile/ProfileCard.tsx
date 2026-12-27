"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Avatar } from "@/components/profile/Avatar";
import { Button } from "@/components/ui/Button";
import { cleanName, LONGEST_NAME, PICTURE_IDS, PICTURES, type PictureId } from "@/lib/profile/pictures";
import { patience } from "@/lib/patience";

/** Who the learner is, and a form to change it. */
export function ProfileCard({ name, picture, children }: { name: string | null; picture: PictureId; /** Lines under the name. */ children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (wasEditing.current && !editing) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  if (editing) return <EditForm name={name ?? ""} picture={picture} onClose={() => setEditing(false)} />;
  return (
    <section className="px flex flex-wrap items-center gap-x-6 gap-y-4 bg-sheet p-5 lg:gap-x-8 lg:p-7">
      <Avatar picture={picture} className="w-24 shrink-0 lg:w-36" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="font-sign text-[26px] leading-tight break-words lg:text-[38px]">{name ?? "No name yet"}</h2>
        {children}
      </div>
      <button ref={editButton} type="button" onClick={() => setEditing(true)} className="px-key min-h-13 w-full bg-sheet px-6 pt-3 pb-4 text-[17px] leading-tight font-black sm:w-auto">
        Edit profile
      </button>
    </section>
  );
}

function EditForm({ name: savedName, picture: savedPicture, onClose }: { name: string; picture: PictureId; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState(savedName);
  const [picture, setPicture] = useState(savedPicture);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => field.current?.focus(), []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!cleanName(name)) {
      setMessage(`Use a name of 1 to ${LONGEST_NAME} letters.`);
      field.current?.focus();
      return;
    }
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/user/profile", { signal: patience(),
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, picture }),
    }).catch(() => null);
    if (!response?.ok) {
      setSaving(false);
      return setMessage("That did not save. Check your connection and try again.");
    }
    router.refresh();
    onClose();
  }

  return (
    <form onSubmit={save} noValidate className="px flex flex-col gap-5 bg-sheet p-5 lg:p-7">
      <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Edit profile</h2>
      <label className="flex max-w-[420px] flex-col gap-2 font-bold">
        Name
        <input ref={field} value={name} onChange={(event) => setName(event.target.value)} maxLength={LONGEST_NAME} autoComplete="nickname" className="min-h-13 px-field bg-sheet px-3.5 text-lg font-medium" />
      </label>
      <fieldset>
        <legend className="pb-3 font-bold">Picture</legend>
        <div className="grid grid-cols-4 gap-4 sm:grid-cols-6 lg:grid-cols-12 lg:gap-3">
          {PICTURE_IDS.map((id) => (
            <label key={id} title={PICTURES[id]} className={`cursor-pointer p-1.5 has-focus-visible:outline-3 has-focus-visible:outline-focus ${id === picture ? "bg-gold" : ""}`}>
              <input type="radio" name="picture" value={id} checked={id === picture} onChange={() => setPicture(id)} aria-label={PICTURES[id]} className="sr-only" />
              <Avatar picture={id} className="w-full" />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-4">
        <Button type="submit" disabled={saving}>{saving ? "Saving" : "Save"}</Button>
        <Button variant="second" onClick={onClose} disabled={saving}>Cancel</Button>
      </div>
      <p role="status" className="empty:hidden text-mark-text">{message}</p>
    </form>
  );
}

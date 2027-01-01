"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/components/social/act";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { showCode } from "@/lib/social/code";

/** The learner's own code and the public link. */
export function Sharing({ code, isPublic, site }: { code: string; isPublic: boolean; /** Such as https://niholearn.chiai.my */ site: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const link = `${site}/u/${code}`;

  async function change(body: { isPublic: boolean } | { newCode: true }) {
    setBusy(true);
    setMessage("");
    const { error } = await send("PATCH", "/api/friends/sharing", body);
    setBusy(false);
    setAsking(false);
    if (error) return setMessage(error);
    router.refresh();
  }

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`${what} copied.`);
    } catch {
      setMessage("Copying is not allowed here. Press and hold the text to copy it.");
    }
  }

  return (
    <div className="px flex flex-col gap-5 bg-sheet p-5">
      <div className="flex flex-wrap items-center gap-4">
        {/* As wide as the code, so that on a narrow phone the button goes under it. */}
        <p className="flex-auto">
          <span className="block font-bold">Your code</span>
          <strong data-code className="block font-sign text-[24px] leading-tight tracking-wider whitespace-nowrap select-all sm:text-[30px]">{showCode(code)}</strong>
        </p>
        <Button variant="second" onClick={() => copy(showCode(code), "Code")}>Copy code</Button>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-bold" id="public-label">Public link</p>
          <p className="text-[15px] leading-snug">{isPublic ? "On. Anyone with the link can see your profile." : "Off. Only your friends can see your profile."}</p>
        </div>
        <Switch label="Public link" checked={isPublic} disabled={busy} onChange={(on) => change({ isPublic: on })} />
      </div>
      {isPublic && (
        <div className="flex flex-col items-start gap-3">
          <Link href={`/u/${code}`} className="inline-flex min-h-11 items-center font-bold break-all text-main underline underline-offset-4">{link.replace(/^https?:\/\//, "")}</Link>
          <Button variant="second" onClick={() => copy(link, "Link")}>Copy link</Button>
        </div>
      )}

      {asking ? (
        <div className="flex flex-col items-start gap-3">
          <p>Get a new code? The old code and link stop working. Your friends stay.</p>
          <div className="flex flex-wrap gap-4">
            <Button onClick={() => change({ newCode: true })} disabled={busy}>Yes, new code</Button>
            <Button variant="second" onClick={() => setAsking(false)} disabled={busy}>Keep this one</Button>
          </div>
        </div>
      ) : (
        <Button variant="quiet" className="self-start" onClick={() => setAsking(true)}>Get a new code</Button>
      )}
      <p role="status" className="empty:hidden font-bold">{message}</p>
    </div>
  );
}

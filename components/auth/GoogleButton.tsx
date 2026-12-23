"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

// Google's own sign-in button keeps people on this site, so Google's screen names it
// and not Supabase's address. The client ID is public: it is in every sign-in address.
const CLIENT_ID = "224636853365-jhmkokl1v6d76uqdcci7j267aisadieb.apps.googleusercontent.com";
// Google only draws its button on addresses listed on that client.
const SITE = "niholearn.chiai.my";
const SCRIPT = "https://accounts.google.com/gsi/client";

interface GoogleId {
  initialize(options: { client_id: string; nonce: string; callback: (answer: { credential: string }) => void }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

function load(): Promise<void> {
  if (window.google) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Google's script did not load"));
    };
    document.head.appendChild(script);
  });
}

const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

/**
 * Google's button, or ours until it is there. Ours goes the long way, through Supabase,
 * and also covers a blocked script and any other address.
 */
export function GoogleButton({ disabled, onCredential, onRedirect }: {
  disabled: boolean;
  onCredential: (credential: string, nonce: string) => void;
  onRedirect: () => void;
}): ReactNode {
  const box = useRef<HTMLDivElement>(null);
  const answer = useRef(onCredential);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    answer.current = onCredential;
  });

  useEffect(() => {
    // An app added to an iPhone's home screen cannot be trusted with Google's pop-up.
    const iPhoneApp = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (window.location.hostname !== SITE || iPhoneApp) return;
    let gone = false;
    (async () => {
      const nonce = crypto.randomUUID();
      // Google gets the hash and Supabase the original, so a stolen token cannot be used again.
      const hashed = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce)));
      await load();
      const id = window.google?.accounts.id;
      const parent = box.current;
      if (gone || !id || !parent) return;
      id.initialize({ client_id: CLIENT_ID, nonce: hashed, callback: ({ credential }) => answer.current(credential, nonce) });
      id.renderButton(parent, {
        theme: document.documentElement.classList.contains("dark") ? "filled_black" : "outline",
        size: "large",
        text: "continue_with",
        logo_alignment: "center",
        locale: "en",
        width: Math.min(400, parent.clientWidth),
      });
      setDrawn(true);
    })().catch(() => {});
    return () => {
      gone = true;
    };
  }, []);

  return (
    <>
      {/* Kept in the page while hidden, so it has a width to draw into. */}
      <div ref={box} inert={disabled} className={`flex w-full justify-center [color-scheme:light] ${drawn ? "min-h-11 items-center" : "h-0 overflow-hidden"}`} />
      {!drawn && <Button variant="second" full disabled={disabled} onClick={onRedirect}>Continue with Google</Button>}
    </>
  );
}

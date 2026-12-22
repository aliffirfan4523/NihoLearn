"use client";

import { useId, useState, type ComponentProps } from "react";

/** A password field with a button to show what was typed. */
export function PasswordField({ label, ...input }: { label: string } & Omit<ComponentProps<"input">, "className" | "type" | "id">) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={shown ? "text" : "password"}
          className="min-h-13 w-full rounded-md border-[1.5px] border-muted bg-paper pr-20 pl-3.5 text-[17px] font-medium"
        />
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          onClick={() => setShown(!shown)}
          className="absolute inset-y-1 right-1 min-w-16 rounded-md px-3 font-bold text-main underline underline-offset-4"
        >
          {shown ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

"use client";

import { cn } from "@/lib/utils";

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="h-11 w-16 cursor-pointer py-1.5"
    >
      <span className={cn("flex h-8 w-[60px] rounded-2xl p-[3px]", checked ? "justify-end bg-main" : "bg-muted")}>
        <span className="size-[26px] rounded-full bg-paper" />
      </span>
    </button>
  );
}

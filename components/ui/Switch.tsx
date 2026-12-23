"use client";

import { cn } from "@/lib/utils";

export function Switch({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="h-11 w-16 cursor-pointer py-1.5 disabled:cursor-wait disabled:opacity-60"
    >
      <span className={cn("px flex h-8 w-[60px] p-[3px] transition-colors", checked ? "bg-gold" : "bg-muted")}>
        <span className={cn("size-[26px] bg-white shadow-[inset_0_-4px_0_rgb(42_28_24/0.24)] outline-3 outline-edge transition-transform duration-150", checked && "translate-x-7")} />
      </span>
    </button>
  );
}

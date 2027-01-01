"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

// One tray holds the choices of one question. The chosen one is the gold key in it.
const GROUP = "px mx-[3px] flex w-fit max-w-full flex-wrap gap-[3px] bg-sheet p-[3px]";
const ITEM =
  "inline-flex min-h-10 items-center justify-center border-[3px] px-2 sm:min-h-11 min-[380px]:px-[9px] text-base font-bold transition-colors sm:px-4";
const state = (on: boolean) =>
  on
    ? "border-edge bg-gold text-cocoa shadow-[inset_0_-4px_0_rgb(42_28_24/0.24)]"
    : "border-transparent text-ink hover:bg-tint";

/** Choices that each lead to a page. */
export function SegmentedLinks({
  label,
  items,
  current,
  itemClassName,
  className,
}: {
  label: string;
  items: { label: string; href: string }[];
  itemClassName?: string;
  className?: string;
  /** href of the page being shown. */
  current: string;
}) {
  return (
    <nav aria-label={label} className={cn(GROUP, className)}>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.href === current ? "page" : undefined}
          className={cn(ITEM, state(item.href === current), itemClassName)}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Buttons for picking one setting. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className={GROUP}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(ITEM, state(option.value === value))}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

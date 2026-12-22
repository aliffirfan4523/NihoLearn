"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

const GROUP = "flex flex-wrap pr-[1.5px]";
const ITEM =
  "-mr-[1.5px] -mb-[1.5px] inline-flex min-h-12 items-center border-[1.5px] border-main px-2 min-[380px]:px-[9px] text-base font-bold transition sm:px-[18px]";
const state = (on: boolean) => (on ? "bg-main text-on-main" : "bg-paper text-main hover:bg-tint");

/** Joined tabs that each lead to a page. */
export function SegmentedLinks({
  label,
  items,
  current,
  itemClassName,
}: {
  label: string;
  items: { label: string; href: string }[];
  itemClassName?: string;
  /** href of the page being shown. */
  current: string;
}) {
  return (
    <nav aria-label={label} className={GROUP}>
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

/** Joined buttons for picking one setting. */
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

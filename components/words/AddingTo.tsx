"use client";

import { useRouter } from "next/navigation";

/** Picks the list that the Add buttons on a page of words put them on. */
export function AddingTo({ value, choices }: { value: string; choices: { id: string; name: string; href: string }[] }) {
  const router = useRouter();
  return (
    <label className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-bold">
      Add words to
      <select
        value={value}
        onChange={(event) => router.replace(choices.find((choice) => choice.id === event.target.value)!.href, { scroll: false })}
        className="min-h-11 max-w-full px-field bg-sheet px-2.5 font-medium"
      >
        {choices.map((choice) => (
          <option key={choice.id} value={choice.id}>
            {choice.name}
          </option>
        ))}
      </select>
    </label>
  );
}

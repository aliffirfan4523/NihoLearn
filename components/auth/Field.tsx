import type { ComponentProps } from "react";

/** A labelled text field for the sign-in forms. */
export function Field({ label, ...input }: { label: string } & Omit<ComponentProps<"input">, "className">) {
  return (
    <label className="flex flex-col gap-1.5 font-bold">
      {label}
      <input {...input} className="min-h-13 w-full rounded-md border-[1.5px] border-muted bg-paper px-3.5 text-[17px] font-medium" />
    </label>
  );
}

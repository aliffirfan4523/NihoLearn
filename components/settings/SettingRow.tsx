import type { ReactNode } from "react";

/** One setting: its name and what it does on the left, its control on the right. */
export function SettingRow({ title, detail, children }: { title: string; detail: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-[18px] not-first:border-t-[3px] not-first:border-tint lg:px-7">
      <div className="min-w-0 flex-[1_1_240px]">
        <h2 className="text-lg font-black">{title}</h2>
        <p className="text-[15px] break-words text-muted">{detail}</p>
      </div>
      {children}
    </section>
  );
}

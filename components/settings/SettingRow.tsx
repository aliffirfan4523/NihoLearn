import type { ReactNode } from "react";

/** One setting: its name and what it does on the left, its control on the right. */
export function SettingRow({ title, detail, children }: { title: string; detail: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t-[1.5px] border-line py-[18px]">
      <div className="min-w-0 flex-[1_1_240px]">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="text-[15px] break-words text-muted">{detail}</p>
      </div>
      {children}
    </section>
  );
}

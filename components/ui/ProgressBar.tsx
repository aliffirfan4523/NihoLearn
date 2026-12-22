/** A squared bar with "6 of 80" beside its name. */
export function ProgressBar({ label, value, total }: { label: string; value: number; total: number }) {
  const percent = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-base font-bold">
        <span>{label}</span>
        <span>{total > 0 ? `${value} of ${total}` : "None yet"}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={total}
        className="h-3.5 border-[1.5px] border-line bg-tint"
      >
        <div className="h-full bg-main" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

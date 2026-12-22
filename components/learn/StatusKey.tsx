import { RedCircle } from "@/components/ui/Marks";

/** What the marks on a chart mean. */
export function StatusKey({ known }: { known: string }) {
  const square = "mt-0.5 px size-[20px] shrink-0";
  return (
    <ul className="flex flex-col gap-2.5">
      <li className="flex items-start gap-2.5">
        <RedCircle label="" className="mt-0.5 size-[22px]" />
        <span>
          <strong>Known.</strong> {known}
        </span>
      </li>
      <li className="flex items-start gap-2.5">
        <span className={`${square} bg-start-soft`} />
        <span>
          <strong>Learning.</strong> Started, not known yet
        </span>
      </li>
      <li className="flex items-start gap-2.5">
        <span className={`${square} bg-sheet`} />
        <span>
          <strong>New.</strong> Not started
        </span>
      </li>
    </ul>
  );
}

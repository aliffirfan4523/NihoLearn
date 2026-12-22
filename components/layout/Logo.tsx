import { KanaSquare } from "@/components/ui/KanaSquare";

/** The app's name with its に square. Takes its text colour from the parent. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl leading-none font-black">
      <KanaSquare character="に" label="" weight={8} className="w-[34px]" />
      NihoLearn
    </span>
  );
}

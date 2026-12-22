import { SegmentedLinks } from "@/components/ui/Segmented";
import { formatLevel, jlptLevels } from "@/lib/routes";

const TABS = [{ label: "Path", href: "/path" }, { label: "Kana", href: "/kana" }, { label: "Everyday", href: "/everyday" }, ...jlptLevels.map((level) => ({ label: formatLevel(level), href: `/${level}` }))];

export function LevelTabs({ current }: { current: string }) {
  // Narrow on phones, so that all eight stay on one line.
  return <SegmentedLinks label="Level" items={TABS} current={current} className="max-sm:flex-nowrap" itemClassName="max-sm:grow max-sm:justify-center px-1 min-[380px]:px-[5px]" />;
}

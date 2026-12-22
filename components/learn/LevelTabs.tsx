import { SegmentedLinks } from "@/components/ui/Segmented";
import { formatLevel, jlptLevels } from "@/lib/routes";

const TABS = [{ label: "Path", href: "/path" }, { label: "Kana", href: "/kana" }, { label: "Everyday", href: "/everyday" }, ...jlptLevels.map((level) => ({ label: formatLevel(level), href: `/${level}` }))];

export function LevelTabs({ current }: { current: string }) {
  return <SegmentedLinks label="Level" items={TABS} current={current} />;
}

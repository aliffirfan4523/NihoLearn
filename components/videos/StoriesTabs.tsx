import { SegmentedLinks } from "@/components/ui/Segmented";

/** Stories to read and videos to watch. */
export function StoriesTabs({ current }: { current: "/stories" | "/stories/watch" }) {
  return (
    <SegmentedLinks
      label="Read or watch"
      current={current}
      items={[
        { label: "Read", href: "/stories" },
        { label: "Watch", href: "/stories/watch" },
      ]}
    />
  );
}

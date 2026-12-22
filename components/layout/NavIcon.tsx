import type { NavName } from "@/lib/routes";

const PATHS: Partial<Record<NavName, string>> = {
  Today: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  Learn: "M4 4h16v16H4zM12 4v16M4 12h16",
  Stories: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14",
  Practice: "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3",
  Street: "M3 11l3-6h12l3 6M4 11h16v9H4zM10 20v-5h4v5",
};

export function NavIcon({ name }: { name: NavName }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

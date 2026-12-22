import Link from "next/link";
import { NavIcon } from "@/components/layout/NavIcon";
import { mainNav, type NavName } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The five-item bar on phones. Progress and Settings are linked from page headings instead. */
export function BottomNav({ active }: { active?: NavName }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t-[1.5px] border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {mainNav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.label === active ? "page" : undefined}
          className={cn(
            "flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 text-[13px] leading-tight focus-visible:-outline-offset-3",
            item.label === active ? "bg-tint font-bold text-main" : "text-muted",
          )}
        >
          <NavIcon name={item.label} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

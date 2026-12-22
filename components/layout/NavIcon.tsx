import { Pixels } from "@/components/street/Pixels";
import type { NavName } from "@/lib/routes";
import { menuArt, type MenuArt } from "@/lib/street/scenery";

export function NavIcon({ name }: { name: NavName }) {
  return <Pixels picture={menuArt(name as MenuArt)} className="size-8 shrink-0" />;
}

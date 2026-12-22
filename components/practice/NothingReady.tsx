import { Tama } from "@/components/street/Tama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

/** Shown when the learner has not started anything this mode could ask about. */
export function NothingReady({ title, children, href, action }: { title: string; children: string; href: string; action: string }) {
  return (
    <Notice picture={<Tama pose="sleep" decorative />} title={title} action={<Button href={href}>{action}</Button>}>
      {children}
    </Notice>
  );
}

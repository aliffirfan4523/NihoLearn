import { BigTama } from "@/components/street/BigTama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

/** Shown when the learner has not started anything this mode could ask about. */
export function NothingReady({ title, children, href, action }: { title: string; children: string; href: string; action: string }) {
  return (
    <Notice picture={<BigTama pose="sleep" />} title={title} action={<Button href={href}>{action}</Button>}>
      {children}
    </Notice>
  );
}

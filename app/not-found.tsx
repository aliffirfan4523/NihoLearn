import { BigTama } from "@/components/street/BigTama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

export const metadata = { title: "Page not found | NihoLearn" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[620px] py-6">
      <Notice headingLevel="h1" picture={<BigTama pose="sad" />} title="There is no page here" action={<Button href="/">Go to today</Button>}>
        The address may be old or have a typing mistake.
      </Notice>
    </div>
  );
}

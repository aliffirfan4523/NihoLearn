"use client";

import Link from "next/link";
import { Tama } from "@/components/street/Tama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

export default function LessonError({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center gap-6 bg-paper px-5 py-12 text-ink">
      <Notice alert headingLevel="h1" picture={<Tama pose="yarn" decorative />} title="Your lesson did not load" action={<Button onClick={retry}>Try again</Button>}>
        Our server did not answer. Nothing you wrote was lost.
      </Notice>
      <Link href="/" className="self-start text-base font-bold text-main underline underline-offset-4">Back to Today</Link>
    </main>
  );
}

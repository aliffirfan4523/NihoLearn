"use client";

import { BigTama } from "@/components/street/BigTama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { BackLink } from "@/components/learn/BackLink";

export default function LessonError({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center gap-6 bg-paper px-5 py-12 text-ink">
      <Notice alert headingLevel="h1" picture={<BigTama pose="sad" />} title="Your lesson did not load" action={<Button onClick={retry}>Try again</Button>}>
        Our server did not answer. Nothing you wrote was lost.
      </Notice>
      <BackLink href="/">Back to Today</BackLink>
    </main>
  );
}

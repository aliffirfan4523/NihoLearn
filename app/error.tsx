"use client";

import { useEffect } from "react";
import { BigTama } from "@/components/street/BigTama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto max-w-[620px] py-6">
      <title>Something went wrong | NihoLearn</title>
      <Notice
        alert
        headingLevel="h1"
        picture={<BigTama pose="sad" />}
        title="This page did not load"
        action={<Button onClick={retry}>Try again</Button>}
      >
        Our server did not answer. Anything you wrote is still saved on this device or in your account.
      </Notice>
    </div>
  );
}

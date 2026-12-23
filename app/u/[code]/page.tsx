import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Logo } from "@/components/layout/Logo";
import { SharedProfile } from "@/components/social/SharedProfile";
import { Button } from "@/components/ui/Button";
import { getCurrentUser } from "@/lib/auth";
import { learnerClock } from "@/lib/reviews/server";
import { cleanCode } from "@/lib/social/code";
import { getPublic } from "@/lib/social/server";

type Props = { params: Promise<{ code: string }> };

const load = cache(async (given: string) => {
  const code = cleanCode(given);
  const shared = code && (await getPublic(code, await learnerClock()));
  return code && shared ? { code, shared } : null;
});

export async function generateMetadata({ params }: Props) {
  const found = await load((await params).code);
  // Shared by its owner, with the people they choose: not for search engines.
  return { title: found ? `${found.shared.name} | NihoLearn` : "Profile | NihoLearn", robots: { index: false } };
}

/** A learner's public profile. Anyone with the link may open it, signed in or not. */
export default async function PublicProfilePage({ params }: Props) {
  const found = await load((await params).code);
  if (!found) notFound();
  const user = await getCurrentUser();

  const content = (
    <div className="flex flex-col gap-8">
      <SharedProfile shared={found.shared} heading="h1" />
      {user ? (
        <Button variant="second" href={`/friends?add=${found.code}`} className="self-start">Add as a friend</Button>
      ) : (
        <Button variant="start" href="/" className="self-start">Learn Japanese too</Button>
      )}
    </div>
  );
  // The menu and the page's <main> are only there for a signed-in learner.
  if (user) return content;
  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-8 px-5 py-6 lg:py-10">
      <header className="flex">
        <Link href="/" aria-label="NihoLearn, home"><Logo /></Link>
      </header>
      <main>{content}</main>
    </div>
  );
}

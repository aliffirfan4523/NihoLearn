import { headers } from "next/headers";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/profile/Avatar";
import { AddFriend } from "@/components/social/AddFriend";
import { FriendButtons } from "@/components/social/FriendButtons";
import { Sharing } from "@/components/social/Sharing";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { readPicture } from "@/lib/profile/pictures";
import { cleanCode } from "@/lib/social/code";
import { getFriends, getSharing, noTable, shownName, type Person } from "@/lib/social/server";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Friends | NihoLearn" };

export default async function FriendsPage({ searchParams }: { searchParams: Promise<{ add?: string | string[] }> }) {
  const user = await requireUser();
  const { add } = await searchParams;
  const found = await load(user.id);
  if (!found) {
    return (
      <div className="flex flex-col gap-10">
        <PageHeading place="gate" back={{ label: "Profile", href: "/profile" }}>Friends</PageHeading>
        <Notice title="Friends are not ready yet">Please come back later. Everything else works as usual.</Notice>
      </div>
    );
  }
  const [sharing, { friends, asking, waiting }] = found;
  const host = (await headers()).get("host") ?? "niholearn.chiai.my";
  const site = `${host.startsWith("localhost") ? "http" : "https"}://${host}`;

  return (
    <div className="flex flex-col gap-10">
      <PageHeading place="gate" back={{ label: "Profile", href: "/profile" }}>Friends</PageHeading>

      {asking.length > 0 && (
        <Part title="Asking to be your friend">
          <People list={asking}>{(p) => <FriendButtons id={p.id} name={p.name} asking />}</People>
        </Part>
      )}

      <Part title="Your friends">
        {friends.length === 0 ? (
          <p>No friends yet. Send your code to someone, or type theirs below.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {friends.map((p) => (
              <li key={p.id}>
                <Link href={`/friends/${p.id}`} className="px-key flex min-h-13 items-center gap-4 bg-sheet p-3 pb-4">
                  <Avatar picture={p.picture} className="w-14 shrink-0" />
                  <span className="min-w-0 leading-snug break-words">
                    <strong className="block">{p.name}</strong>
                    <span className="block text-[15px] text-muted">Visit</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Part>

      <Part title="Add a friend">
        <AddFriend code={cleanCode(add) ?? ""} />
        {waiting.length > 0 && <People list={waiting} note="Has not answered yet">{(p) => <FriendButtons id={p.id} name={p.name} asking={false} />}</People>}
      </Part>

      <Part title="What others see">
        <div className="flex items-center gap-4">
          <Avatar picture={readPicture(user.avatarUrl)} className="w-14 shrink-0" />
          <p>
            You show as <strong className="break-words">{shownName(user.name)}</strong>.{" "}
            <Link href="/profile" className="font-bold text-main underline underline-offset-4">Change your name or picture</Link>
          </p>
        </div>
        <p>Friends see your progress, badges and Tama&apos;s house. Never your email, answers, handwriting or money.</p>
        <Button variant="quiet" small href="/friends/me" className="mx-[3px] self-start">See your profile as others do</Button>
        <Sharing code={sharing.code} isPublic={sharing.isPublic} site={site} />
      </Part>
    </div>
  );
}

async function load(userId: string) {
  try {
    return await Promise.all([getSharing(userId), getFriends(userId)]);
  } catch (error) {
    if (noTable(error)) return null;
    throw error;
  }
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{title}</h2>
      {children}
    </section>
  );
}

function People({ list, note, children }: { list: Person[]; note?: string; children: (person: Person) => ReactNode }) {
  return (
    <ul className="flex flex-col gap-4">
      {list.map((p) => (
        <li key={p.id} className="px flex flex-wrap items-center gap-4 bg-sheet p-3">
          <Avatar picture={p.picture} className="w-14 shrink-0" />
          <span className="min-w-0 flex-1 leading-snug break-words">
            <strong className="block">{p.name}</strong>
            {note && <span className="block text-[15px] text-muted">{note}</span>}
          </span>
          {children(p)}
        </li>
      ))}
    </ul>
  );
}

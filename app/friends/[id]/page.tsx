import { notFound } from "next/navigation";
import { RemoveFriend } from "@/components/social/FriendButtons";
import { SharedProfile } from "@/components/social/SharedProfile";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { learnerClock } from "@/lib/reviews/server";
import { getFriend, noTable } from "@/lib/social/server";

export const metadata = { title: "Friend | NihoLearn" };

export default async function FriendPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const shared = await getFriend(user.id, id, await learnerClock()).catch((error) => {
    if (noTable(error)) return null;
    throw error;
  });
  if (!shared) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeading place="gate" back={{ label: "Friends", href: "/friends" }}>Visiting {shared.name}</PageHeading>
      <SharedProfile shared={shared} />
      <RemoveFriend id={id} name={shared.name} />
    </div>
  );
}

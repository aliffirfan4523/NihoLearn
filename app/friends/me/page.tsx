import { SharedProfile } from "@/components/social/SharedProfile";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { learnerClock } from "@/lib/reviews/server";
import { getShared } from "@/lib/social/server";

export const metadata = { title: "As others see you | NihoLearn" };

export default async function PreviewPage() {
  const user = await requireUser();
  const shared = await getShared(user.id, await learnerClock());

  return (
    <div className="flex flex-col gap-8">
      <PageHeading place="gate" back={{ label: "Friends", href: "/friends" }} intro="This is all that friends and visitors of your public link can see.">As others see you</PageHeading>
      <SharedProfile shared={shared} />
    </div>
  );
}

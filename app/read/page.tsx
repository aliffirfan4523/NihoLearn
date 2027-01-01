import { PageHeading } from "@/components/ui/PageHeading";
import { Reader } from "@/components/read/Reader";
import { requireUser } from "@/lib/auth";
import { getLists } from "@/lib/lists";

export const metadata = { title: "Read your own text | NihoLearn" };

export default async function ReadPage() {
  const user = await requireUser();
  const lists = (await getLists(user.id)).map(({ id, name }) => ({ id, name }));
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" back={{ label: "Back to practice", href: "/practice?show=drills" }} intro="A message, a sign or a song line: paste it and tap any word. What you paste is not saved.">
        Read your own text
      </PageHeading>
      <Reader lists={lists} />
    </div>
  );
}

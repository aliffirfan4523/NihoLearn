import { PageHeading } from "@/components/ui/PageHeading";
import { Reader } from "@/components/read/Reader";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Read your own text | NihoLearn" };

export default async function ReadPage() {
  await requireUser();
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" back={{ label: "Back to practice", href: "/practice?show=drills" }} intro="A message, a sign or a song line: paste it and tap any word. What you paste is not saved.">
        Read your own text
      </PageHeading>
      <Reader />
    </div>
  );
}

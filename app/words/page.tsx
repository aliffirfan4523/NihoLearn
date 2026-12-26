import Link from "next/link";
import { PageHeading } from "@/components/ui/PageHeading";
import { NewList } from "@/components/words/ListControls";
import { requireUser } from "@/lib/auth";
import { getLists, NAME_LENGTH } from "@/lib/lists";
import { plural } from "@/lib/reviews/copy";

export const metadata = { title: "Your word lists | NihoLearn" };

export default async function ListsPage() {
  const user = await requireUser();
  const lists = await getLists(user.id);
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" back={{ label: "Back to practice", href: "/practice?show=drills" }} intro="Keep the words you want together, such as food or the words from a trip.">
        Your word lists
      </PageHeading>
      <div className="flex max-w-[640px] flex-col gap-6">
        <NewList most={NAME_LENGTH} />
        {lists.length > 0 ? (
          <ul className="board">
            {lists.map((list) => (
              <li key={list.id}>
                <Link href={`/words/${list.id}`} className="flex min-h-14 items-center justify-between gap-4 py-3">
                  <strong className="min-w-0 break-words text-[19px]">{list.name}</strong>
                  <span className="shrink-0 text-muted">{plural(list._count.words, "word")}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>You have no lists yet.</p>
        )}
      </div>
    </div>
  );
}

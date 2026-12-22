import { Street } from "@/components/street/Street";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { buildStreet } from "@/lib/street/progress";
import { getWrittenRows } from "@/lib/street/written-rows";

export const metadata = {
  title: "Your street | NihoLearn",
  description: "Ten shops, one for each row of hiragana you can write from memory.",
};

export default async function StreetPage() {
  const user = await requireUser();
  const street = buildStreet(await getWrittenRows(user.id));
  const { openCount, next } = street;

  return (
    <div className="flex flex-col gap-7 sm:gap-8">
      <PageHeading
        intro={
          openCount === 0
            ? "No shops open yet. Write your first five letters from memory and a house goes up, with its sign in your own handwriting."
            : `${openCount} ${openCount === 1 ? "shop" : "shops"} open. The signs are in your own handwriting.`
        }
        phoneLink={{ label: "Progress", href: "/progress" }}
      >
        Your street
      </PageHeading>
      <Street street={street} />
      {!next && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-xl font-bold">Every hiragana shop is open</h2>
          <p className="text-[17px] text-muted">You have written all 46 basic hiragana from memory.</p>
        </section>
      )}
    </div>
  );
}

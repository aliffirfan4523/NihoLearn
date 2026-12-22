import { Street } from "@/components/street/Street";
import { Button } from "@/components/ui/Button";
import { Sign } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { buildStreet } from "@/lib/street/progress";
import { getWrittenRows } from "@/lib/reviews/server";

export const metadata = {
  title: "Your street | NihoLearn",
  description: "Ten shops, one for each row of hiragana you can write from memory.",
};

export default async function StreetPage() {
  const user = await requireUser();
  const street = buildStreet(await getWrittenRows(user.id));
  const { openCount, next } = street;

  return (
    <div className="flex flex-col gap-7">
      <Street street={street} title={<Sign>Your street</Sign>} />
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="max-w-[40em] text-[17px] leading-relaxed">
          {openCount === 0
            ? "No shops open yet. Write your first five letters from memory and a house goes up, with its sign in your own handwriting."
            : `${openCount} ${openCount === 1 ? "shop" : "shops"} open. The signs are in your own handwriting.`}
        </p>
        <Button variant="second" href="/progress">Progress</Button>
      </div>
      {!next && (
        <section className="flex flex-col gap-1.5">
          <h2 className="font-sign text-xl leading-tight">Every hiragana shop is open</h2>
          <p className="text-[17px] text-muted">You have written all 46 basic hiragana from memory.</p>
        </section>
      )}
    </div>
  );
}

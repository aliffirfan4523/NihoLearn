import { Street } from "@/components/street/Street";
import { Button } from "@/components/ui/Button";
import { Sign } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { buildStreet } from "@/lib/street/progress";
import { getWrittenRows } from "@/lib/reviews/server";

export const metadata = {
  title: "Your street | NihoLearn",
  description: "Walk Tama down a street of ten houses, one for each row of hiragana you can write from memory.",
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
            ? "Every door is open to look around. Write a row of letters from memory and its house gets its colours, with the sign in your own handwriting."
            : `${openCount} ${openCount === 1 ? "shop" : "shops"} open. The signs are in your own handwriting.`}{" "}
          <span className="walk-key-hint">W, A, S, D or the arrow keys move Tama: W jumps and S drops down from a roof. Enter goes in. You can also click the street or the map.</span>
          <span className="walk-touch-hint">Press Play and turn your phone sideways to walk with a joystick. You can also tap where Tama should go.</span>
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

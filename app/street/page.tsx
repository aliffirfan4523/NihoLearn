import { Street } from "@/components/street/Street";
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

  // The street is the whole page, so it takes back the room the page keeps under its last line.
  return (
    <div className="-mb-32 lg:-mb-14">
      <Street street={street} title={<Sign>Your street</Sign>} />
    </div>
  );
}

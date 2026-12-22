import { Street } from "@/components/street/Street";
import { Sign } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { buildStreet } from "@/lib/street/progress";
import { getTownSave } from "@/lib/street/save-server";
import { getWrittenRows } from "@/lib/reviews/server";

export const metadata = {
  title: "Your street | NihoLearn",
  description: "Walk Tama down a street of ten houses, one for each row of hiragana you can write from memory.",
};

export default async function StreetPage() {
  const user = await requireUser();
  const [rows, town] = await Promise.all([getWrittenRows(user.id), getTownSave(user.id)]);
  const street = buildStreet(rows);

  // The street is the whole page, so it takes back the room the page keeps under its last line, except for the menu on phones.
  return (
    <div className="-mb-[calc(62px-env(safe-area-inset-bottom,0px))] lg:-mb-14">
      <Street street={street} owner={user.id} town={town} title={<Sign>Your street</Sign>} />
    </div>
  );
}

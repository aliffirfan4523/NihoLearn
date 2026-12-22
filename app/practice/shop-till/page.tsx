import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { ShopTill } from "@/components/practice/ShopTill";
import { requireUser } from "@/lib/auth";
import { getStage } from "@/lib/path/stages";
import { backFrom, getResults, mostRight } from "@/lib/practice/games";
import type { Query } from "@/lib/practice/links";

export const metadata = { title: "Shop till | NihoLearn" };

export default async function ShopTillPage({ searchParams }: { searchParams: Promise<{ stage?: Query }> }) {
  const user = await requireUser();
  const [{ stage }, results] = await Promise.all([searchParams, getResults(user.id, "shop-till")]);
  const back = backFrom({ stage: getStage(Number(stage)) });

  return (
    <PracticeFrame art="till" title="Shop till" intro="The shop assistant says a price. Put the right money on the tray." back={back}>
      <ShopTill best={mostRight(results)} back={back} />
    </PracticeFrame>
  );
}

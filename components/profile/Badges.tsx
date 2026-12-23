import { Pixels } from "@/components/street/Pixels";
import { firstBadges, type Badge, type BadgeId } from "@/lib/profile/badges";
import { fuji, gameArt, lantern, menuArt, sun, torii, train, tree, type Picture } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

const ART: Record<BadgeId, () => Picture> = {
  firstLetter: () => gameArt("brush"),
  firstShop: () => menuArt("Street"),
  hiragana: torii,
  katakana: train,
  kanji: () => gameArt("kanji"),
  words: () => gameArt("cards"),
  week: () => menuArt("Today"),
  month: lantern,
  hundredDays: sun,
  run: () => gameArt("speed"),
  answers: () => gameArt("quiz"),
  stories: () => menuArt("Stories"),
  friends: () => gameArt("chat"),
  halfway: () => tree("maple"),
  path: fuji,
};

/** Earned badges are gold. The others say how far along they are. A few show at once and the rest on request, to keep the page short. */
export function Badges({ badges }: { badges: Badge[] }) {
  const { first, rest } = firstBadges(badges);
  return (
    <div className="flex flex-col gap-4">
      <BadgeGrid badges={first} />
      <details className="group">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-main underline underline-offset-4">
          <span className="group-open:hidden">Show the other {rest.length}</span>
          <span className="hidden group-open:inline">Show fewer</span>
        </summary>
        <div className="pt-4"><BadgeGrid badges={rest} /></div>
      </details>
    </div>
  );
}

const BadgeGrid = ({ badges }: { badges: Badge[] }) => (
  <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
    {badges.map(({ id, name, how, done, goal, earned }) => (
      <li key={id} className={cn("px flex flex-col items-center gap-2 p-3 pt-4 text-center", earned ? "bg-gold text-cocoa" : "bg-sheet")}>
        <span className={cn("flex h-14 items-center", !earned && "opacity-45 grayscale")}><Pixels picture={ART[id]()} className="h-14 w-20" /></span>
        <h3 className="leading-tight font-black">{name}</h3>
        <p className="text-[15px] leading-snug">{how}</p>
        <p className="mt-auto text-[15px] font-bold">{earned ? "Earned" : `${done} of ${goal}`}</p>
      </li>
    ))}
  </ul>
);

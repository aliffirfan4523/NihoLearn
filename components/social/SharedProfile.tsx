import { STAGES } from "@/lib/path/stages";
import { Avatar } from "@/components/profile/Avatar";
import { TamaHouseRoom } from "@/components/street/walk/TamaHouseRoom";
import { SoundButton } from "@/components/ui/SoundButton";
import { plural } from "@/lib/reviews/copy";
import type { Day } from "@/lib/reviews/schedule";
import type { Shared } from "@/lib/social/server";
import { FLOOR, ROOM_DEPTH } from "@/lib/street/rooms";
import { furnitureOf, placed, TAMA_WIDTH } from "@/lib/street/tama-house";
import "@/components/street/walk/walk.css";

/** A learner as others see them. Friends and public links show exactly this. */
export function SharedProfile({ shared: { name, picture, joined, stage, numbers, badges, home }, heading: Heading = "h2" }: { shared: Shared; heading?: "h1" | "h2" }) {
  const list: [string, number, string?][] = [
    ["Days in a row", numbers.currentRun, `Longest: ${plural(numbers.longestRun, "day")}`],
    ["Days studied", numbers.days],
    ["Letters", numbers.letters, "Written from memory, of 92"],
    ["Words", numbers.words],
    ["Kanji", numbers.kanji],
  ];
  const furniture = placed(home);

  return (
    <div className="flex flex-col gap-8">
      <section className="px flex items-center gap-5 bg-sheet p-5 lg:gap-8 lg:p-7">
        <Avatar picture={picture} className="w-20 shrink-0 lg:w-36" />
        <div className="flex min-w-0 flex-col gap-1">
          <Heading className="font-sign text-[26px] leading-tight break-words lg:text-[38px]">{name}</Heading>
          <p>Learning here since {monthAndYear(joined)}</p>
          <p className="font-bold">{stage ? `Stage ${stage.number}: ${stage.title}` : `All ${STAGES.length} stages finished`}</p>
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {list.map(([label, value, detail]) => (
          <div key={label} className="px flex flex-col bg-sheet p-4">
            <dt className="font-bold">{label}</dt>
            <dd className="font-sign text-[32px] leading-tight">{value.toLocaleString("en")}</dd>
            {detail && <dd className="text-[15px] leading-snug text-muted">{detail}</dd>}
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-4">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Tama&apos;s house</h2>
        <TamaHouse home={home} name={name} />
        {furniture.length === 0 ? (
          <p>No furniture yet. Words {name} can write become furniture here.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {furniture.map((id) => {
              const { word, romaji, meaning } = furnitureOf(id);
              return (
                <li key={id} className="px flex items-center gap-4 bg-sheet p-3">
                  <SoundButton text={word} small />
                  <span className="leading-snug">
                    <strong lang="ja" className="block font-kana text-xl">{word}</strong>
                    <span data-romaji>{romaji} · </span>{meaning}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Badges</h2>
        {badges.length === 0 ? (
          <p>No badges yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-4">
            {badges.map((badge) => (
              <li key={badge.id} className="px flex flex-col bg-gold px-4 py-3 text-cocoa">
                <strong className="leading-tight">{badge.name}</strong>
                <span className="text-[15px] leading-snug">{badge.how}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** The house as its owner left it, with Tama at home by the door. */
function TamaHouse({ home, name }: { home: Shared["home"]; name: string }) {
  return (
    <div
      role="img"
      aria-label={`Inside ${name}'s Tama house, with ${plural(placed(home).length, "piece")} of furniture.`}
      className="house-view px max-w-[864px] overflow-hidden [container-type:inline-size]"
    >
      {/* Cut off just under the floor: the earth below is only for the street. */}
      <div className="overflow-hidden" style={{ height: `calc(100cqw * ${FLOOR + 8} / ${TAMA_WIDTH})` }}>
        <div style={{ "--u": `calc(100cqw / ${TAMA_WIDTH})`, height: `calc(var(--u) * ${ROOM_DEPTH})` } as React.CSSProperties}>
          <TamaHouseRoom home={home} />
        </div>
      </div>
    </div>
  );
}

const monthAndYear = (day: Day) => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

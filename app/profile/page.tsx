import { STAGES } from "@/lib/path/stages";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/profile/Avatar";
import { Badges } from "@/components/profile/Badges";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { StudyYear } from "@/components/profile/StudyYear";
import { nameOf } from "@/components/street/walk/names";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { readPicture } from "@/lib/profile/pictures";
import { getProfile, type Profile } from "@/lib/profile/server";
import { plural } from "@/lib/reviews/copy";
import type { Day } from "@/lib/reviews/schedule";
import { learnerClock } from "@/lib/reviews/server";
import { countFriends } from "@/lib/social/server";
import { LEVEL_NAMES } from "@/lib/street/save";
import { inkToPath } from "@/lib/strokes";

export const metadata = { title: "Profile | NihoLearn" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, friends] = await Promise.all([getProfile(user, await learnerClock()), countFriends(user.id)]);
  const { stage, badges, writing, town } = profile;
  const earned = badges.filter((badge) => badge.earned).length;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <PageHeading place="gate">Profile</PageHeading>
        <ProfileCard name={user.name} picture={readPicture(user.avatarUrl)}>
          <p>Learning here since {monthAndYear(profile.joined)}</p>
          <p>
            {stage ? (
              <Link href={`/path/${stage.number}`} className="inline-flex min-h-11 items-center font-bold text-main underline underline-offset-4">Stage {stage.number}: {stage.title}</Link>
            ) : (
              `All ${STAGES.length} stages finished`
            )}
          </p>
        </ProfileCard>
        <Numbers profile={profile} />
      </div>

      {friends && (
        <Part title="Friends" note={plural(friends.friends, "friend")}>
          {friends.asking > 0 && <p className="font-bold">{plural(friends.asking, "friend request")} waiting for you.</p>}
          <p>Add friends and visit each other&apos;s houses, or share your profile with a link.</p>
          <Button variant="second" href="/friends" className="self-start">Open friends</Button>
        </Part>
      )}

      <Part title="Days you studied">
        <StudyYear activity={profile.activity} today={profile.today} />
        <p>A missed day costs nothing.</p>
      </Part>

      <Part title="Badges" note={`${earned} of ${badges.length}`}>
        <Badges badges={badges} />
      </Part>

      <Part title="Your handwriting">
        {writing.length === 0 ? (
          <p>Letters you write from memory show here, in your own hand.</p>
        ) : (
          <ul className="grid grid-cols-5 gap-3 lg:grid-cols-10">
            {writing.map(({ character, ink }) => (
              <li key={character}><KanaSquare character={character} strokes={ink.map(inkToPath)} label={`${character}, written by you`} /></li>
            ))}
          </ul>
        )}
      </Part>

      <Part title="Your town" note={town ? `${town.money.toLocaleString("en")} yen` : undefined}>
        {town && town.people.length > 0 ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {town.people.map(({ who, level }) => (
              <li key={who} className="px flex items-center gap-3 bg-sheet p-3">
                <Avatar picture={who} className="w-12 shrink-0" />
                <span className="min-w-0 leading-snug"><strong className="block first-letter:uppercase">{nameOf(who)}</strong><span className="block first-letter:uppercase">{LEVEL_NAMES[level].english}</span></span>
              </li>
            ))}
          </ul>
        ) : (
          <p>Talk to people on your street and in the town. The ones you get to know show here.</p>
        )}
        <Button variant="second" href="/street" className="self-start">Open your street</Button>
      </Part>

      <nav aria-label="More about you" className="flex flex-wrap gap-4">
        <Button variant="second" href="/progress">Progress</Button>
        <Button variant="second" href="/settings">Settings</Button>
      </nav>
    </div>
  );
}

const monthAndYear = (day: Day) => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

function Part({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{title}</h2>
        {note && <p className="font-bold">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Numbers({ profile: { totals, currentRun, accuracy } }: { profile: Profile }) {
  const numbers: [name: string, value: number, detail: string][] = [
    ["Days in a row", currentRun, `Longest: ${plural(totals.longestRun, "day")}`],
    ["Days studied", totals.days, "In total"],
    ["Letters", totals.hiragana + totals.katakana, "Written from memory, of 92"],
    ["Words", totals.words, "Remembered"],
    ["Kanji", totals.kanji, "Written from memory"],
    ["Answers", totals.answers, accuracy === null ? "None yet" : `${accuracy}% right`],
  ];
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {numbers.map(([name, value, detail]) => (
        <div key={name} className="px flex flex-col bg-sheet p-4">
          <dt className="font-bold">{name}</dt>
          <dd className="font-sign text-[32px] leading-tight lg:text-[40px]">{value.toLocaleString("en")}</dd>
          <dd className="text-[15px] leading-snug text-muted">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AnswerColumns } from "@/components/admin/AnswerColumns";
import { MarkedSheet } from "@/components/admin/MarkedSheet";
import { PageHeading } from "@/components/ui/PageHeading";
import { isAdmin } from "@/lib/admin/access";
import { DAYS, getActivity, getContent, getHardSpots, getLearners, getSuggestions, type Suggestions } from "@/lib/admin/server";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Admin | NihoLearn", robots: { index: false, follow: false } };

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kuala_Lumpur" });
const link = "font-bold text-main underline underline-offset-4";

export default async function AdminPage() {
  const user = await requireUser();
  // Anyone else gets the same answer as for a page that does not exist.
  if (!isAdmin(user.id)) notFound();
  const [learners, activity, hard, suggestions, content] = await Promise.all([getLearners(), getActivity(), getHardSpots(), getSuggestions(), getContent()]);
  const waiting = suggestions.ok ? suggestions.list.filter((s) => s.open).length : null;

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-5">
        <PageHeading place="corner" back={{ label: "Settings", href: "/settings" }}>
          Admin
        </PageHeading>
        <p className="max-w-[24em] font-sign text-[22px] leading-snug text-balance lg:text-[30px]">
          <span className="block">{learners.today === 1 ? "1 person" : `${learners.today} people`} studied today.</span>
          {waiting !== null && (
            <span className="block">{waiting === 0 ? "No suggestions are waiting." : `${waiting} ${waiting === 1 ? "suggestion is" : "suggestions are"} waiting.`}</span>
          )}
        </p>
        <p className="text-muted">Only your account can open this. It shows no names or emails, and changes nothing.</p>
      </div>

      <Part title="Hardest to get right" note="Everyone's answers, all time. Circled in red: how many were wrong.">
        {hard.length === 0 ? <p>No wrong answers yet.</p> : <MarkedSheet spots={hard} />}
      </Part>

      <div className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-8">
        <Part title="Learners">
          <div className="px flex-1 bg-sheet p-4">
            <table className="w-full tabular-nums">
              <thead>
                <tr className="text-[15px] text-muted">
                  <td />
                  {["Today", "7 days", "30 days"].map((h) => (
                    <th key={h} scope="col" className="pb-2 text-end font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row name="Studied" values={[learners.today, learners.activeWeek, learners.activeMonth]} />
                <Row name="Joined" values={[learners.joinedToday, learners.week, learners.month]} />
              </tbody>
            </table>
            <dl className="mt-1 flex flex-col gap-2 border-t-[3px] border-tint pt-4">
              <Entry name="Accounts" value={learners.total} />
              <Entry name="Friendships" value={learners.friendships} />
              <Entry name="Public profiles" value={learners.publicProfiles} />
              <Entry name="Devices with reminders" value={learners.reminders} />
            </dl>
          </div>
        </Part>

        <Part
          title={`Last ${DAYS} days`}
          note={activity.total === 0 ? "No answers in this time." : `${activity.total} answers, ${Math.round((activity.right / activity.total) * 100)}% right.`}
        >
          <AnswerColumns days={activity.days} />
        </Part>
      </div>

      <Part title="Suggestions">
        <SuggestionList found={suggestions} />
      </Part>

      <Part title="What's in the app">
        <div className="px overflow-x-auto bg-sheet p-4">
          <table className="w-full tabular-nums">
            <thead>
              <tr>
                {["Level", "Words", "Kanji", "Stories", "Videos"].map((h, i) => (
                  <th key={h} scope="col" className={`pb-2 ${i ? "pl-2 text-end" : "text-left"}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.levels.map((row) => (
                <Row key={row.level} name={row.level} values={[row.words, row.kanji, row.stories, row.videos]} />
              ))}
            </tbody>
          </table>
        </div>
        <More title={`${content.unchecked.length} of ${content.stories} stories not yet checked by a fluent reader`}>
          {content.unchecked.map((story) => (
            <Item key={story.id} href={`/stories/${story.id}`}>
              {story.level}: {story.titleEnglish}
            </Item>
          ))}
        </More>
        <More title={`${content.videos.length} videos on the Watch page`}>
          {content.videos.map((video) => (
            <Item key={video.id} href={`/stories/watch/${video.id}`}>
              {video.level}: {video.title}
            </Item>
          ))}
        </More>
      </Part>
    </div>
  );
}

function Part({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{title}</h2>
        {note && <p className="text-[15px] text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Row({ name, values }: { name: string; values: number[] }) {
  return (
    <tr className="border-t-[3px] border-tint">
      <th scope="row" className="py-2 text-left">
        {name}
      </th>
      {values.map((value, i) => (
        <td key={i} className="py-2 pl-2 text-end text-[19px]">
          {value}
        </td>
      ))}
    </tr>
  );
}

/** A line of the account book: the name, dots, then the figure. */
function Entry({ name, value }: { name: string; value: number | null }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt>{name}</dt>
      <span aria-hidden className="flex-1 border-b-[3px] border-dotted border-line" />
      <dd className="text-[19px] tabular-nums">{value ?? "not set up"}</dd>
    </div>
  );
}

function More({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details>
      <summary className="min-h-11 cursor-pointer py-2.5 font-bold">{title}</summary>
      <ul className="columns-1 gap-8 sm:columns-2 lg:columns-3">{children}</ul>
    </details>
  );
}

function Item({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li className="break-inside-avoid">
      <Link href={href} prefetch={false} className={`inline-flex min-h-11 items-center break-words ${link}`}>
        <span>{children}</span>
      </Link>
    </li>
  );
}

function SuggestionList({ found }: { found: Suggestions }) {
  if (!found.ok) {
    return <p>{found.reason === "closed" ? "The suggestion box is closed here: its GitHub token is not set." : "GitHub did not answer. Reload to try again."}</p>;
  }
  if (found.list.length === 0) return <p>No suggestions yet. They appear here when someone uses the suggestion box.</p>;
  return (
    <ul className="board">
      {found.list.map((s) => (
        <li key={s.url} className="flex min-w-0 flex-col gap-1 py-3">
          <p className="break-words whitespace-pre-wrap">{s.text}</p>
          <p className="flex flex-wrap items-center gap-x-4 text-[15px] text-muted">
            <span>
              Sent {date.format(new Date(s.sentAt))}
              {!s.open && ", closed"}
            </span>
            <a href={s.url} className={`inline-flex min-h-11 items-center ${link}`}>
              {s.open ? "Answer on GitHub" : "See on GitHub"}
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}

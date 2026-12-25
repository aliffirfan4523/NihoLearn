import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHeading } from "@/components/ui/PageHeading";
import { isAdmin } from "@/lib/admin/access";
import { DAYS, getActivity, getContent, getHardSpots, getLearners, getSuggestions, type Suggestions } from "@/lib/admin/server";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Admin | NihoLearn", robots: { index: false, follow: false } };

const MISTAKES: Record<string, string> = { order: "stroke order", direction: "stroke direction", shape: "shape" };
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kuala_Lumpur" });
const link = "font-bold text-main underline underline-offset-4";

export default async function AdminPage() {
  const user = await requireUser();
  // Anyone else gets the same answer as for a page that does not exist.
  if (!isAdmin(user.id)) notFound();
  const [learners, activity, hard, suggestions, content] = await Promise.all([getLearners(), getActivity(), getHardSpots(), getSuggestions(), getContent()]);
  const busiest = Math.max(1, ...activity.days.map((d) => d.count));

  return (
    <div className="flex flex-col gap-10">
      <PageHeading place="corner" back={{ label: "Settings", href: "/settings" }} intro="Only your account can open this page. It shows counts, never names or emails, and changes nothing.">
        Admin
      </PageHeading>

      <Part title="Learners">
        <Figures
          list={[
            ["Accounts", learners.total],
            ["New in 7 days", learners.week],
            ["New in 30 days", learners.month],
            ["Active today", learners.today],
            ["Active in 7 days", learners.activeWeek],
            ["Active in 30 days", learners.activeMonth],
            ["Friendships", learners.friendships],
            ["Public profiles", learners.publicProfiles],
            ["Devices with reminders", learners.reminders],
          ]}
        />
      </Part>

      <Part title={`Answers, last ${DAYS} days`}>
        <p>
          {activity.total === 0 ? "No answers in this time." : `${activity.total} answers, ${Math.round((activity.right / activity.total) * 100)}% right.`}
        </p>
        <ol className="px flex flex-col gap-1.5 bg-sheet p-4">
          {activity.days.map((d) => (
            <li key={d.day} className="flex items-center gap-3 text-[15px]">
              <span className="w-14 shrink-0 text-muted">{date.format(new Date(`${d.day}T12:00:00+08:00`))}</span>
              <span aria-hidden className="h-3.5 flex-1">
                <span className="block h-full bg-main" style={{ width: `${(d.count / busiest) * 100}%` }} />
              </span>
              <span className="w-12 shrink-0 text-end tabular-nums">{d.count}</span>
            </li>
          ))}
        </ol>
      </Part>

      <Part title="Where learners struggle">
        {hard.length === 0 ? (
          <p>No wrong answers yet.</p>
        ) : (
          <ul className="board">
            {hard.map((spot) => (
              <li key={spot.key} className="flex items-center gap-4 p-3">
                <span lang="ja" className="min-w-16 font-kana text-[28px] leading-tight font-semibold">
                  {spot.label}
                </span>
                <span className="leading-snug">
                  <strong className="block">
                    Wrong {spot.wrong} of {spot.asked}
                  </strong>
                  <span className="block text-[15px] text-muted">
                    {spot.kind}
                    {spot.mistake && `, mostly ${MISTAKES[spot.mistake] ?? spot.mistake}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Part>

      <Part title="Suggestions">
        <SuggestionList found={suggestions} />
      </Part>

      <Part title="Content">
        <div className="px overflow-x-auto bg-sheet p-4">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr>
                {["Level", "Words", "Kanji", "Stories", "Videos"].map((h) => (
                  <th key={h} scope="col" className="py-1.5 pr-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.levels.map((row) => (
                <tr key={row.level} className="border-t border-line">
                  <th scope="row" className="py-1.5 pr-3">
                    {row.level}
                  </th>
                  <td className="pr-3">{row.words}</td>
                  <td className="pr-3">{row.kanji}</td>
                  <td className="pr-3">{row.stories}</td>
                  <td>{row.videos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <details>
          <summary className="min-h-11 cursor-pointer py-2.5 font-bold">
            {content.unchecked.length} of {content.stories} stories not yet checked by a fluent reader
          </summary>
          <ul className="flex flex-col">
            {content.unchecked.map((story) => (
              <li key={story.id}>
                <Link href={`/stories/${story.id}`} prefetch={false} className={`inline-flex min-h-11 items-center ${link}`}>
                  {story.level}: {story.titleEnglish}
                </Link>
              </li>
            ))}
          </ul>
        </details>
        <details>
          <summary className="min-h-11 cursor-pointer py-2.5 font-bold">{content.videos.length} videos on the Watch page</summary>
          <ul className="flex flex-col">
            {content.videos.map((video) => (
              <li key={video.id}>
                <Link href={`/stories/watch/${video.id}`} prefetch={false} className={`inline-flex min-h-11 items-center break-words ${link}`}>
                  {video.level}: {video.title}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </Part>
    </div>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{title}</h2>
      {children}
    </section>
  );
}

function Figures({ list }: { list: [string, number | null][] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {list.map(([name, value]) => (
        <div key={name} className="px flex flex-col-reverse justify-end bg-sheet p-3">
          <dt className="text-[15px] leading-snug text-muted">{name}</dt>
          <dd className="font-sign text-[28px] leading-tight">{value ?? "–"}</dd>
        </div>
      ))}
    </dl>
  );
}

function SuggestionList({ found }: { found: Suggestions }) {
  if (!found.ok) {
    return <p>{found.reason === "closed" ? "The suggestion box is closed here: its GitHub token is not set." : "GitHub did not answer. Reload to try again."}</p>;
  }
  if (found.list.length === 0) return <p>No suggestions yet.</p>;
  return (
    <ul className="flex flex-col gap-4">
      {found.list.map((s) => (
        <li key={s.url} className="px flex min-w-0 flex-col gap-2 bg-sheet p-4">
          <p className="text-[15px] text-muted">
            {date.format(new Date(s.sentAt))} · {s.open ? "Open" : "Closed"}
          </p>
          <p className="break-words whitespace-pre-wrap">{s.text}</p>
          <a href={s.url} className={`inline-flex min-h-11 items-center self-start ${link}`}>
            Answer or close on GitHub
          </a>
        </li>
      ))}
    </ul>
  );
}

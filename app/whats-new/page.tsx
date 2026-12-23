import { TextPage } from "@/components/ui/TextPage";
import { releaseDate, releases } from "@/lib/whats-new";

export const metadata = {
  title: "What's new | NihoLearn",
  description: "New features and changes in NihoLearn.",
};

export default function WhatsNewPage() {
  return (
    <TextPage title="What's new" intro="New features and changes, newest first.">
      {releases.map(({ date, changes }) => (
        <section key={date}>
          <h2>
            <time dateTime={date}>{releaseDate(date)}</time>
          </h2>
          <ul>
            {changes.map(({ title, text }) => (
              <li key={title}>
                <strong>{title}.</strong> {text}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </TextPage>
  );
}

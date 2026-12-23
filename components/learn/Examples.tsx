import { SoundButton } from "@/components/ui/SoundButton";

/** Sentences to hear, each with its reading and meaning. */
export function Examples({ examples }: { examples: { japanese: string; reading: string; english: string }[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {examples.map((example) => (
        <li key={example.japanese} className="flex items-center gap-4">
          <SoundButton small text={example.japanese} />
          <div>
            <p lang="ja" className="font-kana text-xl font-semibold">{example.japanese}</p>
            <p lang="ja" className="text-muted">{example.reading}</p>
            <p>{example.english}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

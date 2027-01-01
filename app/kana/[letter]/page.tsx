import { notFound } from "next/navigation";
import { BackLink } from "@/components/learn/BackLink";
import { SavedKanaWriter } from "@/components/learn/SavedKanaWriter";
import { StrokeOrder } from "@/components/learn/StrokeOrder";
import { Ja } from "@/components/path/Ja";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { RedCircle } from "@/components/ui/Marks";
import { SoundButton } from "@/components/ui/SoundButton";
import { requireUser } from "@/lib/auth";
import { BASIC_ROWS, DAKUTEN_ROWS } from "@/lib/kana-groups";
import { kanaMnemonicMap } from "@/lib/data/kana-mnemonics";
import { prisma } from "@/lib/db";
import { getStatusLookup } from "@/lib/learn/server";
import { tidyHint, tidyMeaning } from "@/lib/reviews/server";
import { STATUS_LABEL } from "@/lib/learn/status";
import { canTrace, kanaPaths } from "@/lib/strokes";

type Props = { params: Promise<{ letter: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${decodeURIComponent((await params).letter)} | NihoLearn` };
}

export default async function LetterPage({ params }: Props) {
  const user = await requireUser();
  const character = decodeURIComponent((await params).letter);
  const kana = await prisma.kana.findFirst({ where: { character } });
  if (!kana) notFound();

  const status = (await getStatusLookup(user.id, "kana"))(kana.id);
  const example = kanaMnemonicMap[character];
  const parts = [...character];
  const isKatakana = kana.type === "katakana";

  return (
    <div className="flex flex-col gap-4">
      <BackLink href={isKatakana ? "/kana/katakana" : "/kana"}>Back to {kana.type}</BackLink>
      <div className="flex flex-col gap-8 lg:flex-row lg:gap-14">
        <div className="flex w-full max-w-[380px] shrink-0 flex-col gap-5 self-center lg:self-start">
          {canTrace(character) ? (
            <SavedKanaWriter key={character} userId={user.id} kanaId={kana.id} character={character} romaji={kana.romaji} />
          ) : (
            <div className="grid grid-cols-2">
              {parts.map((part, i) => (
                <KanaSquare key={part} character={part} className={i > 0 ? "border-l-0" : undefined} />
              ))}
            </div>
          )}
          {BASIC_ROWS.concat(DAKUTEN_ROWS).includes(kana.row) && (
            <Button variant="second" href={`/kana/ways?script=${kana.type}&row=${kana.row}`} full>Six ways to learn this row</Button>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-7">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4">
              <h1 className="font-sign text-[56px] leading-none lg:text-[72px]">
                <span lang="ja" className="font-kana font-semibold">
                  {character}
                </span>{" "}
                {kana.romaji}
              </h1>
              <SoundButton text={character} />
            </div>
            <p className="flex items-center gap-2 text-[17px]">
              {status === "known" && <RedCircle label="" className="size-5" />}
              {STATUS_LABEL[status]}. {isKatakana ? "Katakana" : "Hiragana"}.
            </p>
          </div>

          {example && (
            <>
              <section className="flex flex-col gap-1.5">
                <h2 className="font-sign text-xl leading-tight">Remember it</h2>
                <p className="text-[17px] leading-relaxed"><Ja>{tidyHint(example.mnemonic)}</Ja></p>
              </section>
              <section className="flex flex-col gap-1.5">
                <h2 className="font-sign text-xl leading-tight">You will see it in</h2>
                <ul className="board">
                  {[example, example.secondaryWord].filter((word) => word !== undefined).map((word) => (
                    <li key={word.word} className="flex items-center gap-4 py-3">
                      <span lang="ja" className="min-w-24 font-kana text-[30px] leading-tight font-semibold">
                        {word.word}
                      </span>
                      <span className="flex-1 text-[17px]">
                        <strong data-romaji>{word.wordRomaji}</strong> <span className="text-muted">{tidyMeaning(word.meaning).toLowerCase()}</span>
                      </span>
                      <SoundButton small text={word.word} />
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}

          <section className="flex flex-col gap-3">
            <h2 className="font-sign text-xl leading-tight">Stroke order</h2>
            {parts.map((part) =>
              kanaPaths[part] ? (
                <div key={part} className="max-w-[380px]">
                  <StrokeOrder character={part} strokes={kanaPaths[part]} />
                </div>
              ) : (
                <p key={part}>
                  The small <span lang="ja">{part}</span> is written like the full-size letter, only smaller.
                </p>
              ),
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

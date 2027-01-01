import { KanaChart } from "@/components/learn/KanaChart";
import { LevelTabs } from "@/components/learn/LevelTabs";
import { StatusKey } from "@/components/learn/StatusKey";
import { Ja } from "@/components/path/Ja";
import { Button } from "@/components/ui/Button";
import { Fold } from "@/components/ui/Fold";
import { PageHeading } from "@/components/ui/PageHeading";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BASIC_ROWS, COMBO_ROWS, DAKUTEN_ROWS } from "@/lib/kana-groups";
import { letterOrder } from "@/lib/reviews/lesson";
import { getStatusLookup } from "@/lib/learn/server";
import { countStatuses, describeCount } from "@/lib/learn/status";

const TYPES = [
  { label: "Hiragana", href: "/kana" },
  { label: "Katakana", href: "/kana/katakana" },
];

export async function KanaPage({ type }: { type: "hiragana" | "katakana" }) {
  const user = await requireUser();
  const [kana, statusOf] = await Promise.all([
    prisma.kana.findMany({ where: { type } }),
    getStatusLookup(user.id, "kana"),
  ]);
  const letters = kana.map((k) => ({ ...k, status: statusOf(k.id) }));
  const basic = letters.filter((letter) => BASIC_ROWS.includes(letter.row));
  const nextRow = BASIC_ROWS.find((row) => basic.some((letter) => letter.row === row && letter.status === "new"));

  return (
    <div className="flex flex-col gap-7">
      <PageHeading>Kana</PageHeading>
      <div className="flex flex-col gap-5">
        <LevelTabs current="/kana" />
        <SegmentedLinks label="Kana type" items={TYPES} current={type === "hiragana" ? "/kana" : "/kana/katakana"} />
        <p className="text-lg">{describeCount(countStatuses(basic.map((letter) => letter.status)))}</p>
      </div>
      <div className="flex flex-col-reverse gap-6 lg:flex-row lg:gap-12">
        <div className="flex min-w-0 flex-1 flex-col gap-5 lg:max-w-[560px]">
          <KanaChart title={`Basic ${type}`} rows={BASIC_ROWS} letters={basic} />
          <Fold title={<h2 className="font-sign text-[20px] leading-tight lg:text-[24px]">Marked sounds</h2>} about={type === "hiragana" ? <Ja>が, ざ, ぱ and the rest</Ja> : <Ja>ガ, ザ, パ and the rest</Ja>}>
            <div className="flex flex-col gap-4 border-t-[3px] border-tint p-3 sm:p-4">
              <p className="text-muted">
                Two small lines or a circle change the sound:{" "}
                <Ja>{type === "hiragana" ? "か ka becomes が ga, は ha becomes ぱ pa." : "カ ka becomes ガ ga, ハ ha becomes パ pa."}</Ja>
              </p>
              <KanaChart title={`Marked ${type}`} rows={DAKUTEN_ROWS} letters={letters} />
            </div>
          </Fold>
          <Fold title={<h2 className="font-sign text-[20px] leading-tight lg:text-[24px]">Combined sounds</h2>} about={type === "hiragana" ? <Ja>きゃ, しゅ, ちょ and the rest</Ja> : <Ja>キャ, シュ, チョ and the rest</Ja>}>
            <div className="flex flex-col gap-4 border-t-[3px] border-tint p-3 sm:p-4">
              <p className="text-muted">
                A small second letter joins the first: <Ja>{type === "hiragana" ? "き ki and small ゃ make きゃ kya." : "キ ki and small ャ make キャ kya."}</Ja>
              </p>
              <KanaChart title={`Combined ${type}`} rows={COMBO_ROWS} letters={letters} glides />
            </div>
          </Fold>
        </div>
        <div className="flex flex-col gap-6 lg:w-[300px] lg:shrink-0 lg:pt-8">
          <Button variant="second" href={`/kana/ways?script=${type}${nextRow ? `&row=${nextRow}` : ""}`} full>Six ways to learn</Button>
          <StatusKey known="Written from memory on 3 different days" />
          {nextRow && (
            <Button ahead variant="start" href={`/lesson?row=${nextRow}&script=${type}`} full>
              <span>Learn <span lang="ja">{letterOrder(letters.filter((letter) => letter.row === nextRow)).map((letter) => letter.character).join("")}</span></span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { verbs } from "@/lib/everyday/verbs";
import { FORM_SETS, verbRound, type FormSet } from "@/lib/practice/conjugate";
import { pick, type Query } from "@/lib/practice/links";
import { ROUND } from "@/lib/practice/server";

export const metadata = { title: "Verb forms | NihoLearn" };

const SETS = Object.keys(FORM_SETS) as FormSet[];
const link = (set: string) => `/practice/conjugation?forms=${set}`;
const INTRO: Record<FormSet, string> = {
  spoken: "The short forms people use when they talk: ～てる, ～ちゃった, ～なきゃ and ～とく.",
  basic: "The forms you need first: ～ます, ～ない, ～た, ～なかった and ～て.",
  next: "Want to, can, let's, if, and the passive and causative.",
};

export default async function VerbFormsPage({ searchParams }: { searchParams: Promise<{ forms?: Query }> }) {
  const user = await requireUser();
  const set = pick((await searchParams).forms, SETS);

  return (
    <PracticeFrame art="verbs" title="Verb forms" intro={INTRO[set]}>
      <SegmentedLinks label="Forms" items={SETS.map((s) => ({ label: FORM_SETS[s].label, href: link(s) }))} current={link(set)} />
      <Round key={crypto.randomUUID()} steps={verbRound(verbs, set, ROUND)} userId={user.id} activity="verb-forms" />
    </PracticeFrame>
  );
}

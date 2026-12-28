import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { verbs } from "@/lib/everyday/verbs";
import { FORM_SETS, typedVerbStep, verbRound, type FormSet } from "@/lib/practice/conjugate";
import { pick, type Query } from "@/lib/practice/links";
import { ROUND } from "@/lib/practice/server";

export const metadata = { title: "Verb forms | NihoLearn" };

const SETS = Object.keys(FORM_SETS) as FormSet[];
const link = (set: string, answer: string) => `/practice/conjugation?forms=${set}${answer === "type" ? "&answer=type" : ""}`;
const ANSWERS = [{ value: "pick", label: "Pick it" }, { value: "type", label: "Type it" }] as const;
const INTRO: Record<FormSet, string> = {
  spoken: "The short forms people use when they talk: ～てる, ～ちゃった, ～なきゃ and ～とく.",
  basic: "The forms you need first: ～ます, ～ない, ～た, ～なかった and ～て.",
  next: "Want to, can, let's, if, and the passive and causative.",
};

export default async function VerbFormsPage({ searchParams }: { searchParams: Promise<{ forms?: Query; answer?: Query }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const set = pick(query.forms, SETS);
  const answer = pick(query.answer, ANSWERS.map((a) => a.value));
  const steps = answer === "type" ? verbRound(verbs, set, ROUND, Math.random, typedVerbStep) : verbRound(verbs, set, ROUND);

  return (
    <PracticeFrame art="verbs" title="Verb forms" intro={INTRO[set]}>
      <SegmentedLinks label="Forms" items={SETS.map((s) => ({ label: FORM_SETS[s].label, href: link(s, answer) }))} current={link(set, answer)} />
      <SegmentedLinks label="Answer by" items={ANSWERS.map((a) => ({ label: a.label, href: link(set, a.value) }))} current={link(set, answer)} />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="verb-forms" />
    </PracticeFrame>
  );
}

import { NothingReady } from "@/components/practice/NothingReady";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { wordTest } from "@/lib/learn/ways";
import { getKanaWords, getReadableKana } from "@/lib/learn/ways-server";

export const metadata = { title: "Word test | NihoLearn" };

export default async function WordTestPage() {
  const user = await requireUser();
  const [{ reached, recent }, words] = await Promise.all([getReadableKana(user), getKanaWords()]);
  // Someone who already reads kana has no newest letters: every word will do.
  const steps = wordTest(recent.length > 0 ? recent : reached, reached, words);
  return (
    <PracticeFrame art="cards" title="Word test" intro="Real words from your letters, new ones mixed with old.">
      {steps.length >= 4 ? (
        <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="word-test" />
      ) : (
        <NothingReady title="Not enough letters yet" href="/lesson" action="Go to your lesson">
          Learn a few more letters and they will spell words you can be tested on.
        </NothingReady>
      )}
    </PracticeFrame>
  );
}

import type { ExamQuestion } from "@/lib/exam/types";

const WHO = { n: "", f: "Woman: ", m: "Man: " };

/** What the recording said, for reading afterwards. */
export function Script({ question }: { question: ExamQuestion }) {
  if (!question.script) return null;
  return (
    <details className="px bg-sheet px-4 py-2.5">
      <summary className="min-h-8 cursor-pointer font-bold">What you heard</summary>
      <div className="flex flex-col gap-1.5 pt-1.5">
        {question.script.map((line, i) => (
          <p key={i}>{WHO[line.who]}<span lang="ja">{line.text}</span></p>
        ))}
      </div>
    </details>
  );
}

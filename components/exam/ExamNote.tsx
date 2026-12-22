import { EXAM_CHECKED_BY } from "@/lib/exam/about";

/** Says who checked the Japanese, or that nobody has yet. */
export function ExamNote() {
  if (EXAM_CHECKED_BY) return <p>The Japanese here was checked by {EXAM_CHECKED_BY}.</p>;
  return (
    <p className="px bg-start-soft px-4 py-3 text-[15px]">
      This Japanese was written with AI and has not been checked by a fluent speaker yet. If something looks wrong, it may be.
    </p>
  );
}

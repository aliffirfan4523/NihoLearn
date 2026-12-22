// Prints what every listening recording says, as JSON. make-exam-audio.py reads it.
import { fullScript } from "@/lib/exam/content/build";
import { EXAMS } from "@/lib/exam/exams";

const listening = Object.values(EXAMS).flatMap((exam) => exam.questions.filter((q) => q.part === "listening"));
console.log(JSON.stringify(listening.map((q) => ({ id: q.id, lines: fullScript(q) }))));

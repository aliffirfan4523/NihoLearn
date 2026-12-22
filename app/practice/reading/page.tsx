import { redirect } from "next/navigation";

// Stories have their own page now. Old links and bookmarks still work.
export default function ReadingPracticePage() {
  redirect("/stories");
}

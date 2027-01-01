import { connection } from "next/server";
import { SuggestForm } from "@/components/suggest/SuggestForm";
import { TextPage } from "@/components/ui/TextPage";
import { suggestionsOpen } from "@/lib/suggest/server";

export const metadata = {
  title: "Suggest something | NihoLearn",
  description: "Tell us what would make NihoLearn better. No account needed.",
};

export default async function SuggestPage() {
  // Read the setting when the page is opened, not when the site is built.
  await connection();
  return (
    <TextPage title="Suggest something" intro="An idea, a mistake or something confusing. You don't need an account.">
      {suggestionsOpen() ? <SuggestForm /> : <p>The suggestion box is closed right now. Please come back soon.</p>}
    </TextPage>
  );
}

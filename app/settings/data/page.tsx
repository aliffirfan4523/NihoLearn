import { DeleteData } from "@/components/settings/DeleteData";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Your data | NihoLearn" };

export default async function YourDataPage() {
  const user = await requireUser();
  return (
    <div className="flex flex-col gap-8">
      <PageHeading place="corner" back={{ label: "Back to settings", href: "/settings" }}>Your data</PageHeading>
      <section className="flex max-w-[40em] flex-col items-start gap-3">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Download it</h2>
        <p>One file with your account details, every answer, your handwriting, what you marked and your settings.</p>
        <a
          href="/api/user/data"
          download
          className="inline-flex min-h-13 items-center px-key bg-main px-6 pt-3 pb-4 text-[17px] font-black text-on-main"
        >
          Download my data
        </a>
      </section>
      <section className="flex max-w-[40em] flex-col items-start gap-3">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Take your words to Anki</h2>
        <p>The words and kanji in your reviews, with their readings and meanings. In Anki, choose Import and pick the file.</p>
        <a
          href="/api/user/words"
          download
          className="inline-flex min-h-13 items-center px-key bg-sheet px-6 pt-3 pb-4 text-[17px] font-black"
        >
          Download my words
        </a>
      </section>
      <section className="flex max-w-[40em] flex-col gap-3 px bg-sheet p-5 lg:p-7">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Delete it</h2>
        <p>
          This removes every answer, your street and handwriting, what you marked and your settings. It cannot be undone, so download a copy first if you may want it.
        </p>
        <p>Your sign-in, which is your email address and password or Google link, stays. You can log in again and start from nothing.</p>
        <DeleteData userId={user.id} />
      </section>
    </div>
  );
}

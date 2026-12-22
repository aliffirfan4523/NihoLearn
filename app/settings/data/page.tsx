import { BackLink } from "@/components/learn/BackLink";
import { DeleteData } from "@/components/settings/DeleteData";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Your data | NihoLearn" };

export default async function YourDataPage() {
  const user = await requireUser();
  return (
    <div className="flex flex-col gap-8">
      <div>
        <BackLink href="/settings">Back to settings</BackLink>
        <PageHeading>Your data</PageHeading>
      </div>
      <section className="flex max-w-[40em] flex-col items-start gap-3">
        <h2 className="text-2xl font-bold">Download it</h2>
        <p>One file with your account details, every answer, your handwriting, what you marked and your settings.</p>
        <a
          href="/api/user/data"
          download
          className="inline-flex min-h-13 items-center rounded-[10px] bg-main px-6 text-[17px] font-bold text-on-main transition hover:opacity-90"
        >
          Download my data
        </a>
      </section>
      <section className="flex max-w-[40em] flex-col gap-3 border-t-[1.5px] border-line pt-7">
        <h2 className="text-2xl font-bold">Delete it</h2>
        <p>
          This removes every answer, your street and handwriting, what you marked and your settings. It cannot be undone, so download a copy first if you may want it.
        </p>
        <p>Your sign-in, which is your email address and password or Google link, stays. You can log in again and start from nothing.</p>
        <DeleteData userId={user.id} />
      </section>
    </div>
  );
}

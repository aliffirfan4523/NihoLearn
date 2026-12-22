import { NewPassword } from "@/components/auth/PasswordForms";
import { BackLink } from "@/components/learn/BackLink";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "New password | NihoLearn" };

export default async function NewPasswordPage() {
  await requireUser();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <BackLink href="/settings">Back to settings</BackLink>
        <PageHeading>New password</PageHeading>
      </div>
      <NewPassword />
    </div>
  );
}

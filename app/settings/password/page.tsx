import { NewPassword } from "@/components/auth/PasswordForms";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "New password | NihoLearn" };

export default async function NewPasswordPage() {
  await requireUser();
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" back={{ label: "Back to settings", href: "/settings" }}>New password</PageHeading>
      <NewPassword />
    </div>
  );
}

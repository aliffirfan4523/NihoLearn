import { AuthPage } from "@/components/auth/AuthPage";
import { AskForReset } from "@/components/auth/PasswordForms";

export const metadata = { title: "Set a new password | NihoLearn" };

export default function ResetPage() {
  return (
    <AuthPage title="Set a new password" intro="We email you a link. It opens a page where you pick a new one.">
      <AskForReset />
    </AuthPage>
  );
}

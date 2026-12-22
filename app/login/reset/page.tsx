import { AuthFrame } from "@/components/auth/AuthFrame";
import { AskForReset } from "@/components/auth/PasswordForms";

export const metadata = { title: "Set a new password | NihoLearn" };

export default function ResetPage() {
  return (
    <AuthFrame title="Set a new password" intro="We email you a link. It opens a page where you pick a new one.">
      <AskForReset />
    </AuthFrame>
  );
}

import { Landing } from "@/components/landing/Landing";
import { Today } from "@/components/today/Today";
import { getCurrentUser, requireUser } from "@/lib/auth";

export const metadata = {
  title: "NihoLearn",
  description: "Learn to write Japanese kana, one stroke at a time.",
};

export default async function HomePage() {
  if (!(await getCurrentUser())) return <Landing />;
  return <Today user={await requireUser()} />;
}

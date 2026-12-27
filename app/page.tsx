import { Suspense } from "react";
import { Landing } from "@/components/landing/Landing";
import { Today } from "@/components/today/Today";
import Loading from "@/components/ui/Loading";
import { getCurrentUser, requireUser } from "@/lib/auth";

export const metadata = {
  title: "NihoLearn | Write Japanese. Build your street.",
  description: "Learn to write Japanese kana, one stroke at a time, and build a town from what you know.",
};

export default async function HomePage() {
  if (!(await getCurrentUser())) return <Landing />;
  const user = await requireUser();
  return (
    <Suspense fallback={<Loading />}>
      <Today user={user} />
    </Suspense>
  );
}

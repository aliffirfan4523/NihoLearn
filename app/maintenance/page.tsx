import { Tama } from "@/components/street/Tama";
import { Notice } from "@/components/ui/Notice";

export const metadata = { title: "Back soon | NihoLearn" };

export default function MaintenancePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[620px] flex-col justify-center px-5">
      <Notice headingLevel="h1" picture={<Tama pose="sleep" decorative />} title="NihoLearn is closed for repairs">
        <p>Your progress is safe. Please come back in a little while.</p>
        <p className="mt-2">
          Something urgent?{" "}
          <a href="mailto:aliffirfan4523@gmail.com" className="font-bold text-main underline underline-offset-4">
            Write to us
          </a>
          .
        </p>
      </Notice>
    </main>
  );
}

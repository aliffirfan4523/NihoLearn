import { TextPage } from "@/components/ui/TextPage";

export const metadata = {
  title: "Terms of Service | NihoLearn",
  description: "Terms of service for utilizing the NihoLearn Japanese language study platform.",
};

export default function TermsOfServicePage() {
  return (
    <TextPage title="Terms of Service" intro="Please read these terms carefully before using NihoLearn. Last updated: 8/17/2026">
      <section>
        <h2>1. Terms</h2>
        <p>
          By accessing the website at https://niholearn.com (or any local or official subdomain
          of this service), you agree to be bound by these terms of service, all applicable laws
          and regulations, and agree that you are responsible for compliance with any applicable local laws.
        </p>
      </section>

      <section>
        <h2>2. User Accounts</h2>
        <p>
          When you create an account with us, you must provide accurate, complete, and current information.
          Failure to do so constitutes a breach of the Terms, which may result in immediate termination
          of your account. You are responsible for safeguarding your password and credentials.
        </p>
      </section>

      <section>
        <h2>3. Content and Conduct</h2>
        <p>
          Our Service allows you to learn Japanese through interactive progress tracking, practice drills,
          mock exams, and vocabulary/kanji/grammar sheets. You agree not to distribute, copy, or scrape
          any learning resources, data tables, or proprietary modules without authorization.
        </p>
      </section>

      <section>
        <h2>4. Disclaimer and Learning Outcomes</h2>
        <p>
          NihoLearn is a self-study platform that provides tools and resources for learning Japanese.
          However, we make no guarantees or warranties regarding the effectiveness of our learning methods,
          the rate of your progress, or your success in passing official JLPT certification exams.
        </p>
      </section>

      <section>
        <h2>5. Governing Law</h2>
        <p>
          These Terms shall be governed by and construed in accordance with the laws of France (or the jurisdiction
          governing the service operations), without regard to its conflict of law provisions.
        </p>
      </section>
    </TextPage>
  );
}

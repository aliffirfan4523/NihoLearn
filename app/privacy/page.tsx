import { TextPage } from "@/components/ui/TextPage";

export const metadata = {
  title: "Privacy Policy | NihoLearn",
  description: "Building your Japanese island with trust and transparency.",
};

export default function PrivacyPolicyPage() {
  return (
    <TextPage title="Privacy Policy" intro="Building your Japanese island with trust and transparency. Last updated: 22/05/2025">
      <section>
        <h2>Our Commitment to Your Privacy</h2>
        <p>
          Your journey to mastering Japanese is personal, and so is your data. At NihoLearn, we
          believe in being transparent about how we handle your information while you build your
          virtual Japanese learning environment.
        </p>
        <p>
          This policy outlines our practices for collecting, using, and protecting your data as you
          use our platform at niholearn.com. By joining our community, you&apos;re trusting us with your
          information, and we take that trust seriously.
        </p>
      </section>

      <section>
        <h2>Essential Data We Need</h2>
        <p>To create your personalized Japanese learning experience, we need certain information:</p>
        <ul>
          <li>
            <strong>Account Basics:</strong> Your email for account access, a secure password you
            create, and your chosen display name.
          </li>
          <li>
            <strong>Learning Data:</strong> Your study progress, learning preferences, and customization
            choices.
          </li>
        </ul>
      </section>

      <section>
        <h2>How Your Data Helps Us Help You</h2>
        <p>Every piece of information we collect serves a specific purpose in enhancing your learning journey:</p>
        <ul>
          <li>
            <strong>Personalized Learning Path:</strong> We track your progress to adjust difficulty
            levels and recommend appropriate study materials.
          </li>
          <li>
            <strong>Progress Tracking:</strong> Your preferences help us save and evolve your learning
            environment and stats.
          </li>
          <li>
            <strong>Service Improvements:</strong> Usage patterns help us identify areas where we can make the platform more effective.
          </li>
        </ul>
      </section>

      <section>
        <h2>Keeping Your Data Safe</h2>
        <p>
          Security is our priority. We limit access to user data only to essential systems and
          continuously monitor for potential issues.
        </p>
      </section>

      <section>
        <h2>Tools We Trust</h2>
        <p>To provide you with the best learning experience, we partner with trusted services:</p>
        <ul>
          <li>Google Analytics for platform insights.</li>
          <li>PostHog for anonymous usage analytics.</li>
          <li>Prisma and Supabase for secure data storage.</li>
        </ul>
      </section>

      <section>
        <h2>Your Privacy Choices</h2>
        <p>
          You&apos;re in control of your data. You can update or correct your information through your account settings
          at any time. To request data erasure, please contact us at support@niholearn.com.
        </p>
      </section>
    </TextPage>
  );
}

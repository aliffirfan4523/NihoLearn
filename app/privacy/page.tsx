import { TextPage } from "@/components/ui/TextPage";

export const metadata = {
  title: "Privacy Policy | NihoLearn",
  description: "Building your Japanese island with trust and transparency.",
};

export default function PrivacyPolicyPage() {
  return (
    <TextPage title="Privacy Policy" intro="Building your Japanese island with trust and transparency. Last updated: 24/12/2026">
      <section>
        <h2>Our Commitment to Your Privacy</h2>
        <p>
          Your journey to mastering Japanese is personal, and so is your data. At NihoLearn, we
          believe in being transparent about how we handle your information while you build your
          virtual Japanese learning environment.
        </p>
        <p>
          This policy outlines our practices for collecting, using, and protecting your data as you
          use our platform at niholearn.chiai.my. By joining our community, you&apos;re trusting us with your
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
            <strong>Learning Data:</strong> Your answers and mistakes, the letters you write by hand, your study
            times, and your learning preferences.
          </li>
          <li>
            <strong>Reminders:</strong> If you turn on the daily reminder, we keep your device&apos;s notification
            address, the hour you chose and your time zone. Your browser&apos;s notification service (for example Google,
            Apple or Mozilla) delivers the message. Turn it off and we delete them.
          </li>
          <li>
            <strong>On your device:</strong> Copies of pages you opened are kept there so the app can open offline.
            Logging out removes them.
          </li>
          <li>
            <strong>Google Log In:</strong> If you log in with Google, we receive your email, name and picture from Google.
            The sign-up and log-in pages load Google&apos;s button from Google, so Google sees that your browser opened
            them and may use its own cookies.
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
        <h2>Speaking Your Replies</h2>
        <p>
          In a talk you can say your reply instead of tapping it. The microphone is only on after you press Speak, and you
          are told this first. Your browser turns your voice into text: Chrome sends the recording to Google, Edge to
          Microsoft and Safari to Apple, under their own privacy terms. NihoLearn never receives or keeps the recording.
          When the text has kanji or numbers, the text alone is sent to our server to find how it is read, and is not
          stored. You can turn speaking off in Settings.
        </p>
      </section>

      <section>
        <h2>What Other Learners See</h2>
        <p>
          Nothing, unless you choose it. Friends you have accepted, and anyone with your public link while you have it
          turned on, see your name, picture, the month you joined, your stage, days studied, how many letters, words and
          kanji you know, your badges and Tama&apos;s house. They never see your email, answers, handwriting, study
          calendar or money. When you ask someone to be friends, they see your name and picture. You can turn the
          link off, get a new code or remove a friend at any time.
        </p>
      </section>

      <section>
        <h2>Suggestions</h2>
        <p>
          What you write in the suggestion box is posted publicly on GitHub, where anyone can read it. We don&apos;t add
          your name, email or account to it. Your network address is held briefly in our server&apos;s memory to stop
          spam, and is not saved. To have a suggestion removed, send another one asking for it.
        </p>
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
          <li>Supabase for log in and for storing your data.</li>
          <li>
            YouTube for the videos on the Watch page. Your browser loads the pictures and the player from Google, so Google
            sees that you opened them and may use its own cookies.
          </li>
          <li>
            Vercel for running the site, and Vercel Speed Insights for measuring how fast pages load. It records the
            page, browser, type of device and country, and is not tied to your identity.
          </li>
          <li>
            Google Translate and Youdao for spoken Japanese. Our server sends them the Japanese text to read aloud, not
            who asked for it.
          </li>
        </ul>
        <p>We do not use advertising or visitor tracking tools. Voice recordings in Repeat after me stay on your device.</p>
      </section>

      <section>
        <h2>Your Privacy Choices</h2>
        <p>
          You&apos;re in control of your data. In Settings, under Your data, you can download everything we store or
          delete it. Deleting removes your learning data but keeps your log in. To have the log in removed too, please
          <a href="https://github.com/aliffirfan4523/NihoLearn/issues">open an issue on GitHub</a>. Issues are public, so
          leave out your email address and we will arrange the rest with you.
        </p>
      </section>
    </TextPage>
  );
}

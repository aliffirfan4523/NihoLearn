import { DailyAmountSetting, LogOut, ScreenSettings, SoundSettings, StudyWaySetting, WritingSettings } from "@/components/settings/SettingControls";
import { SettingRow } from "@/components/settings/SettingRow";
import { InstallSetting, ReminderSetting } from "@/components/pwa/AppSettings";
import { Button } from "@/components/ui/Button";
import { Fold } from "@/components/ui/Fold";
import { PageHeading } from "@/components/ui/PageHeading";
import { isAdmin } from "@/lib/admin/access";
import { requireUser } from "@/lib/auth";
import { passedLevel } from "@/lib/level";
import type { ReactNode } from "react";
import { readStudyWay } from "@/lib/settings";

export const metadata = { title: "Settings | NihoLearn" };

export default async function SettingsPage() {
  const user = await requireUser();
  const passed = passedLevel(user.japaneseLevel);
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" phoneLink={{ label: "Profile", href: "/profile" }}>Settings</PageHeading>
      <div className="flex flex-col gap-4">
        <Group title="Lessons" about="How much a day, your pace and your level">
          <DailyAmountSetting initial={user.dailyVocabGoal} />
          <StudyWaySetting initial={readStudyWay(user.studyWay)} />
          <SettingRow title="Your level" detail={passed ? `Passed ${passed}. Take a test to move up, or start again` : "Know kana or a JLPT level already? A short test lets you skip ahead"}>
            <Button variant="second" href="/level">
              {passed ? "Change" : "Test me"}
            </Button>
          </SettingRow>
          <SettingRow title="Start questions" detail="What you can read, why you are learning, your pace and how much a day">
            <Button variant="second" href="/start">
              Answer again
            </Button>
          </SettingRow>
        </Group>
        <Group title="Writing" about="Stroke checking, stroke order and romaji">
          <WritingSettings />
        </Group>
        <Group title="Sound" about="Voice, music, listening and speaking">
          <SoundSettings />
        </Group>
        <Group title="Screen and app" about="Day or night, movement, reminder and install">
          <ScreenSettings />
          <ReminderSetting />
          <InstallSetting />
        </Group>
        <Group title="Account and help" about="Your data, log out, sources and suggestions">
          <SettingRow title="Sources and licences" detail="KanjiVG stroke data, word lists, dictionary data">
            <Button variant="second" href="/sources">
              Open
            </Button>
          </SettingRow>
          <SettingRow title="Suggest something" detail="An idea, a mistake or something confusing">
            <Button variant="second" href="/suggest">
              Write
            </Button>
          </SettingRow>
          <SettingRow title="Your data" detail="Download or delete what we store about you">
            <Button variant="second" href="/settings/data">
              Manage
            </Button>
          </SettingRow>
          {isAdmin(user.id) && (
            <SettingRow title="Admin" detail="Learners, hard spots, suggestions and content. Only you see this">
              <Button variant="second" href="/admin">
                Open admin
              </Button>
            </SettingRow>
          )}
          <SettingRow title="Account" detail={`Signed in as ${user.email}`}>
            <LogOut />
          </SettingRow>
        </Group>
      </div>
    </div>
  );
}

/** One kind of setting, shut until it is asked for. */
function Group({ title, about, children }: { title: string; about: string; children: ReactNode }) {
  return (
    <Fold title={<h2 className="font-sign text-[20px] leading-tight">{title}</h2>} about={about}>
      <div className="border-t-[3px] border-tint">{children}</div>
    </Fold>
  );
}

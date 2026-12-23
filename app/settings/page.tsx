import { DailyAmountSetting, DeviceSettings, LogOut, StudyWaySetting } from "@/components/settings/SettingControls";
import { SettingRow } from "@/components/settings/SettingRow";
import { InstallSetting, ReminderSetting } from "@/components/pwa/AppSettings";
import { Button } from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { readStudyWay } from "@/lib/settings";

export const metadata = { title: "Settings | NihoLearn" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" phoneLink={{ label: "Profile", href: "/profile" }}>Settings</PageHeading>
      <div className="px bg-sheet">
        <DailyAmountSetting initial={user.dailyVocabGoal} />
        <StudyWaySetting initial={readStudyWay(user.studyWay)} />
        <SettingRow title="Start questions" detail="What you can read, why you are learning, your pace and how much a day">
          <Button variant="second" href="/start">
            Answer again
          </Button>
        </SettingRow>
        <ReminderSetting />
        <InstallSetting />
        <DeviceSettings />
        <SettingRow title="Sources and licences" detail="KanjiVG stroke data, word lists, dictionary data">
          <Button variant="second" href="/sources">
            Open
          </Button>
        </SettingRow>
        <SettingRow title="Your data" detail="Download or delete what we store about you">
          <Button variant="second" href="/settings/data">
            Manage
          </Button>
        </SettingRow>
        <SettingRow title="Account" detail={`Signed in as ${user.email}`}>
          <LogOut />
        </SettingRow>
      </div>
    </div>
  );
}

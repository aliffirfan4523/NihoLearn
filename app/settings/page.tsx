import { DailyAmountSetting, DeviceSettings, LogOut } from "@/components/settings/SettingControls";
import { SettingRow } from "@/components/settings/SettingRow";
import { InstallSetting, ReminderSetting } from "@/components/pwa/AppSettings";
import { Button } from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Settings | NihoLearn" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" phoneLink={{ label: "Profile", href: "/profile" }}>Settings</PageHeading>
      <div className="px bg-sheet">
        <DailyAmountSetting initial={user.dailyVocabGoal} />
        <SettingRow title="What can you read today?" detail="Tell us again if your lessons start too early or too late">
          <Button variant="second" href="/start">
            Change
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

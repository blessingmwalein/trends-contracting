import { PageTitle } from "@/components/admin/bits";
import { SettingsForm } from "@/components/admin/settings-form";
import { SETTING_FIELDS } from "@/lib/resources";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Website settings" };

export default async function SettingsPage() {
  await requirePermission("settings.manage");
  const stored = Object.fromEntries((await db.siteSetting.findMany()).map((s) => [s.key, s.value]));
  const values = Object.fromEntries(SETTING_FIELDS.flatMap((g) => g.fields).map((f) => [f.name, stored[f.name] ?? ""]));
  return (
    <>
      <PageTitle title="Website settings" description="Menu links are managed under Navigation." />
      <SettingsForm values={values} />
    </>
  );
}

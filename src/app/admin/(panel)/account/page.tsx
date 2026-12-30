import { PageTitle } from "@/components/admin/bits";
import { PasswordForm } from "@/components/admin/password-form";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const actor = await requirePermission();
  return (
    <>
      <PageTitle title="My account" description={`${actor.name} · ${actor.email}`} />
      <PasswordForm />
    </>
  );
}

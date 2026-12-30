import Link from "next/link";
import { Plus } from "lucide-react";
import { PageTitle } from "@/components/admin/bits";
import { DataTable } from "@/components/admin/data-table";
import { Button } from "@/components/ui/button";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  await requirePermission("users.manage");
  const users = await db.user.findMany({ orderBy: { name: "asc" }, include: { roles: { include: { role: true } } } });
  return (
    <>
      <PageTitle title="Users" description="People who can sign in to this dashboard.">
        <Button asChild>
          <Link href="/admin/users/new"><Plus aria-hidden /> New user</Link>
        </Button>
      </PageTitle>
      <DataTable
        columns={[{ name: "name", label: "Name" }, { name: "email", label: "Email" }, { name: "roles", label: "Roles" }, { name: "state", label: "Account" }]}
        rows={users.map((u) => ({ id: u.id, href: `/admin/users/${u.id}`, name: u.name, email: u.email, roles: u.roles.map((r) => r.role.name).join(", "), state: u.active ? "Active" : "Deactivated" }))}
      />
    </>
  );
}

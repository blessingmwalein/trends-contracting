import { PageTitle } from "@/components/admin/bits";
import { RoleForm } from "@/components/admin/role-form";
import { PERMISSIONS, SUPER_ADMIN_ROLE } from "@/lib/permissions";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Roles & permissions" };

export default async function RolesPage() {
  const actor = await requirePermission("roles.manage");
  const roles = await db.role.findMany({ orderBy: { name: "asc" }, include: { permissions: { include: { permission: true } } } });
  return (
    <>
      <PageTitle title="Roles & permissions" description="What each role is allowed to do." />
      <div className="grid gap-4 lg:grid-cols-3">
        {roles.map((role) => (
          <RoleForm
            key={role.id}
            id={role.id}
            name={role.name}
            description={role.description ?? ""}
            options={Object.entries(PERMISSIONS)}
            granted={role.permissions.map((p) => p.permission.key)}
            locked={role.key === SUPER_ADMIN_ROLE || !actor.roles.includes("Super Admin")}
          />
        ))}
      </div>
    </>
  );
}

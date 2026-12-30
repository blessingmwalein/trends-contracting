import { PageTitle } from "@/components/admin/bits";
import { UserForm } from "@/components/admin/user-form";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "New user" };

export default async function NewUserPage() {
  await requirePermission("users.manage");
  const roles = await db.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageTitle title="New user" />
      <UserForm id={null} roles={roles} values={{ name: "", email: "", password: "", active: true, roleIds: [] }} />
    </>
  );
}

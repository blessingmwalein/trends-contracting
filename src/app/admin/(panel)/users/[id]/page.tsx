import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/bits";
import { UserForm } from "@/components/admin/user-form";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export default async function EditUserPage({ params }: PageProps<"/admin/users/[id]">) {
  await requirePermission("users.manage");
  const [user, roles] = await Promise.all([
    db.user.findUnique({ where: { id: (await params).id }, include: { roles: true } }),
    db.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  return (
    <>
      <PageTitle title={user.name} description={user.email} />
      <UserForm key={user.id} id={user.id} roles={roles} values={{ name: user.name, email: user.email, password: "", active: user.active, roleIds: user.roles.map((r) => r.roleId) }} />
    </>
  );
}

import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { db } from "./db";
import type { Permission } from "@/lib/permissions";

export type Actor = { id: string; name: string; email: string; roles: string[]; permissions: string[] };

/** The signed-in, active administrator, with permissions read fresh from the database. */
export const getActor = cache(async (): Promise<Actor | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
  });
  if (!user?.active) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    roles: user.roles.map((r) => r.role.name),
    permissions: [...new Set(user.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.key)))],
  };
});

/** Call at the top of every admin page. Redirects rather than returning when access is refused. */
export async function requirePermission(permission?: Permission): Promise<Actor> {
  const actor = await getActor();
  if (!actor) redirect("/admin/login");
  if (permission && !actor.permissions.includes(permission)) redirect("/admin/forbidden");
  return actor;
}

/** For server actions: throws so the caller can report the refusal. */
export async function assertPermission(permission: Permission): Promise<Actor> {
  const actor = await getActor();
  if (!actor) throw new UserError("Your session has ended. Sign in again.");
  if (!actor.permissions.includes(permission)) throw new UserError("You do not have permission to do that.");
  return actor;
}

/** An error whose message is safe to show to the user. */
export class UserError extends Error {}

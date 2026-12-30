"use server";

/** Enquiries, users, roles and settings. */
import { hashPassword } from "better-auth/crypto";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import type { EnquiryStatus } from "@/generated/prisma/client";
import { ALL_PERMISSIONS, SUPER_ADMIN_ROLE } from "@/lib/permissions";
import { SETTING_FIELDS } from "@/lib/resources";
import { enquiryRef, formatDateTime, humanise } from "@/lib/utils";
import { schemaFor } from "@/lib/validation";
import { run } from "./action-utils";
import { audit } from "./audit";
import { db } from "./db";
import { assertPermission, UserError } from "./guard";
import { CONTENT_TAG } from "./queries";

const STATUSES = ["NEW", "CONTACTED", "IN_PROGRESS", "QUOTED", "WON", "LOST", "ARCHIVED"] as const;

// ---------- Enquiries ----------

export async function updateEnquiry(id: string, input: { status: string; assignedToId: string; followUpAt: string }) {
  return run(async () => {
    const actor = await assertPermission("enquiries.manage");
    const data = z
      .object({ status: z.enum(STATUSES), assignedToId: z.string().max(40), followUpAt: z.union([z.literal(""), z.iso.date()]) })
      .parse(input);
    const current = await db.contactEnquiry.findUniqueOrThrow({ where: { id }, include: { assignedTo: true } });
    const ref = enquiryRef(current.number);
    const assignee = data.assignedToId ? await db.user.findFirst({ where: { id: data.assignedToId, active: true } }) : null;
    if (data.assignedToId && !assignee) throw new UserError("That person is not an active user.");
    const followUpAt = data.followUpAt ? new Date(data.followUpAt) : null;

    await db.$transaction(async (tx) => {
      const changes: string[] = [];
      if (current.status !== data.status) {
        changes.push(`Status changed from ${humanise(current.status)} to ${humanise(data.status)}`);
        await audit(tx, actor, "status", "Enquiry", id, `${ref}: ${current.status} → ${data.status}`);
      }
      if ((current.assignedToId ?? "") !== data.assignedToId) {
        changes.push(assignee ? `Assigned to ${assignee.name}` : "Assignment removed");
        await tx.enquiryAssignment.create({ data: { enquiryId: id, assignedToId: assignee?.id, assignedById: actor.id } });
        await audit(tx, actor, "assign", "Enquiry", id, `${ref} ${assignee ? `assigned to ${assignee.email}` : "unassigned"}`);
      }
      if ((current.followUpAt?.getTime() ?? 0) !== (followUpAt?.getTime() ?? 0)) {
        changes.push(followUpAt ? `Follow-up set for ${formatDateTime(followUpAt).split(",")[0]}` : "Follow-up cleared");
      }
      if (!changes.length) return;
      await tx.contactEnquiry.update({
        where: { id },
        data: { status: data.status as EnquiryStatus, assignedToId: assignee?.id ?? null, followUpAt },
      });
      await tx.enquiryActivity.createMany({ data: changes.map((message) => ({ enquiryId: id, actorId: actor.id, message })) });
    });
    revalidatePath("/admin/enquiries");
    return undefined;
  });
}

export async function addEnquiryNote(id: string, body: string, followUp: boolean) {
  return run(async () => {
    const actor = await assertPermission("enquiries.manage");
    const text = z.string().trim().min(1).max(4000).safeParse(body);
    if (!text.success) throw new UserError("Write a note of up to 4,000 characters.");
    await db.$transaction(async (tx) => {
      if (followUp) await tx.enquiryActivity.create({ data: { enquiryId: id, actorId: actor.id, message: `Follow-up: ${text.data}` } });
      else {
        await tx.enquiryNote.create({ data: { enquiryId: id, authorId: actor.id, body: text.data } });
        await tx.enquiryActivity.create({ data: { enquiryId: id, actorId: actor.id, message: "Added an internal note" } });
      }
      await tx.contactEnquiry.update({ where: { id }, data: { updatedAt: new Date() } });
    });
    revalidatePath(`/admin/enquiries/${id}`);
    return undefined;
  });
}

// ---------- Users and roles ----------

const userSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(100),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  password: z.union([z.literal(""), z.string().min(12, "Passwords need at least 12 characters").max(128)]),
  active: z.boolean(),
  roleIds: z.array(z.string().max(40)).min(1, "Choose at least one role"),
});

export async function saveUser(id: string | null, input: z.input<typeof userSchema>) {
  return run(async () => {
    const actor = await assertPermission("users.manage");
    const parsed = userSchema.safeParse(input);
    if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
    const { name, email, password, active, roleIds } = parsed.data;
    if (!id && !password) throw new UserError("Set a password for the new user.");

    const [roles, before] = await Promise.all([
      db.role.findMany({ where: { id: { in: roleIds } } }),
      id ? db.user.findUnique({ where: { id }, include: { roles: { include: { role: true } } } }) : null,
    ]);
    if (id && !before) throw new UserError("That user no longer exists.");
    const isSuper = actor.roles.includes("Super Admin");
    const hadSuper = !!before?.roles.some((r) => r.role.key === SUPER_ADMIN_ROLE);
    const willSuper = roles.some((r) => r.key === SUPER_ADMIN_ROLE);
    // Only a Super Admin can create, change or remove another Super Admin.
    if (!isSuper && (hadSuper || willSuper)) throw new UserError("Only a Super Admin can manage Super Admin accounts.");
    if (id === actor.id && (!active || (hadSuper && !willSuper))) throw new UserError("You cannot deactivate yourself or remove your own Super Admin role.");

    const userId = await db.$transaction(async (tx) => {
      const user = id
        ? await tx.user.update({ where: { id }, data: { name, email, active } })
        : await tx.user.create({ data: { name, email, active, emailVerified: true } });
      await tx.userRole.deleteMany({ where: { userId: user.id } });
      await tx.userRole.createMany({ data: roles.map((r) => ({ userId: user.id, roleId: r.id })) });
      if (password) {
        const hash = await hashPassword(password);
        const account = await tx.account.findFirst({ where: { userId: user.id, providerId: "credential" } });
        if (account) await tx.account.update({ where: { id: account.id }, data: { password: hash } });
        else await tx.account.create({ data: { userId: user.id, accountId: user.id, providerId: "credential", password: hash } });
      }
      // A new password or deactivation signs the person out everywhere.
      if (!active || (id && password)) await tx.session.deleteMany({ where: { userId: user.id } });
      await audit(tx, actor, id ? "user-update" : "user-create", "User", user.id, `${email}: ${roles.map((r) => r.name).join(", ")}${active ? "" : " (deactivated)"}${id && password ? ", password reset" : ""}`);
      return user.id;
    });
    revalidatePath("/admin/users");
    return userId;
  });
}

export async function saveRolePermissions(roleId: string, keys: string[]) {
  return run(async () => {
    const actor = await assertPermission("roles.manage");
    const role = await db.role.findUniqueOrThrow({ where: { id: roleId } });
    if (role.key === SUPER_ADMIN_ROLE) throw new UserError("Super Admin always has every permission.");
    const wanted = ALL_PERMISSIONS.filter((p) => keys.includes(p));
    // Granting account or role management would let a role promote itself.
    if (!actor.roles.includes("Super Admin")) throw new UserError("Only a Super Admin can change role permissions.");
    const permissions = await db.permission.findMany({ where: { key: { in: wanted } } });
    await db.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId } });
      await tx.rolePermission.createMany({ data: permissions.map((p) => ({ roleId, permissionId: p.id })) });
      await audit(tx, actor, "permissions", "Role", roleId, `${role.name}: ${wanted.join(", ") || "no permissions"}`);
    });
    revalidatePath("/admin/users");
    return undefined;
  });
}

// ---------- Website settings ----------

export async function saveSettings(values: Record<string, string>) {
  return run(async () => {
    const actor = await assertPermission("settings.manage");
    const fields = SETTING_FIELDS.flatMap((g) => g.fields);
    const parsed = schemaFor(fields).safeParse(values);
    if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
    const entries = Object.entries(parsed.data as Record<string, string | null>).map(([key, value]) => [key, value ?? ""] as const);
    const current = Object.fromEntries((await db.siteSetting.findMany()).map((s) => [s.key, s.value]));
    const changed = entries.filter(([key, value]) => current[key] !== value);
    if (!changed.length) return undefined;
    await db.$transaction(async (tx) => {
      for (const [key, value] of changed) await tx.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
      await audit(tx, actor, "settings", "Website settings", null, `Changed ${changed.map(([k]) => k).join(", ")}`);
    });
    updateTag(CONTENT_TAG);
    return undefined;
  });
}

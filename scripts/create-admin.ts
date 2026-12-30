/** Creates (or restores) a Super Admin from ADMIN_EMAIL / ADMIN_NAME / ADMIN_PASSWORD. */
import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { db } from "../src/server/db";
import { SUPER_ADMIN_ROLE } from "../src/lib/permissions";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters).");

  const role = await db.role.findUniqueOrThrow({ where: { key: SUPER_ADMIN_ROLE } });
  const user = await db.user.upsert({
    where: { email },
    update: { active: true },
    create: { email, name: process.env.ADMIN_NAME || "Administrator", emailVerified: true },
  });
  const account = await db.account.findFirst({ where: { userId: user.id, providerId: "credential" } });
  if (!account) {
    await db.account.create({ data: { userId: user.id, accountId: user.id, providerId: "credential", password: await hashPassword(password) } });
  }
  await db.userRole.upsert({ where: { userId_roleId: { userId: user.id, roleId: role.id } }, update: {}, create: { userId: user.id, roleId: role.id } });
  console.log(account ? `${email} already exists; password unchanged.` : `Super Admin ${email} created.`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

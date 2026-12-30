import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";
import { siteUrl } from "@/lib/utils";

export const auth = betterAuth({
  baseURL: siteUrl(),
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: "postgresql" }),
  // Accounts are created by administrators only.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 60 },
  rateLimit: {
    enabled: true,
    storage: "database",
    modelName: "rateLimit",
    window: 60,
    max: 100,
    customRules: { "/sign-in/email": { window: 300, max: 8 } },
  },
  databaseHooks: {
    session: {
      create: {
        // Deactivated accounts cannot start a session.
        before: async (session) => {
          const user = await db.user.findUnique({ where: { id: session.userId }, select: { active: true } });
          if (!user?.active) return false;
        },
        after: async (session) => {
          const user = await db.user.findUnique({ where: { id: session.userId } });
          if (!user) return;
          await db.auditLog.create({
            data: { actorId: user.id, actorLabel: user.email, action: "login", entityType: "User", entityId: user.id, summary: `${user.name} signed in` },
          });
        },
      },
    },
  },
  plugins: [nextCookies()],
});

import "server-only";
import { unstable_rethrow } from "next/navigation";
import { UserError } from "./guard";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

/** Runs a server action and turns failures into a message that is safe to show. */
export async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UserError) return { ok: false, error: error.message };
    const code = (error as { code?: string }).code;
    if (code === "P2002") return { ok: false, error: "That value is already in use. Choose a different web address or name." };
    if (code === "P2025") return { ok: false, error: "That record no longer exists. Reload the page." };
    console.error(error);
    return { ok: false, error: "Something went wrong. Nothing was saved." };
  }
}

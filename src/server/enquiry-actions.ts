"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { enquirySchema, type EnquiryInput } from "@/lib/enquiry";
import { enquiryRef } from "@/lib/utils";
import { db } from "./db";
import { takeToken } from "./rate-limit";

export type EnquiryResult = { ok: true; reference: string } | { ok: false; error: string };

export async function submitEnquiry(input: EnquiryInput): Promise<EnquiryResult> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { website, serviceId, equipmentId, ...data } = parsed.data;
  // Bots fill the hidden field; tell them it worked and store nothing.
  if (website) return { ok: true, reference: enquiryRef(0) };

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = `enquiry:${createHash("sha256").update(ip).digest("hex").slice(0, 32)}`;
  if (!(await takeToken(key, 5, 10 * 60_000))) {
    return { ok: false, error: "Too many messages from this connection. Please try again in a few minutes, or call us." };
  }

  try {
    const [service, equipment] = await Promise.all([
      serviceId ? db.service.findUnique({ where: { id: serviceId }, select: { id: true } }) : null,
      equipmentId ? db.equipment.findUnique({ where: { id: equipmentId }, select: { id: true } }) : null,
    ]);
    const enquiry = await db.contactEnquiry.create({
      data: {
        ...data,
        company: data.company || null,
        phone: data.phone || null,
        serviceId: service?.id,
        equipmentId: equipment?.id,
        activities: { create: { message: "Received through the website" } },
      },
    });
    return { ok: true, reference: enquiryRef(enquiry.number) };
  } catch (error) {
    console.error("Enquiry could not be saved", error);
    return { ok: false, error: "We could not send your message. Please try again, or call or email us." };
  }
}

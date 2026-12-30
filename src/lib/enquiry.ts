import { z } from "zod";

export const ENQUIRY_TYPES = {
  QUOTE: "Request a quote",
  PLANT_HIRE: "Plant hire",
  PROJECT: "Project enquiry",
  GENERAL: "General enquiry",
  CAREERS: "Careers",
} as const;

const optional = (max: number) => z.string().trim().max(max).optional().default("");

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  company: optional(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[+\d\s()-]*$/, "Use digits, spaces and + ( ) - only")
    .optional()
    .default(""),
  type: z.enum(Object.keys(ENQUIRY_TYPES) as [keyof typeof ENQUIRY_TYPES]),
  subject: z.string().trim().min(3, "Add a short subject").max(150),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(5000),
  serviceId: optional(40),
  equipmentId: optional(40),
  /** Honeypot: people never see this field. */
  website: optional(200),
});

export type EnquiryInput = z.input<typeof enquirySchema>;

"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ENQUIRY_TYPES, enquirySchema, type EnquiryInput } from "@/lib/enquiry";
import { submitEnquiry } from "@/server/enquiry-actions";
import { PillArrow, pillClass } from "./ui";

type Option = { id: string; label: string };

const input = "mt-1.5 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-ink aria-[invalid=true]:border-red-600";

export function EnquiryForm({ services, equipment, initial }: { services: Option[]; equipment: Option[]; initial: Partial<EnquiryInput> }) {
  const [result, setResult] = useState<{ reference?: string; error?: string }>({});
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { type: "QUOTE", serviceId: "", equipmentId: "", subject: "", website: "", ...initial },
  });

  const onSubmit = handleSubmit(async (values) => {
    setResult({});
    const response = await submitEnquiry(values).catch(() => ({ ok: false as const, error: "Connection problem. Please try again." }));
    if (response.ok) {
      reset();
      setResult({ reference: response.reference });
    } else setResult({ error: response.error });
  });

  if (result.reference) {
    return (
      <div role="status" className="rounded-2xl bg-mist p-10">
        <h2 className="text-2xl font-bold">Thank you — your message has been received.</h2>
        <p className="mt-2 text-muted">Your reference is {result.reference}. Our team will be in touch.</p>
        <button type="button" className="mt-6 font-bold underline" onClick={() => setResult({})}>
          Send another message
        </button>
      </div>
    );
  }

  // Errors sit outside the <label> so a field's accessible name stays the same when invalid.
  const problem = (name: keyof EnquiryInput) =>
    errors[name] && (
      <span id={`${name}-error`} className="mt-1 block text-xs text-red-700">
        {errors[name]?.message}
      </span>
    );
  const described = (name: keyof EnquiryInput) => ({ "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `${name}-error` : undefined });
  const field = (name: keyof EnquiryInput, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="block text-sm font-bold">
        {label}
        <input {...props} {...register(name)} {...described(name)} className={input} />
      </label>
      {problem(name)}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      {field("name", "Name", { autoComplete: "name" })}
      {field("company", "Company (optional)", { autoComplete: "organization" })}
      {field("email", "Email", { type: "email", autoComplete: "email" })}
      {field("phone", "Phone (optional)", { type: "tel", autoComplete: "tel" })}
      <label className="block text-sm font-bold">
        Enquiry type
        <select {...register("type")} className={input}>
          {Object.entries(ENQUIRY_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {field("subject", "Subject")}
      <label className="block text-sm font-bold">
        Related service (optional)
        <select {...register("serviceId")} className={input}>
          <option value="">None</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-bold">
        Related equipment (optional)
        <select {...register("equipmentId")} className={input}>
          <option value="">None</option>
          {equipment.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <div className="sm:col-span-2">
        <label className="block text-sm font-bold">
          Message
          <textarea {...register("message")} {...described("message")} rows={6} className={input} />
        </label>
        {problem("message")}
      </div>
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input {...register("website")} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {result.error && (
        <p role="alert" className="text-sm font-bold text-red-700 sm:col-span-2">
          {result.error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className={pillClass}>
          {isSubmitting ? "Sending…" : "Send enquiry"}
          <PillArrow />
        </button>
      </div>
    </form>
  );
}

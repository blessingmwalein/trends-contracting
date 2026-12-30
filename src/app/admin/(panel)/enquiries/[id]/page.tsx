import { notFound } from "next/navigation";
import { PageTitle, StatusBadge } from "@/components/admin/bits";
import { EnquiryNoteForm, EnquiryUpdateForm } from "@/components/admin/enquiry-forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ENQUIRY_TYPES } from "@/lib/enquiry";
import { enquiryRef, formatDate, formatDateTime } from "@/lib/utils";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  const actor = await requirePermission("enquiries.view");
  const enquiry = await db.contactEnquiry.findUnique({
    where: { id: (await params).id },
    include: {
      service: true,
      equipment: true,
      assignedTo: true,
      notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      activities: { orderBy: { createdAt: "desc" }, include: { actor: true } },
    },
  });
  if (!enquiry) notFound();
  const canManage = actor.permissions.includes("enquiries.manage");
  const users = await db.user.findMany({
    where: { active: true, roles: { some: { role: { permissions: { some: { permission: { key: "enquiries.view" } } } } } } },
    orderBy: { name: "asc" },
  });

  const details: [string, React.ReactNode][] = [
    ["Name", enquiry.name],
    ["Company", enquiry.company],
    ["Email", <a key="e" className="underline" href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: ${enquiry.subject} (${enquiryRef(enquiry.number)})`)}`}>{enquiry.email}</a>],
    ["Phone", enquiry.phone && <a key="p" className="underline" href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`}>{enquiry.phone}</a>],
    ["Type", ENQUIRY_TYPES[enquiry.type]],
    ["Service", enquiry.service?.title],
    ["Equipment", enquiry.equipment?.name],
    ["Received", formatDateTime(enquiry.createdAt)],
    ["Assigned to", enquiry.assignedTo?.name],
    ["Follow-up", enquiry.followUpAt && formatDate(enquiry.followUpAt)],
  ];

  return (
    <>
      <PageTitle title={enquiry.subject} description={enquiryRef(enquiry.number)}>
        <StatusBadge value={enquiry.status} />
      </PageTitle>
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Message</CardTitle></CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap break-words leading-relaxed">{enquiry.message}</p>
              <dl className="mt-5 grid gap-x-6 border-t border-border pt-4 sm:grid-cols-2">
                {details.map(([label, value]) =>
                  value ? (
                    <div key={label} className="py-1.5 text-sm">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="break-words font-medium">{value}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Internal notes</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {canManage && <EnquiryNoteForm id={enquiry.id} />}
              {enquiry.notes.map((n) => (
                <div key={n.id} className="border-t border-border pt-3 text-sm">
                  <p className="whitespace-pre-wrap break-words">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{n.author?.name ?? "Removed user"} · {formatDateTime(n.createdAt)}</p>
                </div>
              ))}
              {!enquiry.notes.length && <p className="text-sm text-muted-foreground">No notes yet.</p>}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4">
          {canManage && (
            <Card>
              <CardHeader><CardTitle>Manage</CardTitle></CardHeader>
              <CardContent>
                <EnquiryUpdateForm
                  id={enquiry.id}
                  users={users.map((u) => [u.id, u.name])}
                  values={{ status: enquiry.status, assignedToId: enquiry.assignedToId ?? "", followUpAt: enquiry.followUpAt?.toISOString().slice(0, 10) ?? "" }}
                />
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader><CardTitle>History</CardTitle></CardHeader>
            <CardContent>
              <ol className="space-y-3 border-l border-border pl-4">
                {enquiry.activities.map((a) => (
                  <li key={a.id} className="text-sm">
                    <p className="whitespace-pre-wrap break-words">{a.message}</p>
                    <p className="text-xs text-muted-foreground">{a.actor?.name ?? "Website"} · {formatDateTime(a.createdAt)}</p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

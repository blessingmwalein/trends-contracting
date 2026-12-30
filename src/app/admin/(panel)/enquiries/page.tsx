import { PageTitle } from "@/components/admin/bits";
import { DataTable } from "@/components/admin/data-table";
import { ENQUIRY_TYPES } from "@/lib/enquiry";
import { enquiryRef, humanise } from "@/lib/utils";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Enquiries" };

const STATUSES = ["NEW", "CONTACTED", "IN_PROGRESS", "QUOTED", "WON", "LOST", "ARCHIVED"];

export default async function EnquiriesPage() {
  await requirePermission("enquiries.view");
  const enquiries = await db.contactEnquiry.findMany({ orderBy: { createdAt: "desc" }, include: { assignedTo: true }, take: 2000 });
  const assignees = [...new Set(enquiries.map((e) => e.assignedTo?.name).filter((n): n is string => !!n))];
  return (
    <>
      <PageTitle title="Enquiries" description="Everything sent through the website." />
      <DataTable
        empty="No enquiries yet."
        columns={[
          { name: "subject", label: "Subject" },
          { name: "reference", label: "Ref" },
          { name: "contact", label: "Contact" },
          { name: "type", label: "Type" },
          { name: "status", label: "Status", kind: "status" },
          { name: "assignee", label: "Assigned to" },
          { name: "createdAt", label: "Received", kind: "date" },
        ]}
        filters={[
          { key: "status", label: "Status", options: STATUSES.map((s) => [s, humanise(s)]) },
          { key: "type", label: "Type", options: Object.values(ENQUIRY_TYPES).map((l) => [l, l]) },
          { key: "assignee", label: "Assigned to", options: assignees.map((n) => [n, n]) },
        ]}
        rows={enquiries.map((e) => ({
          id: e.id,
          href: `/admin/enquiries/${e.id}`,
          reference: enquiryRef(e.number),
          subject: e.subject,
          contact: [e.name, e.company, e.email].filter(Boolean).join(" · "),
          type: ENQUIRY_TYPES[e.type],
          status: e.status,
          assignee: e.assignedTo?.name ?? "",
          createdAt: e.createdAt.toISOString(),
        }))}
      />
    </>
  );
}

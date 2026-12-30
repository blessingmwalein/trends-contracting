import Link from "next/link";
import { PageTitle, StatusBadge } from "@/components/admin/bits";
import { EnquiryCharts } from "@/components/admin/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { enquiryRef, formatDateTime, humanise } from "@/lib/utils";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Dashboard" };

const MONTHS = 6;

export default async function DashboardPage() {
  const actor = await requirePermission();
  const can = (p: string) => actor.permissions.includes(p);
  const live = { deletedAt: null };
  const published = { ...live, status: "PUBLISHED" as const };
  const since = new Date();
  since.setUTCMonth(since.getUTCMonth() - (MONTHS - 1), 1);
  since.setUTCHours(0, 0, 0, 0);

  const enquiries = can("enquiries.view");
  const [total, byStatus, recent, timeline, projects, publishedProjects, services, equipment, news, activity] = await Promise.all([
    enquiries ? db.contactEnquiry.count() : 0,
    enquiries ? db.contactEnquiry.groupBy({ by: ["status"], _count: true }) : [],
    enquiries ? db.contactEnquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }) : [],
    enquiries ? db.contactEnquiry.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }) : [],
    db.project.count({ where: live }),
    db.project.count({ where: published }),
    db.service.count({ where: live }),
    db.equipment.count({ where: live }),
    db.newsArticle.count({ where: published }),
    // Without audit access, people see only their own actions.
    db.auditLog.findMany({ where: can("audit.view") ? {} : { actorId: actor.id }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const count = (s: string) => byStatus.find((b) => b.status === s)?._count ?? 0;
  const tiles: [string, number, string?][] = [
    ...(enquiries
      ? ([
          ["Total enquiries", total, "/admin/enquiries"],
          ["New enquiries", count("NEW"), "/admin/enquiries"],
          ["Pending enquiries", count("CONTACTED") + count("IN_PROGRESS") + count("QUOTED"), "/admin/enquiries"],
        ] as [string, number, string][])
      : []),
    ["Total projects", projects, "/admin/projects"],
    ["Published projects", publishedProjects, "/admin/projects"],
    ["Services", services, "/admin/services"],
    ["Equipment listings", equipment, "/admin/equipment"],
    ["Published articles", news, "/admin/news"],
  ];

  const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
  const monthly = Array.from({ length: MONTHS }, (_, i) => {
    const start = new Date(Date.UTC(since.getUTCFullYear(), since.getUTCMonth() + i, 1));
    return { name: month.format(start), value: timeline.filter((e) => e.createdAt.getUTCMonth() === start.getUTCMonth() && e.createdAt.getUTCFullYear() === start.getUTCFullYear()).length };
  });
  const statuses = byStatus.map((b) => ({ name: humanise(b.status), value: b._count }));

  return (
    <>
      <PageTitle title={`Welcome, ${actor.name.split(" ")[0]}`} description="An overview of the website and enquiries." />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(([label, value, href]) => (
          <li key={label}>
            <Link href={can("content.manage") || href === "/admin/enquiries" ? href! : "/admin"} className="block rounded-lg border border-border bg-background p-4 hover:border-ring">
              <span className="block text-xs text-muted-foreground">{label}</span>
              <span className="mt-1 block text-3xl font-bold">{value}</span>
            </Link>
          </li>
        ))}
      </ul>
      {enquiries && <EnquiryCharts monthly={monthly} statuses={statuses} />}
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {enquiries && (
          <Card>
            <CardHeader><CardTitle>Recent enquiries</CardTitle></CardHeader>
            <CardContent>
              {recent.length ? (
                <ul className="divide-y divide-border">
                  {recent.map((e) => (
                    <li key={e.id}>
                      <Link href={`/admin/enquiries/${e.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:underline">
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{e.subject}</span>
                          <span className="text-xs text-muted-foreground">{enquiryRef(e.number)} · {e.name} · {formatDateTime(e.createdAt)}</span>
                        </span>
                        <StatusBadge value={e.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No enquiries yet. They appear here when someone uses the contact form.</p>
              )}
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {activity.map((a) => (
                <li key={a.id} className="py-2.5 text-sm">
                  <span className="block">{a.summary}</span>
                  <span className="text-xs text-muted-foreground">{a.actorLabel} · {formatDateTime(a.createdAt)}</span>
                </li>
              ))}
              {!activity.length && <li className="text-sm text-muted-foreground">No activity yet.</li>}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

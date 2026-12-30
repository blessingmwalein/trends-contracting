import { AdminShell, type NavGroup } from "@/components/admin/shell";
import type { Permission } from "@/lib/permissions";
import { RESOURCES } from "@/lib/resources";
import { requirePermission } from "@/server/guard";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const actor = await requirePermission();
  const allowed = (p: Permission) => actor.permissions.includes(p);
  const resources = (group: string) =>
    RESOURCES.filter((r) => r.group === group && allowed(r.permission)).map((r) => ({ href: `/admin/${r.key}`, label: r.plural }));
  const link = (permission: Permission, href: string, label: string) => (allowed(permission) ? [{ href, label }] : []);

  const groups: NavGroup[] = [
    { title: "Overview", links: [{ href: "/admin", label: "Dashboard" }, ...link("enquiries.view", "/admin/enquiries", "Enquiries")] },
    { title: "Website", links: [...resources("Website"), ...link("content.manage", "/admin/gallery", "Gallery page")] },
    { title: "Catalogue", links: resources("Catalogue") },
    { title: "Newsroom", links: resources("Newsroom") },
    { title: "Company", links: resources("Company") },
    {
      title: "Administration",
      links: [
        ...link("media.manage", "/admin/media", "Media library"),
        ...resources("Structure"),
        ...link("settings.manage", "/admin/settings", "Website settings"),
        ...link("users.manage", "/admin/users", "Users"),
        ...link("roles.manage", "/admin/roles", "Roles & permissions"),
        ...link("audit.view", "/admin/audit", "Audit log"),
      ],
    },
  ].filter((g) => g.links.length);

  return (
    <AdminShell groups={groups} user={{ name: actor.name, roles: actor.roles.join(", ") }}>
      {children}
    </AdminShell>
  );
}

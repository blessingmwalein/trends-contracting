export const PERMISSIONS = {
  "content.manage": "Manage website content",
  "media.manage": "Manage the media library",
  "settings.manage": "Manage site settings and navigation",
  "enquiries.view": "View enquiries",
  "enquiries.manage": "Assign and update enquiries",
  "users.manage": "Manage administrators",
  "roles.manage": "Manage role permissions",
  "audit.view": "View audit logs",
} as const;

export type Permission = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export const DEFAULT_ROLES: { key: string; name: string; description: string; permissions: Permission[] }[] = [
  { key: "super-admin", name: "Super Admin", description: "Full access", permissions: ALL_PERMISSIONS },
  {
    key: "content-admin",
    name: "Content Admin",
    description: "Website content, media and settings",
    permissions: ["content.manage", "media.manage", "settings.manage"],
  },
  {
    key: "enquiry-manager",
    name: "Enquiry Manager",
    description: "Enquiries and follow-ups",
    permissions: ["enquiries.view", "enquiries.manage"],
  },
];

export const SUPER_ADMIN_ROLE = "super-admin";

export function can(granted: ReadonlySet<string> | readonly string[], permission: Permission): boolean {
  return Array.isArray(granted)
    ? granted.includes(permission)
    : (granted as ReadonlySet<string>).has(permission);
}

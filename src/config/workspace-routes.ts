// Route labels are shared by breadcrumbs and future workspace pages.
// Bracketed segments match route parameters, for example /changes/[id].
export const workspaceRoutes = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/my-work", label: "Pekerjaan Saya" },
  { path: "/requests", label: "Permintaan" },
  { path: "/requests/new", label: "Buat Permintaan" },
  { path: "/requests/[id]", label: "Detail Permintaan" },
  { path: "/approvals", label: "Persetujuan Saya" },
  { path: "/notifications", label: "Notifikasi" },
  { path: "/projects", label: "Proyek" },
  { path: "/projects/new", label: "Buat Proyek" },
  { path: "/projects/[id]", label: "Detail Proyek" },
  { path: "/projects/[id]/units", label: "Unit Pengembangan" },
  { path: "/projects/[id]/units/[unitId]", label: "Detail Unit Pengembangan" },
  { path: "/features/[id]", label: "Detail Feature" },
  { path: "/it", label: "IT" },
  { path: "/it/requests", label: "Kotak Masuk IT" },
  { path: "/it/backlog", label: "Demand & Backlog" },
  { path: "/applications", label: "Aplikasi" },
  { path: "/applications/[id]", label: "Detail Aplikasi" },
  { path: "/timeline", label: "Timeline" },
  { path: "/changes", label: "Change Request" },
  { path: "/quality", label: "Testing & UAT" },
  { path: "/operations", label: "Operations" },
] as const;

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

function segments(path: string) {
  return path.split("/").filter(Boolean);
}

function matches(pattern: string, path: string, allowDescendants: boolean) {
  const expected = segments(pattern);
  const actual = segments(path);
  if (allowDescendants ? expected.length > actual.length : expected.length !== actual.length) return false;
  return expected.every((part, index) => part.startsWith("[") && part.endsWith("]") || part === actual[index]);
}

export function isRouteActive(pathname: string, route: string) {
  return matches(route, pathname, true);
}

export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const parts = segments(pathname);
  const crumbs: BreadcrumbItem[] = [{ label: "Workspace" }];

  parts.forEach((part, index) => {
    const href = `/${parts.slice(0, index + 1).join("/")}`;
    const route = workspaceRoutes.find((item) => matches(item.path, href, false));
    const label = route?.label ?? decodeURIComponent(part).replace(/[-_]/g, " ");
    crumbs.push({ label, ...(index < parts.length - 1 && href !== "/it" ? { href } : {}) });
  });

  return crumbs;
}

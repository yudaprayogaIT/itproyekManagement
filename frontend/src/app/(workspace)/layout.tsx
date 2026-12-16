import { AppShell } from "@/components/layout/app-shell";
import { getDashboardPreview } from "@/features/dashboard/data";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const preview = process.env.NODE_ENV === "development" ? await getDashboardPreview() : null;
  return <AppShell user={preview?.user ?? null} navigation={preview?.navigation ?? []}>{children}</AppShell>;
}

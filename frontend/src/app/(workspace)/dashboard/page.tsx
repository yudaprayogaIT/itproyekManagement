import { getDashboardData } from "@/lib/data-access";
import { DashboardView } from "@/features/dashboard/dashboard-view";
import { EmptyState } from "@/components/ui/state";

export default async function DashboardPage() {
  if (process.env.NODE_ENV !== "development") {
    return <EmptyState title="Pratinjau dashboard hanya tersedia di mode development" detail="Data sintetis tidak ditampilkan pada build production. Integrasi sesi dan API backend akan dilakukan pada tahap berikutnya." />;
  }
  const { dashboard, user } = await getDashboardData();
  return <DashboardView snapshot={dashboard} user={user} />;
}

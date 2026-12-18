import { EmptyState } from "@/components/ui/state";
import { DemandBacklogView } from "@/features/backlog/demand-backlog-view";
import { getITBacklogData } from "@/lib/data-access";

export default async function ITBacklogPage() {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Demand & Backlog belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const data = await getITBacklogData();
  if (!data) return <EmptyState title="Akses Demand & Backlog tidak tersedia" detail="Akun pratinjau ini tidak memiliki cakupan backlog IT." />;
  return <DemandBacklogView {...data} />;
}

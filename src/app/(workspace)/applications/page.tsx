import { EmptyState } from "@/components/ui/state";
import { ApplicationRegistryView } from "@/features/applications/application-registry-view";
import { getApplicationsData } from "@/lib/data-access";

export default async function ApplicationsPage() {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Registry aplikasi belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const data = await getApplicationsData();
  if (!data) return <EmptyState title="Akses registry aplikasi tidak tersedia" detail="Akun pratinjau ini tidak memiliki cakupan registry aplikasi." />;
  return <ApplicationRegistryView {...data} />;
}

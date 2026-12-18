import { EmptyState } from "@/components/ui/state";
import { ITRequestInboxView } from "@/features/requests/it-request-inbox-view";
import { getITRequestInboxData } from "@/lib/data-access";

export default async function ITRequestsPage() {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Kotak Masuk IT belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const data = await getITRequestInboxData();
  if (!data) return <EmptyState title="Akses Kotak Masuk IT tidak tersedia" detail="Akun pratinjau ini tidak memiliki cakupan inbox IT." />;
  return <ITRequestInboxView {...data} />;
}

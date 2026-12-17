import { EmptyState } from "@/components/ui/state";
import { RequestListView } from "@/features/requests/request-list-view";
import { getRequestsData } from "@/lib/data-access";

export default async function RequestsPage() {
  if (process.env.NODE_ENV !== "development") {
    return <EmptyState title="Pratinjau permintaan hanya tersedia di mode development" detail="Data sintetis tidak ditampilkan pada build production. Integrasi REST dan otorisasi backend akan dilakukan pada tahap berikutnya." />;
  }
  const data = await getRequestsData();
  return <RequestListView {...data} />;
}

import { EmptyState } from "@/components/ui/state";
import { ApprovalInboxView } from "@/features/approvals/approval-inbox-view";
import { getMyApprovalsData } from "@/lib/data-access";

export default async function ApprovalsPage() {
  if (process.env.NODE_ENV !== "development") {
    return <EmptyState title="Persetujuan Saya belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  }
  const data = await getMyApprovalsData();
  if (!data) {
    return <EmptyState title="Akses persetujuan tidak tersedia" detail="Akun pratinjau ini tidak memiliki cakupan Persetujuan Saya." />;
  }
  return <ApprovalInboxView {...data} />;
}

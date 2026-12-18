import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/state";
import { ApplicationDetailView } from "@/features/applications/application-detail-view";
import { getApplicationDetailData } from "@/lib/data-access";

async function DetailContent({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV !== "development") {
    return <EmptyState title="Detail aplikasi belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  }
  const { id } = await params;
  const data = await getApplicationDetailData(id);
  if (!data) notFound();
  return <ApplicationDetailView {...data} />;
}

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div role="status" className="surface-card p-8 text-sm text-muted-foreground">Menyiapkan detail aplikasi...</div>}><DetailContent params={params} /></Suspense>;
}

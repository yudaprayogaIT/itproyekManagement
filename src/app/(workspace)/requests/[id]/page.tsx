import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { EmptyState } from "@/components/ui/state";
import { RequestDetailView } from "@/features/requests/request-detail-view";
import { getRequestDetailData } from "@/lib/data-access";
import { readPreviewSession } from "@/lib/preview-auth";

async function DetailContent({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Detail permintaan belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const session = await readPreviewSession();
  if (!session.user) redirect(`/login?next=${encodeURIComponent(`/requests/${id}`)}`);
  const data = await getRequestDetailData(id);
  if (!data) notFound();
  return <RequestDetailView {...data} />;
}

export default function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div role="status" className="surface-card p-8 text-sm text-muted-foreground">Menyiapkan detail permintaan...</div>}><DetailContent params={params} /></Suspense>;
}

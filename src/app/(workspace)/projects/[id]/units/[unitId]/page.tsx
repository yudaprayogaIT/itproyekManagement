import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/state";
import { DeliveryUnitDetailView } from "@/features/projects/delivery-unit-detail-view";
import { getDeliveryUnitDetailData } from "@/lib/data-access";

async function DetailContent({ params }: { params: Promise<{ id: string; unitId: string }> }) {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Detail unit belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const { id, unitId } = await params;
  const detail = await getDeliveryUnitDetailData(id, unitId);
  if (!detail) notFound();
  return <DeliveryUnitDetailView {...detail} />;
}

export default function DeliveryUnitPage({ params }: { params: Promise<{ id: string; unitId: string }> }) {
  return <Suspense fallback={<div role="status" className="surface-card p-8 text-sm text-muted-foreground">Menyiapkan detail unit...</div>}><DetailContent params={params} /></Suspense>;
}

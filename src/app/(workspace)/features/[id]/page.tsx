import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/state";
import { FeatureDetailView } from "@/features/features/feature-detail-view";
import { getFeatureDetailData } from "@/lib/data-access";

async function Content({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Detail Feature belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const { id } = await params;
  const detail = await getFeatureDetailData(id);
  if (!detail) notFound();
  return <FeatureDetailView {...detail} />;
}

export default function FeaturePage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div role="status" className="surface-card p-8 text-sm text-muted-foreground">Menyiapkan detail Feature...</div>}><Content params={params} /></Suspense>;
}

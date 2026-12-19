import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/state";
import { ProjectDetailView } from "@/features/projects/project-detail-view";
import { getProjectDetailData } from "@/lib/data-access";

async function DetailContent({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Detail proyek belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const { id } = await params;
  const detail = await getProjectDetailData(id);
  if (!detail) notFound();
  return <ProjectDetailView {...detail} />;
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div role="status" className="surface-card p-8 text-sm text-muted-foreground">Menyiapkan detail proyek...</div>}><DetailContent params={params} /></Suspense>;
}

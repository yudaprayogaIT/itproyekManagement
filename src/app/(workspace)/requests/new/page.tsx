import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EmptyState } from "@/components/ui/state";
import { getCreateRequestData } from "@/lib/data-access";
import { readPreviewSession } from "@/lib/preview-auth";
import { CreateRequestView } from "@/features/requests/create-request-view";

async function CreateContent({ searchParams }: { searchParams: Promise<{ draft?: string }> }) {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Pratinjau pembuatan permintaan hanya tersedia di mode development" detail="Integrasi REST dan otorisasi backend belum tersedia." />;
  const session = await readPreviewSession();
  if (!session.user) redirect("/login?next=%2Frequests%2Fnew");
  const query = await searchParams;
  const data = await getCreateRequestData(query.draft);
  if (!data.access.can_create_draft) return <EmptyState title="Pembuatan permintaan tidak tersedia" detail="Akun preview ini tidak memiliki akses membuat permintaan." />;
  return <CreateRequestView {...data} requestedDraftId={query.draft ?? null} />;
}

export default function CreateRequestPage({ searchParams }: { searchParams: Promise<{ draft?: string }> }) {
  return <Suspense fallback={<div role="status" className="surface-card p-8 text-sm text-muted-foreground">Menyiapkan formulir permintaan...</div>}><CreateContent searchParams={searchParams} /></Suspense>;
}

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, AppWindow } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import { administrativeLabels, statusTone } from "@/features/requests/presentation";
import {
  criticalityLabels, criticalityTone, lifecycleLabels, lifecycleTone,
} from "./application-registry-view";
import type { ApplicationDetailData } from "./types";

const tabs = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "module-feature", label: "Module & Feature" },
  { id: "proyek", label: "Proyek" },
  { id: "release", label: "Release" },
  { id: "operations", label: "Operations" },
] as const;
type TabId = typeof tabs[number]["id"];

function ReferenceState({ title, ids, detail }: { title: string; ids: string[] | null; detail: string }) {
  if (ids?.length) {
    return <EmptyState title={title + " belum dapat ditampilkan"} detail={`${ids.length} referensi tercatat, tetapi rincian entitas dan cakupan aksesnya belum tersedia pada pratinjau ini.`} />;
  }
  return <EmptyState title={title + (ids === null ? " belum tersedia" : " belum tercatat")} detail={detail} />;
}

function RelatedRequests({ requests }: { requests: ApplicationDetailData["relatedRequests"] }) {
  return <Card>
    <h2 className="text-lg font-bold">Permintaan Terkait</h2>
    <p className="mt-1 text-sm text-muted-foreground">Hanya permintaan yang dapat dilihat oleh akun pratinjau ini. Draf tidak dihitung.</p>
    {requests.length ? <ul className="mt-5 divide-y divide-border">
      {requests.map((request) => <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
        <div className="min-w-0">
          <Link href={`/requests/${encodeURIComponent(request.id)}`} className="break-words text-sm font-bold text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">{request.code} · {request.title}</Link>
          <p className="mt-1 text-xs text-muted-foreground">Versi {request.current_version.version_no}</p>
        </div>
        <Badge tone={statusTone(request.state)}>{administrativeLabels[request.state]}</Badge>
      </li>)}
    </ul> : <p className="mt-5 rounded-xl bg-muted p-4 text-sm text-muted-foreground">Belum ada permintaan terkait yang terlihat dalam cakupan pratinjau.</p>}
  </Card>;
}

export function ApplicationDetailView({ application, references, relatedRequests, people, user }: ApplicationDetailData) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selected = searchParams.get("tab");
  const tab: TabId = tabs.find((entry) => entry.id === selected)?.id ?? "ringkasan";
  const ownerName = (id: string | null) => id === user.id ? user.name : id ? people[id] ?? "Belum tercatat" : "Belum tercatat";
  const setTab = (next: TabId) => {
    const query = new URLSearchParams(searchParams.toString());
    if (next === "ringkasan") query.delete("tab");
    else query.set("tab", next);
    router.replace(`/applications/${encodeURIComponent(application.id)}${query.size ? "?" + query : ""}`, { scroll: false });
  };
  const missing = (title: string, ids: string[] | null, detail: string) =>
    <ReferenceState title={title} ids={ids} detail={detail} />;

  return <div className="min-w-0 space-y-6">
    <Link href="/applications" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Registry Aplikasi</Link>

    <Card className="space-y-5">
      <div className="flex flex-wrap items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-teal"><AppWindow className="size-6" /></span>
        <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Detail Aplikasi · {application.id}</p><h1 className="mt-1 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">{application.name}</h1></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge tone={lifecycleTone(application.lifecycle)}>{application.lifecycle ? lifecycleLabels[application.lifecycle] : "Tahap belum tercatat"}</Badge>
        <Badge tone={criticalityTone(application.criticality)}>Kritikalitas: {application.criticality ? criticalityLabels[application.criticality] : "Belum dinilai"}</Badge>
      </div>
      <dl className="grid gap-4 border-t pt-5 sm:grid-cols-2">
        <div><dt className="text-xs font-semibold text-muted-foreground">Business Owner</dt><dd className="mt-1 text-sm font-semibold">{ownerName(application.business_owner_id)}</dd></div>
        <div><dt className="text-xs font-semibold text-muted-foreground">Technical Owner</dt><dd className="mt-1 text-sm font-semibold">{ownerName(application.technical_owner_id)}</dd></div>
      </dl>
    </Card>

    <div className="-mx-1 overflow-x-auto px-1 pb-1">
      <div role="tablist" aria-label="Bagian detail aplikasi" className="flex min-w-max gap-2">
        {tabs.map((entry) => <button key={entry.id} id={`application-tab-${entry.id}`} type="button" role="tab"
          aria-selected={tab === entry.id} aria-controls="application-detail-panel" onClick={() => setTab(entry.id)}
          className={`min-h-10 rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring ${tab === entry.id ? "border-[#1c211f] bg-[#1c211f] text-lime dark:border-lime dark:bg-lime dark:text-[#1c211f]" : "border-border bg-surface hover:bg-muted"}`}>
          {entry.label}
        </button>)}
      </div>
    </div>

    <div id="application-detail-panel" role="tabpanel" aria-labelledby={`application-tab-${tab}`} tabIndex={0} className="min-w-0">
      {tab === "ringkasan" && <div className="space-y-5">
        <Card><h2 className="text-lg font-bold">Ringkasan Registry</h2><p className="mt-2 text-sm text-muted-foreground">Metadata aplikasi berasal dari fixture registry. Status siklus hidup tidak menyatakan bahwa data proyek, release, atau tiket operasi sudah terhubung.</p><p className="mt-4 text-sm"><strong>{relatedRequests.length}</strong> permintaan terkait dalam cakupan pratinjau.</p></Card>
        <RelatedRequests requests={relatedRequests} />
      </div>}
      {tab === "module-feature" && <div className="grid gap-5 lg:grid-cols-2">
        {missing("Modul", references.module_ids, "Data modul aplikasi belum terhubung. Modul bersifat opsional menurut PRD.")}
        {missing("Fitur", references.feature_ids, "Data fitur dan riwayat versinya belum terhubung ke registry pratinjau.")}
      </div>}
      {tab === "proyek" && missing("Proyek", references.project_ids, "Belum ada relasi proyek terverifikasi pada fixture aplikasi. Permintaan terkait tidak otomatis menjadi proyek.")}
      {tab === "release" && missing("Release", references.release_ids, "Belum ada release, build, atau lingkungan rilis yang terverifikasi pada fixture.")}
      {tab === "operations" && missing("Tiket Operations", references.operation_ids, "Data maintenance dan insiden per aplikasi belum terhubung. Tahap Pemeliharaan tidak membuktikan adanya tiket.")}
    </div>
    <p className="text-xs text-muted-foreground">Pratinjau hanya untuk baca. Perubahan registry, relasi proyek/fitur, release, dan operasi memerlukan izin serta validasi backend.</p>
  </div>;
}

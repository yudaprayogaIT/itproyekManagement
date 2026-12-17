"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state";
import type { PreviewUser } from "@/types/workspace";
import type { AdministrativeState, AggregateItemDecision, RequestCatalog, RequestHeader, RequestPreviewAccess } from "./types";
import { administrativeLabels, aggregateItemDecision, aggregateLabels, decisionTone, deliveryLabel, formatRequestDate, itemDecisionDetail, statusTone } from "./presentation";

const pageSize = 5;
const selectClass = "h-10 min-w-0 rounded-xl border border-input bg-muted px-3 text-sm text-foreground focus-visible:border-ring";

function PendingAction({ label, reason, primary = false }: { label: string; reason: string; primary?: boolean }) {
  return <button type="button" disabled title={reason} aria-label={`${label} — ${reason}`} className={primary ? "inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1c211f] px-5 text-sm font-bold text-white opacity-65 dark:bg-lime dark:text-[#1c211f]" : "inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground"}>{primary && <Plus className="size-4" />}{label}<span className="text-[10px] font-normal">Segera</span></button>;
}

function RequestAction({ request, userId }: { request: RequestHeader; userId: string }) {
  if (request.preview_editable && request.state === "DRAFT" && request.submitted_by === userId) {
    return <span className="inline-flex flex-wrap justify-end gap-2"><Link href={`/requests/${encodeURIComponent(request.id)}`} className="inline-flex items-center rounded-full bg-muted px-3 py-1.5 text-xs font-semibold hover:bg-muted/70">Buka Detail</Link><Link href={`/requests/new?draft=${encodeURIComponent(request.id)}`} className="inline-flex items-center rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold hover:bg-secondary/70">Lanjutkan Draf</Link></span>;
  }
  return <Link href={`/requests/${encodeURIComponent(request.id)}`} className="inline-flex items-center rounded-full bg-muted px-3 py-1.5 text-xs font-semibold hover:bg-muted/70">Buka Detail</Link>;
}

function RequestStatuses({ request }: { request: RequestHeader }) {
  const aggregate = aggregateItemDecision(request.current_version.items);
  return <>
    <div><p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:hidden">Tahap administratif</p><Badge tone={statusTone(request.state)}>{administrativeLabels[request.state]}</Badge></div>
    <div><p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:hidden">Keputusan item</p><Badge tone={decisionTone(aggregate)} className="max-w-full whitespace-normal">{itemDecisionDetail(request.current_version.items)}</Badge></div>
    <div><p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:hidden">Ringkasan Pengembangan</p><Badge tone="neutral" className="max-w-full whitespace-normal">{deliveryLabel(request.delivery_summary)}</Badge></div>
  </>;
}

export function RequestListView({ requests, catalog, access, user }: { requests: RequestHeader[]; catalog: RequestCatalog; access: RequestPreviewAccess; user: PreviewUser }) {
  const [tab, setTab] = useState<"mine" | "department">("mine");
  const [search, setSearch] = useState("");
  const [state, setState] = useState<AdministrativeState | "">("");
  const [decision, setDecision] = useState<AggregateItemDecision | "">("");
  const [application, setApplication] = useState("");
  const [scope, setScope] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const scopedRequests = useMemo(() => requests.filter((request) => tab === "mine" ? request.submitted_by === user.id : access.can_view_department && access.department_ids.includes(request.requesting_department_id)), [requests, tab, user.id, access]);
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return scopedRequests.filter((request) => {
      const appName = request.application_id ? catalog.applications[request.application_id] : request.proposed_application_name;
      const searchable = [request.code, request.title, appName, request.type, request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by], catalog.departments[request.requesting_department_id], ...request.origins.map((origin) => catalog.branches[origin.branch_id]), ...request.current_version.items.map((item) => item.title)].join(" ").toLocaleLowerCase("id-ID");
      if (query && !searchable.includes(query)) return false;
      if (state && request.state !== state) return false;
      if (decision && aggregateItemDecision(request.current_version.items) !== decision) return false;
      if (application && (["NEW_APPLICATION", "EXISTING_APPLICATION"].includes(application) ? request.type !== application : request.application_id !== application)) return false;
      if (scope && (scope.startsWith("dept:") ? request.requesting_department_id !== scope.slice(5) : !request.origins.some((origin) => origin.branch_id === scope.slice(7)))) return false;
      return true;
    }).sort((a, b) => sort === "oldest" ? Date.parse(a.current_version.updated_at) - Date.parse(b.current_version.updated_at) : sort === "code" ? a.code.localeCompare(b.code, "id-ID", { numeric: true }) : Date.parse(b.current_version.updated_at) - Date.parse(a.current_version.updated_at));
  }, [scopedRequests, search, state, decision, application, scope, sort, catalog, user]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const start = filtered.length ? (page - 1) * pageSize + 1 : 0;
  const end = Math.min(page * pageSize, filtered.length);
  const resetPage = () => setPage(1);
  const appOptions = [...new Set(scopedRequests.map((request) => request.application_id).filter((value): value is string => !!value))];
  const deptOptions = [...new Set(scopedRequests.map((request) => request.requesting_department_id))];
  const branchOptions = [...new Set(scopedRequests.flatMap((request) => request.origins.map((origin) => origin.branch_id)))];

  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Daftar Permintaan</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Pantau tahap administratif, keputusan tiap item, dan ringkasan pengembangan sesuai cakupan pratinjau Anda.</p></div>{access.can_create_draft ? <Link href="/requests/new" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1c211f] px-5 text-sm font-bold text-white hover:bg-[#303834] dark:bg-lime dark:text-[#1c211f]"><Plus className="size-4" /> Buat Permintaan</Link> : <PendingAction label="Buat Permintaan" reason="Pembuatan permintaan belum tersedia untuk akun pratinjau ini" primary />}</div>
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div role="tablist" aria-label="Cakupan permintaan" className="inline-flex max-w-full gap-1 rounded-full bg-muted p-1"><button type="button" role="tab" aria-selected={tab === "mine"} onClick={() => { setTab("mine"); resetPage(); }} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === "mine" ? "bg-[#1c211f] text-white dark:bg-lime dark:text-[#1c211f]" : "text-muted-foreground"}`}>Permintaan Saya</button>{access.can_view_department && <button type="button" role="tab" aria-selected={tab === "department"} onClick={() => { setTab("department"); resetPage(); }} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === "department" ? "bg-[#1c211f] text-white dark:bg-lime dark:text-[#1c211f]" : "text-muted-foreground"}`}>Permintaan Departemen</button>}</div><span className="text-xs text-muted-foreground">Cakupan demo · bukan otorisasi production</span></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"><div className="relative sm:col-span-2 xl:col-span-2"><Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Cari permintaan" placeholder="Cari kode, judul, pemohon..." className="bg-muted pl-9" value={search} onChange={(event) => { setSearch(event.target.value); resetPage(); }} /></div>
        <select aria-label="Filter tahap administratif" className={selectClass} value={state} onChange={(event) => { setState(event.target.value as AdministrativeState | ""); resetPage(); }}><option value="">Semua status</option>{Object.entries(administrativeLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select>
        <select aria-label="Filter keputusan item" className={selectClass} value={decision} onChange={(event) => { setDecision(event.target.value as AggregateItemDecision | ""); resetPage(); }}><option value="">Semua keputusan</option>{Object.entries(aggregateLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select>
        <select aria-label="Filter aplikasi atau tipe" className={selectClass} value={application} onChange={(event) => { setApplication(event.target.value); resetPage(); }}><option value="">Semua aplikasi</option>{appOptions.map((id) => <option key={id} value={id}>{catalog.applications[id]}</option>)}{scopedRequests.some((request) => request.type === "NEW_APPLICATION") && <option value="NEW_APPLICATION">Aplikasi baru</option>}{scopedRequests.some((request) => request.type === "EXISTING_APPLICATION") && <option value="EXISTING_APPLICATION">Aplikasi existing</option>}</select>
        <select aria-label="Filter cabang atau departemen" className={selectClass} value={scope} onChange={(event) => { setScope(event.target.value); resetPage(); }}><option value="">Semua cakupan</option><optgroup label="Departemen">{deptOptions.map((id) => <option key={id} value={`dept:${id}`}>{catalog.departments[id]}</option>)}</optgroup><optgroup label="Cabang">{branchOptions.map((id) => <option key={id} value={`branch:${id}`}>{catalog.branches[id]}</option>)}</optgroup></select>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground"><strong className="text-foreground">{filtered.length}</strong> hasil ditemukan</p><select aria-label="Urutkan permintaan" className={selectClass} value={sort} onChange={(event) => { setSort(event.target.value); resetPage(); }}><option value="newest">Terbaru diperbarui</option><option value="oldest">Terlama diperbarui</option><option value="code">Kode permintaan</option></select></div>
    </Card>
    {scopedRequests.length === 0 ? <EmptyState title="Belum ada permintaan" detail="Permintaan pada cakupan ini akan muncul di sini setelah tersedia." /> : filtered.length === 0 ? <EmptyState title="Tidak ada hasil pencarian" detail="Coba kata kunci atau kombinasi filter lain." /> : <Card className="overflow-hidden p-0 sm:p-0">
      <div className="hidden overflow-x-auto lg:block"><table className="w-full min-w-[1120px] text-left text-sm"><thead className="bg-muted text-[11px] font-bold uppercase tracking-wide text-muted-foreground"><tr><th className="px-5 py-4">ID &amp; judul</th><th className="px-3 py-4">Tipe / aplikasi</th><th className="px-3 py-4">Pemohon / departemen</th><th className="px-3 py-4">Tanggal</th><th className="px-3 py-4">Tahap administratif</th><th className="px-3 py-4">Keputusan item</th><th className="px-3 py-4">Ringkasan Pengembangan</th><th className="px-5 py-4 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-border">{rows.map((request) => <tr key={request.id} className="align-top hover:bg-muted/40"><td className="max-w-48 px-5 py-4"><strong>{request.code}</strong><p className="mt-1 font-semibold">{request.title}</p></td><td className="max-w-36 px-3 py-4"><p>{request.type === "NEW_APPLICATION" ? "Aplikasi Baru" : request.type === "EXISTING_APPLICATION" ? "Aplikasi Existing" : "Jenis belum dipilih"}</p><p className="mt-1 text-xs text-muted-foreground">{request.application_id ? catalog.applications[request.application_id] : request.proposed_application_name}</p></td><td className="max-w-32 px-3 py-4"><p className="font-medium">{request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by]}</p><p className="mt-1 text-xs text-muted-foreground">{catalog.departments[request.requesting_department_id]}</p></td><td className="px-3 py-4 whitespace-nowrap"><span className="text-xs text-muted-foreground">{request.current_version.submitted_at ? "Diajukan" : "Diperbarui"}</span><p>{formatRequestDate(request.current_version.submitted_at ?? request.current_version.updated_at)}</p></td><td className="max-w-36 px-3 py-4"><Badge tone={statusTone(request.state)} className="whitespace-normal">{administrativeLabels[request.state]}</Badge></td><td className="max-w-48 px-3 py-4"><Badge tone={decisionTone(aggregateItemDecision(request.current_version.items))} className="whitespace-normal">{itemDecisionDetail(request.current_version.items)}</Badge></td><td className="max-w-36 px-3 py-4"><Badge tone="neutral" className="whitespace-normal">{deliveryLabel(request.delivery_summary)}</Badge></td><td className="px-5 py-4 text-right"><RequestAction request={request} userId={user.id} /></td></tr>)}</tbody></table></div>
      <div className="divide-y divide-border lg:hidden">{rows.map((request) => <article key={request.id} className="space-y-4 p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><strong className="text-sm">{request.code}</strong><h2 className="mt-1 text-base font-bold">{request.title}</h2></div><RequestAction request={request} userId={user.id} /></div><p className="text-xs text-muted-foreground">{request.type === "NEW_APPLICATION" ? "Aplikasi Baru" : request.type === "EXISTING_APPLICATION" ? "Aplikasi Existing" : "Jenis belum dipilih"} · {request.application_id ? catalog.applications[request.application_id] : request.proposed_application_name}</p><p className="text-xs text-muted-foreground">{request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by]} · {catalog.departments[request.requesting_department_id]} · {formatRequestDate(request.current_version.updated_at)}</p><div className="grid gap-3 sm:grid-cols-3"><RequestStatuses request={request} /></div></article>)}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-4 py-4 sm:px-5"><p className="text-xs text-muted-foreground">Menampilkan {start}–{end} dari {filtered.length} permintaan</p><nav aria-label="Halaman daftar permintaan" className="flex items-center gap-1"><button type="button" className="rounded-lg p-2 disabled:opacity-40" disabled={page === 1} aria-label="Halaman sebelumnya" onClick={() => setPage((current) => current - 1)}><ChevronLeft className="size-4" /></button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} type="button" aria-current={page === number ? "page" : undefined} className={`size-8 rounded-full text-xs font-semibold ${page === number ? "bg-[#1c211f] text-white dark:bg-lime dark:text-[#1c211f]" : "hover:bg-muted"}`} onClick={() => setPage(number)}>{number}</button>)}<button type="button" className="rounded-lg p-2 disabled:opacity-40" disabled={page === pageCount} aria-label="Halaman berikutnya" onClick={() => setPage((current) => current + 1)}><ChevronRight className="size-4" /></button></nav></div>
    </Card>}
    <p className="text-xs text-muted-foreground">Penerimaan item untuk analisis belum berarti persetujuan scope, approval development, atau komitmen jadwal.</p>
  </div>;
}

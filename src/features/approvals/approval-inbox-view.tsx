"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state";
import { calendarAgeDays } from "@/features/backlog/presentation";
import { formatRequestDate } from "@/features/requests/presentation";
import type { RequestCatalog } from "@/features/requests/types";
import type { PreviewUser } from "@/types/workspace";
import { approvalStatusLabels, approvalTypeLabels } from "./presentation";
import type { ApprovalStatus, ApprovalType, RequestApprovalEntry } from "./types";

type QueueMode = "pending" | "history";
const selectClass = "h-10 min-w-0 rounded-xl border border-input bg-muted px-3 text-sm text-foreground focus-visible:border-ring";
const actionReason = "Persetujuan memerlukan otorisasi, validasi versi/hash, workflow, dan penyimpanan backend.";

function statusTone(status: ApprovalStatus): BadgeTone {
  if (status === "APPROVED") return "success";
  if (status === "RETURNED" || status === "REJECTED") return "danger";
  return "warning";
}

function personName(id: string, people: RequestCatalog["people"], user: PreviewUser) {
  return id === user.id ? user.name : people[id] ?? "Belum tercatat";
}

function ApprovalDetail({ entry, catalog, user, asOf }: {
  entry: RequestApprovalEntry; catalog: RequestCatalog; user: PreviewUser; asOf: string;
}) {
  const { approval, request, detail, currentVersion } = entry;
  const age = calendarAgeDays(request.current_version.submitted_at, asOf);
  return <Card className="min-w-0 space-y-5" aria-label={`Detail persetujuan ${request.code}`}>
    <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
      <div className="min-w-0"><Badge tone={statusTone(approval.status)}>{approvalStatusLabels[approval.status]}</Badge><h2 className="mt-3 break-words text-xl font-extrabold">{request.code} · {request.title}</h2><p className="mt-1 text-xs text-muted-foreground">{approvalTypeLabels[approval.type]} · Langkah {approval.step}</p></div>
      <Link href={`/requests/${encodeURIComponent(request.id)}`} className="inline-flex min-h-10 items-center rounded-full bg-[#1c211f] px-4 text-xs font-bold text-white hover:bg-[#303834] dark:bg-lime dark:text-[#1c211f]">Detail Permintaan</Link>
    </div>
    <dl className="grid gap-4 text-sm sm:grid-cols-2">
      <div><dt className="text-xs font-semibold text-muted-foreground">Pemohon</dt><dd className="mt-1 font-medium">{personName(request.submitted_by, catalog.people, user)}</dd></div>
      <div><dt className="text-xs font-semibold text-muted-foreground">Approver yang ditugaskan</dt><dd className="mt-1 font-medium">{personName(approval.assigned_approver_id, catalog.people, user)}</dd></div>
      <div><dt className="text-xs font-semibold text-muted-foreground">Departemen pemohon</dt><dd className="mt-1 font-medium">{catalog.departments[request.requesting_department_id] ?? "Belum tercatat"}</dd></div>
      <div><dt className="text-xs font-semibold text-muted-foreground">Asal cabang / departemen</dt><dd className="mt-1 font-medium">{request.origins.map((origin) => `${catalog.branches[origin.branch_id] ?? origin.branch_id} / ${catalog.departments[origin.department_id] ?? origin.department_id}`).join(", ") || "Belum tercatat"}</dd></div>
      <div><dt className="text-xs font-semibold text-muted-foreground">Versi diajukan</dt><dd className="mt-1 font-medium">{currentVersion ? `Versi ${request.current_version.version_no}` : "Versi terdahulu; nomor versi tidak tersedia"}<span className="mt-1 block break-all text-xs font-normal text-muted-foreground">{approval.target_version_id}</span></dd></div>
      <div><dt className="text-xs font-semibold text-muted-foreground">Pengajuan / umur</dt><dd className="mt-1 font-medium">{currentVersion && request.current_version.submitted_at ? formatRequestDate(request.current_version.submitted_at) : "Tanggal versi terdahulu belum tersedia"} · {currentVersion && age !== null ? `${age} hari kalender` : "umur tidak tersedia"}</dd></div>
    </dl>
    {currentVersion ? <section className="space-y-3 border-t pt-5"><h3 className="text-sm font-bold">Item Kebutuhan · versi yang dinilai</h3>
      {request.current_version.items.length ? request.current_version.items.map((item, index) => <article key={item.item_version_id} className="rounded-xl bg-muted/60 p-4"><p className="text-xs text-muted-foreground">Item {index + 1}</p><p className="mt-1 text-sm font-semibold">{item.title}</p>{detail?.items?.[item.id]?.description && <p className="mt-2 text-sm text-muted-foreground">{detail.items[item.id].description}</p>}{detail?.items?.[item.id]?.review_reason && <p className="mt-2 text-xs text-muted-foreground">Alasan keputusan item sebelumnya: {detail.items[item.id].review_reason}</p>}</article>) : <p className="text-sm text-muted-foreground">Item pada versi ini belum tersedia dalam pratinjau.</p>}
    </section> : <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Isi versi terdahulu tidak ada dalam fixture. Detail permintaan tertaut menampilkan versi aktif, bukan dokumen yang dahulu dinilai.</p>}
    {approval.status !== "PENDING" && <section className="rounded-xl bg-muted p-4 text-sm"><strong>Keputusan sebelumnya:</strong> {approvalStatusLabels[approval.status]}{approval.decided_at ? ` · ${formatRequestDate(approval.decided_at)}` : ""}<p className="mt-1 text-muted-foreground">{approval.reason ?? "Alasan keputusan belum tersedia dalam fixture."}</p></section>}
    {approval.status === "PENDING" && <section className="space-y-3 border-t pt-5"><h3 className="text-sm font-bold">Keputusan Persetujuan</h3><p className="text-xs text-muted-foreground">{actionReason} Data ini hanya pratinjau, bukan persetujuan production.</p><label className="block text-xs font-semibold text-muted-foreground">Alasan keputusan<textarea disabled title={actionReason} rows={2} placeholder="Alasan diperlukan untuk pengembalian atau penolakan" className="mt-1 w-full rounded-xl border border-input bg-muted p-3 text-sm opacity-70" /></label><div className="flex flex-wrap gap-2">{["Setujui", "Kembalikan", "Tolak"].map((label) => <button key={label} type="button" disabled title={actionReason} className="min-h-10 rounded-full border border-border bg-muted px-4 text-sm font-semibold text-muted-foreground opacity-65">{label}</button>)}</div></section>}
  </Card>;
}

export function ApprovalInboxView({ pending, history, catalog, user, asOf }: {
  pending: RequestApprovalEntry[]; history: RequestApprovalEntry[];
  catalog: RequestCatalog; user: PreviewUser; asOf: string;
}) {
  const [mode, setMode] = useState<QueueMode>("pending");
  const [search, setSearch] = useState("");
  const [type, setType] = useState<ApprovalType | "">("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState<ApprovalStatus | "">("");
  const [sort, setSort] = useState("oldest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const all = [...pending, ...history];
  const source = mode === "pending" ? pending : history;
  const departments = [...new Set(all.map((entry) => entry.request.requesting_department_id))];
  const types = [...new Set(all.map((entry) => entry.approval.type))];
  const filtered = source.filter(({ approval, request }) => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    const searchable = [request.code, request.title, personName(request.submitted_by, catalog.people, user),
      catalog.departments[request.requesting_department_id], approvalTypeLabels[approval.type]].join(" ").toLocaleLowerCase("id-ID");
    return (!query || searchable.includes(query)) && (!type || approval.type === type)
      && (!department || request.requesting_department_id === department)
      && (!status || approval.status === status);
  }).sort((a, b) => {
    const aDate = a.approval.decided_at ?? a.request.current_version.submitted_at ?? a.request.current_version.updated_at;
    const bDate = b.approval.decided_at ?? b.request.current_version.submitted_at ?? b.request.current_version.updated_at;
    return sort === "newest" ? Date.parse(bDate) - Date.parse(aDate) : Date.parse(aDate) - Date.parse(bDate);
  });
  const selected = filtered.find((entry) => entry.approval.id === selectedId) ?? filtered[0];
  const switchMode = (next: QueueMode) => { setMode(next); setSelectedId(null); setStatus(""); };

  return <div className="min-w-0 space-y-6">
    <header className="flex flex-wrap items-start gap-3"><ShieldCheck aria-hidden="true" className="mt-1 size-7 text-teal" /><div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Persetujuan Saya</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Antrean yang ditugaskan kepada akun aktif, dipisah dari Kotak Masuk IT. Penugasan tidak memberi izin transaksi tanpa backend.</p></div></header>
    <div className="grid gap-3 sm:grid-cols-2"><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Menunggu keputusan saya</p><p className="mt-1 text-2xl font-extrabold">{pending.length}</p></Card><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Riwayat keputusan saya</p><p className="mt-1 text-2xl font-extrabold">{history.length}</p></Card></div>
    <div role="tablist" aria-label="Jenis antrean persetujuan" className="flex flex-wrap gap-2">{([["pending", `Menunggu (${pending.length})`], ["history", `Riwayat (${history.length})`]] as const).map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => switchMode(id)} className={`min-h-10 rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring ${mode === id ? "border-[#1c211f] bg-[#1c211f] text-lime dark:border-lime dark:bg-lime dark:text-[#1c211f]" : "border-border bg-surface hover:bg-muted"}`}>{label}</button>)}</div>
    <Card className="space-y-3"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><div className="relative sm:col-span-2"><Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Cari persetujuan" placeholder="Cari kode, judul, atau pemohon..." className="bg-muted pl-9" value={search} onChange={(event) => { setSearch(event.target.value); setSelectedId(null); }} /></div><select aria-label="Filter jenis persetujuan" className={selectClass} value={type} onChange={(event) => { setType(event.target.value as ApprovalType | ""); setSelectedId(null); }}><option value="">Semua jenis</option>{types.map((value) => <option key={value} value={value}>{approvalTypeLabels[value]}</option>)}</select><select aria-label="Filter departemen" className={selectClass} value={department} onChange={(event) => { setDepartment(event.target.value); setSelectedId(null); }}><option value="">Semua departemen</option>{departments.map((id) => <option key={id} value={id}>{catalog.departments[id] ?? id}</option>)}</select><select aria-label="Filter status" className={selectClass} value={status} onChange={(event) => { setStatus(event.target.value as ApprovalStatus | ""); setSelectedId(null); }}><option value="">Semua status</option>{Object.entries(approvalStatusLabels).filter(([code]) => mode === "pending" ? code === "PENDING" : code !== "PENDING").map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select></div><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground"><strong className="text-foreground">{filtered.length}</strong> persetujuan dalam hasil</p><select aria-label="Urutkan persetujuan" className={selectClass} value={sort} onChange={(event) => setSort(event.target.value)}><option value="oldest">Terlama</option><option value="newest">Terbaru</option></select></div></Card>
    {source.length === 0 ? <EmptyState title={mode === "pending" ? "Tidak ada persetujuan yang ditugaskan" : "Belum ada riwayat keputusan"} detail={mode === "pending" ? "Request yang menunggu approver lain tidak tampil sebagai tugas Anda. Akun pratinjau ini belum ditugaskan pada approval fixture." : "Belum ada keputusan yang tercatat untuk akun dan cakupan ini; riwayat tidak dibuat dari status request."} /> : filtered.length === 0 ? <EmptyState title="Tidak ada hasil" detail="Coba kata kunci atau filter lain." /> : <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section aria-label="Daftar persetujuan" className="space-y-3">{filtered.map((entry) => {
        const { approval, request, currentVersion } = entry;
        const age = currentVersion ? calendarAgeDays(request.current_version.submitted_at, asOf) : null;
        return <button key={approval.id} type="button" aria-pressed={selected?.approval.id === approval.id} onClick={() => setSelectedId(approval.id)} className={`surface-card w-full min-w-0 p-4 text-left focus-visible:outline-2 focus-visible:outline-ring ${selected?.approval.id === approval.id ? "ring-2 ring-foreground" : "hover:bg-muted/40"}`}>
          <span className="flex flex-wrap items-center justify-between gap-2"><Badge tone="dark">{approvalTypeLabels[approval.type]}</Badge><Badge tone={statusTone(approval.status)}>{approvalStatusLabels[approval.status]}</Badge></span>
          <strong className="mt-3 block break-words text-sm">{request.code} · {request.title}</strong>
          <span className="mt-1 block text-xs text-muted-foreground">{personName(request.submitted_by, catalog.people, user)} · {catalog.departments[request.requesting_department_id] ?? "Departemen belum tercatat"}</span>
          <span className="mt-1 block text-xs text-muted-foreground">Cabang: {request.origins.map((origin) => catalog.branches[origin.branch_id] ?? origin.branch_id).join(", ") || "Belum tercatat"}</span>
          <span className="mt-3 block border-t pt-3 text-xs text-muted-foreground">{currentVersion ? `Versi ${request.current_version.version_no}` : "Versi terdahulu"} · {currentVersion && request.current_version.submitted_at ? `Diajukan ${formatRequestDate(request.current_version.submitted_at)}` : "Tanggal versi belum tersedia"} · {age === null ? "Umur belum tersedia" : `${age} hari kalender`}</span>
          <span className="mt-1 block text-xs text-muted-foreground">Approver: {personName(approval.assigned_approver_id, catalog.people, user)}</span>
        </button>;
      })}</section>
      {selected && <ApprovalDetail entry={selected} catalog={catalog} user={user} asOf={asOf} />}
    </div>}
    <p className="text-xs text-muted-foreground">Data per {formatRequestDate(asOf)} WIB · fixture sintetis. Keputusan versi lama tidak berlaku untuk versi aktif.</p>
  </div>;
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Info, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state";
import type { PreviewUser } from "@/types/workspace";
import type { RequestDetailContent } from "./detail-types";
import type { AggregateItemDecision, AdministrativeState, ItemDecision, RequestCatalog, RequestHeader } from "./types";
import { administrativeLabels, aggregateItemDecision, aggregateLabels, decisionTone, deliveryLabel, formatRequestDate, itemDecisionDetail, statusTone } from "./presentation";

type InboxRequest = RequestHeader & { detail?: RequestDetailContent };
const pageSize = 4;
const selectClass = "h-10 min-w-0 rounded-xl border border-input bg-muted px-3 text-sm text-foreground focus-visible:border-ring";
const itemLabels: Record<ItemDecision, string> = {
  PENDING: "Menunggu Keputusan", UNDER_REVIEW: "Dalam Review", ACCEPTED_FOR_ANALYSIS: "Diterima untuk Analisis",
  NEED_REVISION: "Perlu Revisi", REJECTED: "Ditolak", DEFERRED: "Ditunda", LINKED_EXISTING: "Terkait Pekerjaan Existing",
};
const actionReason = "Memerlukan otorisasi, validasi status dan versi, serta penyimpanan backend.";
const urgencyLabels: Record<string, string> = { HIGH: "Tinggi", MEDIUM: "Sedang", LOW: "Rendah" };

function calendarAge(submittedAt: string | null, asOf: string) {
  if (!submittedAt) return null;
  const start = Date.parse(submittedAt.slice(0, 10) + "T00:00:00Z");
  const end = Date.parse(asOf.slice(0, 10) + "T00:00:00Z");
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

function DisabledAction({ children }: { children: React.ReactNode }) {
  return <button type="button" disabled title={actionReason} className="min-h-9 rounded-full border border-border bg-muted px-3 text-xs font-semibold text-muted-foreground opacity-70">{children}</button>;
}

export function ITRequestInboxView({ requests, catalog, user }: { requests: InboxRequest[]; catalog: RequestCatalog; user: PreviewUser }) {
  const [search, setSearch] = useState("");
  const [state, setState] = useState<AdministrativeState | "">("");
  const [decision, setDecision] = useState<AggregateItemDecision | "">("");
  const [type, setType] = useState("");
  const [department, setDepartment] = useState("");
  const [minimumAge, setMinimumAge] = useState("");
  const [maximumAge, setMaximumAge] = useState("");
  const [sort, setSort] = useState("oldest");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const asOf = requests.reduce((latest, request) => request.current_version.updated_at > latest ? request.current_version.updated_at : latest, "");
  const filtered = requests.filter((request) => {
    const requester = request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by];
    const query = search.trim().toLocaleLowerCase("id-ID");
    const searchable = [request.code, request.title, requester, catalog.departments[request.requesting_department_id]].join(" ").toLocaleLowerCase("id-ID");
    const age = calendarAge(request.current_version.submitted_at, asOf);
    return (!query || searchable.includes(query)) && (!state || request.state === state)
      && (!decision || aggregateItemDecision(request.current_version.items) === decision)
      && (!type || request.type === type) && (!department || request.requesting_department_id === department)
      && (!minimumAge || age !== null && age >= Number(minimumAge))
      && (!maximumAge || age !== null && age <= Number(maximumAge));
  }).sort((a, b) => {
    const aDate = a.current_version.submitted_at ?? a.current_version.updated_at;
    const bDate = b.current_version.submitted_at ?? b.current_version.updated_at;
    return sort === "newest" ? Date.parse(bDate) - Date.parse(aDate) : Date.parse(aDate) - Date.parse(bDate);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = filtered.find((request) => request.id === selectedId) ?? visible[0];
  const selectedDetail = selected?.detail;
  const resetPage = () => { setPage(1); setSelectedId(null); };
  const departments = [...new Set(requests.map((request) => request.requesting_department_id))];
  const pendingCount = requests.filter((request) => request.state === "SUBMITTED" || request.state === "REVIEW").length;
  const revisionCount = requests.filter((request) => request.state === "NEED_REVISION").length;

  return <div className="min-w-0 space-y-6">
    <header><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Kotak Masuk IT</h1><p className="mt-2 text-sm text-muted-foreground">Triase permintaan yang masuk ke review IT, terpisah dari Daftar Permintaan pemohon.</p></header>
    <div className="grid gap-3 sm:grid-cols-3">
      <Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Dalam antrean triase</p><p className="mt-1 text-2xl font-extrabold">{pendingCount}</p><p className="text-xs text-muted-foreground">Diajukan atau dalam review IT</p></Card>
      <Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Perlu revisi</p><p className="mt-1 text-2xl font-extrabold">{revisionCount}</p><p className="text-xs text-muted-foreground">Menunggu tindak lanjut pemohon</p></Card>
      <Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">As-of fixture</p><p className="mt-2 text-base font-bold">{asOf ? formatRequestDate(asOf) + " WIB" : "Belum tersedia"}</p><p className="text-xs text-muted-foreground">Umur ditampilkan dalam hari kalender</p></Card>
    </div>
    <Card className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <div className="relative sm:col-span-2"><Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Cari permintaan di Kotak Masuk IT" placeholder="Cari kode, judul, atau pemohon..." className="bg-muted pl-9" value={search} onChange={(event) => { setSearch(event.target.value); resetPage(); }} /></div>
        <select aria-label="Filter tahap administratif" className={selectClass} value={state} onChange={(event) => { setState(event.target.value as AdministrativeState | ""); resetPage(); }}><option value="">Semua tahap</option>{(["SUBMITTED", "REVIEW", "NEED_REVISION", "REVIEWED"] as const).map((code) => <option key={code} value={code}>{administrativeLabels[code]}</option>)}</select>
        <select aria-label="Filter keputusan item" className={selectClass} value={decision} onChange={(event) => { setDecision(event.target.value as AggregateItemDecision | ""); resetPage(); }}><option value="">Semua keputusan</option>{Object.entries(aggregateLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select>
        <select aria-label="Filter tipe permintaan" className={selectClass} value={type} onChange={(event) => { setType(event.target.value); resetPage(); }}><option value="">Semua tipe</option><option value="EXISTING_APPLICATION">Aplikasi existing</option><option value="NEW_APPLICATION">Aplikasi baru</option></select>
        <select aria-label="Filter departemen" className={selectClass} value={department} onChange={(event) => { setDepartment(event.target.value); resetPage(); }}><option value="">Semua departemen</option>{departments.map((id) => <option key={id} value={id}>{catalog.departments[id] ?? id}</option>)}</select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-muted-foreground">Umur minimum (hari kalender)<Input type="number" min="0" inputMode="numeric" placeholder="Semua umur" className="mt-1 bg-muted" value={minimumAge} onChange={(event) => { setMinimumAge(event.target.value); resetPage(); }} /></label><label className="text-xs font-semibold text-muted-foreground">Umur maksimum (hari kalender)<Input type="number" min="0" inputMode="numeric" placeholder="Semua umur" className="mt-1 bg-muted" value={maximumAge} onChange={(event) => { setMaximumAge(event.target.value); resetPage(); }} /></label></div>
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground"><strong className="text-foreground">{filtered.length}</strong> permintaan dalam hasil</p><select aria-label="Urutkan menurut umur permintaan" className={selectClass} value={sort} onChange={(event) => { setSort(event.target.value); resetPage(); }}><option value="oldest">Pengajuan terlama</option><option value="newest">Pengajuan terbaru</option></select></div>
      <p className="text-xs text-muted-foreground">Penugasan reviewer dan jalur penanganan belum tersedia dalam fixture; filter keduanya menunggu data backend. Tidak ada ambang keterlambatan yang diasumsikan.</p>
    </Card>
    {requests.length === 0 ? <EmptyState title="Kotak Masuk IT kosong" detail="Belum ada permintaan dalam cakupan review IT pada pratinjau ini." /> : filtered.length === 0 ? <EmptyState title="Tidak ada hasil" detail="Coba kata kunci atau kombinasi filter lain." /> : <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section aria-label="Daftar antrean IT" className="min-w-0 space-y-3">
        {visible.map((request) => {
          const active = selected?.id === request.id;
          const age = calendarAge(request.current_version.submitted_at, asOf);
          const requester = request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by] ?? "Pemohon belum tercatat";
          return <button key={request.id} type="button" aria-pressed={active} onClick={() => setSelectedId(request.id)} className={"surface-card w-full min-w-0 p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring " + (active ? "ring-2 ring-foreground" : "hover:bg-muted/40")}>
            <span className="flex flex-wrap items-center justify-between gap-2"><Badge tone={active ? "dark" : "neutral"}>{request.code}</Badge><Badge tone={statusTone(request.state)}>{administrativeLabels[request.state]}</Badge></span>
            <strong className="mt-3 block break-words text-sm">{request.title}</strong><span className="mt-1 block text-xs text-muted-foreground">{requester} · {catalog.departments[request.requesting_department_id] ?? "Departemen belum tercatat"}</span>
            <span className="mt-3 block border-t pt-3 text-xs text-muted-foreground">Diajukan {request.current_version.submitted_at ? formatRequestDate(request.current_version.submitted_at) : "tanggal belum tercatat"} · {age === null ? "Umur belum tersedia" : age + " hari kalender"}</span>
            <span className="mt-2 block text-xs">{request.current_version.items.length} item · {itemDecisionDetail(request.current_version.items)}</span>
          </button>;
        })}
        <nav aria-label="Halaman Kotak Masuk IT" className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground"><span>{(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length}</span><span className="flex items-center gap-2"><button type="button" disabled={currentPage === 1} aria-label="Halaman sebelumnya" onClick={() => { setPage(currentPage - 1); setSelectedId(null); }} className="rounded-lg border p-2 disabled:opacity-40"><ChevronLeft className="size-4" /></button><span>Halaman {currentPage}/{pageCount}</span><button type="button" disabled={currentPage === pageCount} aria-label="Halaman berikutnya" onClick={() => { setPage(currentPage + 1); setSelectedId(null); }} className="rounded-lg border p-2 disabled:opacity-40"><ChevronRight className="size-4" /></button></span></nav>
      </section>
      {selected && <Card className="min-w-0 space-y-5" aria-label={"Pratinjau triase " + selected.code}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Badge tone="dark">{selected.code}</Badge><span className="text-xs text-muted-foreground">Versi {selected.current_version.version_no}</span></div><h2 className="mt-3 break-words text-xl font-extrabold">{selected.title}</h2><p className="mt-1 text-xs text-muted-foreground">{administrativeLabels[selected.state]} · Reviewer belum tercatat · Jalur belum diklasifikasikan</p></div><Link href={"/requests/" + encodeURIComponent(selected.id)} className="inline-flex min-h-10 items-center rounded-full bg-[#1c211f] px-4 text-xs font-bold text-white hover:bg-[#303834] dark:bg-lime dark:text-[#1c211f]">Buka Detail Permintaan</Link></div>
        <p className="flex gap-2 rounded-xl bg-lime/20 p-3 text-xs leading-5"><Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />Penerimaan untuk analisis bukan persetujuan scope, pengembangan, atau jadwal committed.</p>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-xs font-semibold text-muted-foreground">Pemohon / departemen</dt><dd className="mt-1 text-sm font-medium">{selected.submitted_by === user.id ? user.name : catalog.people[selected.submitted_by] ?? "Belum tercatat"} · {catalog.departments[selected.requesting_department_id] ?? "Belum tercatat"}</dd></div>
          <div><dt className="text-xs font-semibold text-muted-foreground">Aplikasi</dt><dd className="mt-1 text-sm font-medium">{selected.application_id ? catalog.applications[selected.application_id] ?? "Belum tercatat" : selected.proposed_application_name ?? "Belum tercatat"}</dd></div>
          <div><dt className="text-xs font-semibold text-muted-foreground">Cabang asal</dt><dd className="mt-1 text-sm font-medium">{selected.origins.map((origin) => catalog.branches[origin.branch_id]).filter(Boolean).join(", ") || "Belum tercatat"}</dd></div>
          <div><dt className="text-xs font-semibold text-muted-foreground">Persetujuan departemen</dt><dd className="mt-1 text-sm font-medium">{selected.current_version.approvals.some((approval) => approval.target_version_id === selected.current_version_id) ? selected.current_version.approvals.filter((approval) => approval.target_version_id === selected.current_version_id).map((approval) => approval.state === "APPROVED" ? "Disetujui" : approval.state === "PENDING" ? "Menunggu" : approval.state).join(", ") : "Catatan versi aktif belum tersedia"}</dd></div>
        </dl>
        <section><h3 className="text-sm font-bold">Konteks dan kelengkapan</h3><p className="mt-2 text-sm text-muted-foreground">{selectedDetail?.problem || "Rincian masalah belum tersedia dalam fixture."}</p><p className="mt-2 text-xs text-muted-foreground">Urgensi pemohon: {selectedDetail?.urgency ? urgencyLabels[selectedDetail.urgency] ?? selectedDetail.urgency : "belum tercatat"} · Prioritas IT belum diputuskan.</p><p className="mt-1 text-xs text-muted-foreground">Konsep: {selectedDetail?.concept_flow ? "tercatat" : "belum tersedia"} · Lampiran: {selectedDetail?.attachment_names?.length ?? 0} nama file tercatat. Kelengkapan resmi memerlukan validasi backend.</p><p className="mt-2 text-xs text-muted-foreground">Ringkasan Pengembangan: {deliveryLabel(selected.delivery_summary)}</p></section>
        <section className="space-y-3"><h3 className="text-sm font-bold">Keputusan per item · versi {selected.current_version.version_no}</h3>{selected.current_version.items.map((item, index) => <article key={item.id} className="rounded-2xl bg-muted/60 p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs text-muted-foreground">Item {index + 1}</p><h4 className="mt-1 text-sm font-bold">{item.title}</h4></div><Badge tone={decisionTone(item.decision)}>{itemLabels[item.decision]}</Badge></div>{selectedDetail?.items?.[item.id]?.review_reason && <p className="mt-2 text-xs text-muted-foreground">Alasan tercatat: {selectedDetail.items[item.id].review_reason}</p>}{["PENDING", "UNDER_REVIEW"].includes(item.decision) && <div className="mt-3 space-y-3 border-t pt-3"><div className="flex flex-wrap gap-2"><DisabledAction>Terima untuk Analisis</DisabledAction><DisabledAction>Kembalikan untuk Revisi</DisabledAction><DisabledAction>Tolak</DisabledAction><DisabledAction>Tunda</DisabledAction><DisabledAction>Gabungkan / Tautkan</DisabledAction></div><label className="block text-xs font-semibold text-muted-foreground">Alasan keputusan<textarea disabled title={actionReason} rows={2} placeholder="Alasan wajib untuk revisi, penolakan, penundaan, dan tautan" className="mt-1 w-full rounded-xl border border-input bg-muted p-3 text-sm disabled:opacity-65" /></label></div>}</article>)}</section>
        <section className="rounded-2xl border p-4"><h3 className="text-sm font-bold">Klaim dan klasifikasi jalur</h3><p className="mt-2 text-xs text-muted-foreground">Penugasan reviewer, pilihan jalur, alasan klasifikasi, dan riwayat audit belum tersedia pada fixture.</p><div className="mt-3 flex flex-wrap gap-2">{selected.state === "SUBMITTED" && <DisabledAction>Klaim Permintaan</DisabledAction>}<DisabledAction>Tetapkan Jalur Penanganan</DisabledAction></div><p className="mt-3 text-xs text-muted-foreground">Jalur resmi: Pengembangan Standar, Tugas Cepat, Internal IT, Pemeliharaan, atau Darurat. Tindakan triase menunggu otorisasi, validasi workflow dan versi, serta penyimpanan backend. Jalur darurat tidak melewati gate keamanan.</p></section>
      </Card>}
    </div>}
  </div>;
}

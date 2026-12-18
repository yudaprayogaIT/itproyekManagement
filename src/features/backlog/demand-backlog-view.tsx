"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Info, LockKeyhole, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state";
import { formatRequestDate } from "@/features/requests/presentation";
import type { RequestCatalog, RequestHeader } from "@/features/requests/types";
import type { PreviewUser } from "@/types/workspace";
import { buildDemandEntries, type DemandEntry, type ReadyUnit } from "./presentation";

const pageSize = 5;
const control = "h-10 min-w-0 rounded-xl border border-input bg-muted px-3 text-sm text-foreground focus-visible:border-ring";
const blockedReason = "Memerlukan otorisasi, persetujuan versi tepat, validasi workflow/readiness, dan penyimpanan backend.";
const urgencyLabels: Record<string, string> = { HIGH: "Tinggi", MEDIUM: "Sedang", LOW: "Rendah" };

function DisabledAction({ children }: { children: React.ReactNode }) {
  return <button type="button" disabled title={blockedReason} className="min-h-10 rounded-full border border-border bg-muted px-4 text-xs font-bold text-muted-foreground opacity-70">{children}</button>;
}

function Evidence({ label, value }: { label: string; value?: string | null }) {
  return <div className="rounded-xl bg-muted/60 p-3"><dt className="text-xs font-bold text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap text-sm">{value?.trim() || "Bukti belum tercatat"}</dd></div>;
}

function RequirementPanel({ entry, catalog, user }: { entry: DemandEntry; catalog: RequestCatalog; user: PreviewUser }) {
  const { request, item, detail } = entry;
  const analysis = item.analysis_preview;
  const itemDetail = detail?.items?.[item.id];
  const requester = request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by] ?? "Belum tercatat";
  const application = request.application_id ? catalog.applications[request.application_id] : request.proposed_application_name;
  const owner = detail?.business_owner_id ? catalog.people[detail.business_owner_id] : null;
  const feEstimate = analysis ? analysis.estimate_fe_hours[0] + "–" + analysis.estimate_fe_hours[1] + " jam" : "Belum tersedia";
  const beEstimate = analysis ? analysis.estimate_be_hours[0] + "–" + analysis.estimate_be_hours[1] + " jam" : "Belum tersedia";
  const gaps = [
    !detail?.concept_flow ? "Konsep dan alur belum tercatat" : null,
    !itemDetail?.acceptance_criteria ? "Kriteria penerimaan awal belum tercatat" : null,
    !analysis?.requirement_ids.length ? "ID requirement belum tercatat" : null,
    !analysis?.business_rule && !itemDetail?.business_rules && !detail?.business_rules ? "Aturan bisnis belum tercatat" : null,
    !analysis?.scope_in || !analysis.scope_out ? "Scope in/out belum tercatat" : null,
    "Persetujuan Business Owner dan IT untuk versi scope belum tersedia",
    "Technical plan, WBS, estimasi final, kapasitas, dan dependensi belum tervalidasi",
  ].filter((value): value is string => Boolean(value));

  return <Card className="min-w-0 space-y-5" aria-label={"Evaluasi " + request.code + " " + item.title}>
    <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"><div className="min-w-0"><Badge tone="warning">Diterima untuk Analisis · Belum Ready</Badge><h2 className="mt-3 break-words text-lg font-extrabold">{request.code} · {item.title}</h2><p className="mt-1 text-xs text-muted-foreground">Item versi {request.current_version.version_no} · {analysis ? "Draft analisis sintetis" : "Analisis belum tercatat"}</p></div><Link href={"/requests/" + encodeURIComponent(request.id)} className="inline-flex min-h-10 items-center rounded-full bg-[#1c211f] px-4 text-xs font-bold text-white hover:bg-[#303834] dark:bg-lime dark:text-[#1c211f]">Buka Detail Permintaan</Link></div>
    <p className="flex gap-2 rounded-xl bg-lime/20 p-3 text-xs leading-5"><Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />Penerimaan item untuk analisis tidak menyetujui scope, prioritas IT, jadwal, atau mulai pengembangan.</p>
    <dl className="grid gap-3 sm:grid-cols-2"><Evidence label="Pemohon / departemen" value={requester + " · " + (catalog.departments[request.requesting_department_id] ?? "Belum tercatat")} /><Evidence label="Aplikasi" value={application} /><Evidence label="Business Owner" value={owner} /><Evidence label="Umur sejak pengajuan" value={entry.ageDays === null ? null : entry.ageDays + " hari kalender"} /></dl>
    <section className="space-y-3"><h3 className="text-sm font-bold">Analisis requirement</h3><dl className="grid gap-3 sm:grid-cols-2"><Evidence label="Masalah / tujuan" value={[detail?.problem, detail?.objective].filter(Boolean).join(" · ")} /><Evidence label="Konsep dan alur" value={detail?.concept_flow} /><Evidence label="Aturan bisnis" value={analysis?.business_rule ?? itemDetail?.business_rules ?? detail?.business_rules} /><Evidence label="ID requirement" value={analysis?.requirement_ids.join(", ")} /><Evidence label="Kebutuhan item" value={itemDetail?.description} /><Evidence label="Kriteria penerimaan awal" value={itemDetail?.acceptance_criteria} /></dl></section>
    <section className="space-y-3"><div><h3 className="text-sm font-bold">Ruang lingkup dan pemetaan</h3><p className="mt-1 text-xs text-muted-foreground">Contoh scope di bawah berstatus draft pratinjau; belum menjadi baseline yang disetujui.</p></div><dl className="grid gap-3 sm:grid-cols-2"><Evidence label="Termasuk (In)" value={analysis?.scope_in} /><Evidence label="Tidak termasuk (Out)" value={analysis?.scope_out} /><Evidence label="Referensi fitur" value={analysis?.feature_reference} /><Evidence label="Dependensi" value={analysis?.dependency ?? itemDetail?.known_dependencies} /></dl><div className="flex flex-wrap gap-2"><DisabledAction>Simpan Analisis</DisabledAction><DisabledAction>Ajukan Scope Sign-off</DisabledAction></div></section>
    <section className="space-y-3 rounded-2xl bg-muted/60 p-4"><div><h3 className="text-sm font-bold">Prioritas dan estimasi pengembangan</h3><p className="mt-1 text-xs text-muted-foreground">Urgensi pemohon tidak otomatis menjadi prioritas IT.</p></div><dl className="grid gap-3 sm:grid-cols-3"><Evidence label="Urgensi pemohon" value={detail?.urgency ? urgencyLabels[detail.urgency] ?? detail.urgency : null} /><Evidence label="Prioritas bisnis" /><Evidence label="Prioritas IT / urutan" /></dl><dl className="grid gap-3 sm:grid-cols-2"><Evidence label="Estimasi awal FE" value={feEstimate} /><Evidence label="Estimasi awal BE" value={beEstimate} /></dl><p className="text-xs text-muted-foreground">Rentang jam adalah contoh estimasi awal per peran, belum baseline effort final, kapasitas tersedia, atau jadwal yang dikomitmenkan. Tanggal permintaan pemohon juga bukan komitmen jadwal.</p><DisabledAction>Tetapkan Prioritas IT</DisabledAction></section>
    <section className="space-y-3 rounded-2xl bg-[#1c211f] p-4 text-white dark:bg-[#262e29]"><h3 className="flex items-center gap-2 text-sm font-bold text-lime"><LockKeyhole aria-hidden="true" className="size-4" />Gerbang Kesiapan · Terkunci</h3><p className="text-xs leading-5 text-white/80">Belum ada hasil validasi readiness dari backend. Bukti yang masih perlu dilengkapi atau diverifikasi:</p><ul className="list-inside list-disc space-y-1 text-xs text-white/80">{gaps.map((gap) => <li key={gap}>{gap}</li>)}</ul><p className="text-xs text-white/80">Ready memerlukan bukti scope/WBS yang sah. Penjadwalan dan mulai unit memerlukan pemeriksaan tambahan atas kalender, resource, dependensi, dan lock.</p><div className="flex flex-wrap gap-2"><DisabledAction>Tandai Ready</DisabledAction><DisabledAction>Jadwalkan Unit</DisabledAction></div></section>
    <p className="text-xs text-muted-foreground">Riwayat analisis, keputusan prioritas, sign-off scope, dan pemeriksaan readiness yang terverifikasi belum tersedia dalam fixture.</p>
  </Card>;
}

export function DemandBacklogView({ requests, readyUnits, catalog, user, asOf }: { requests: RequestHeader[]; readyUnits: ReadyUnit[]; catalog: RequestCatalog; user: PreviewUser; asOf: string }) {
  const entries = buildDemandEntries(requests, asOf);
  const [tab, setTab] = useState<"demand" | "ready">("demand");
  const [search, setSearch] = useState("");
  const [application, setApplication] = useState("");
  const [department, setDepartment] = useState("");
  const [urgency, setUrgency] = useState("");
  const [scopeEvidence, setScopeEvidence] = useState("");
  const [minimumAge, setMinimumAge] = useState("");
  const [sort, setSort] = useState("oldest");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const resetPage = () => { setPage(1); setSelectedId(null); };
  const applications = [...new Set(entries.map((entry) => entry.request.application_id).filter((id): id is string => Boolean(id)))];
  const departments = [...new Set(entries.map((entry) => entry.request.requesting_department_id))];
  const filtered = entries.filter((entry) => {
    const { request, item, detail, ageDays } = entry;
    const requester = request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by];
    const query = search.trim().toLocaleLowerCase("id-ID");
    const searchable = [request.code, request.title, item.title, requester, item.analysis_preview?.feature_reference].join(" ").toLocaleLowerCase("id-ID");
    return (!query || searchable.includes(query)) && (!application || request.application_id === application)
      && (!department || request.requesting_department_id === department)
      && (!urgency || detail?.urgency === urgency)
      && (!scopeEvidence || (scopeEvidence === "draft") === Boolean(item.analysis_preview))
      && (!minimumAge || ageDays !== null && ageDays >= Number(minimumAge));
  }).sort((a, b) => {
    const aDate = a.request.current_version.submitted_at ?? a.request.current_version.updated_at;
    const bDate = b.request.current_version.submitted_at ?? b.request.current_version.updated_at;
    return sort === "newest" ? Date.parse(bDate) - Date.parse(aDate) : Date.parse(aDate) - Date.parse(bDate);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = filtered.find((entry) => entry.item.id === selectedId) ?? visible[0];

  return <div className="min-w-0 space-y-6">
    <header><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Demand & Backlog</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Analisis kebutuhan, scope, prioritas, dan kesiapan pengembangan setelah keputusan triase IT.</p></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Demand untuk analisis</p><p className="mt-1 text-2xl font-extrabold">{entries.length}</p><p className="text-xs text-muted-foreground">Item diterima, belum dijadwalkan</p></Card>
      <Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Draft scope tercatat</p><p className="mt-1 text-2xl font-extrabold">{entries.filter((entry) => entry.item.analysis_preview).length}</p><p className="text-xs text-muted-foreground">Belum menjadi baseline approved</p></Card>
      <Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Ready terverifikasi</p><p className="mt-1 text-2xl font-extrabold">{readyUnits.length}</p><p className="text-xs text-muted-foreground">{readyUnits.length ? "Menunggu penjadwalan" : "Belum ada bukti gate server"}</p></Card>
      <Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">As-of fixture</p><p className="mt-2 text-base font-bold">{asOf ? formatRequestDate(asOf) + " WIB" : "Belum tersedia"}</p><p className="text-xs text-muted-foreground">Umur dalam hari kalender</p></Card>
    </div>
    <Card className="space-y-4"><div role="tablist" aria-label="Jenis backlog" className="flex flex-wrap gap-2"><button type="button" id="backlog-demand-tab" role="tab" aria-selected={tab === "demand"} aria-controls="backlog-panel" onClick={() => { setTab("demand"); resetPage(); }} className={"rounded-full px-4 py-2 text-sm font-bold " + (tab === "demand" ? "bg-[#1c211f] text-white dark:bg-lime dark:text-[#1c211f]" : "bg-muted text-muted-foreground")}>Demand ({entries.length})</button><button type="button" id="backlog-ready-tab" role="tab" aria-selected={tab === "ready"} aria-controls="backlog-panel" onClick={() => { setTab("ready"); resetPage(); }} className={"rounded-full px-4 py-2 text-sm font-bold " + (tab === "ready" ? "bg-[#1c211f] text-white dark:bg-lime dark:text-[#1c211f]" : "bg-muted text-muted-foreground")}>Ready ({readyUnits.length})</button></div><p className="text-xs text-muted-foreground">Demand = diterima untuk analisis. Ready hanya untuk unit yang lulus gate non-penjadwalan; tetap berbeda dari Terjadwal dan Pengembangan Aktif.</p>
      {tab === "demand" && <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6"><div className="relative sm:col-span-2"><Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Cari demand" placeholder="Cari REQ, item, fitur, atau pemohon..." className="bg-muted pl-9" value={search} onChange={(event) => { setSearch(event.target.value); resetPage(); }} /></div><select aria-label="Filter aplikasi" className={control} value={application} onChange={(event) => { setApplication(event.target.value); resetPage(); }}><option value="">Semua aplikasi</option>{applications.map((id) => <option key={id} value={id}>{catalog.applications[id] ?? id}</option>)}</select><select aria-label="Filter departemen" className={control} value={department} onChange={(event) => { setDepartment(event.target.value); resetPage(); }}><option value="">Semua departemen</option>{departments.map((id) => <option key={id} value={id}>{catalog.departments[id] ?? id}</option>)}</select><select aria-label="Filter urgensi pemohon" className={control} value={urgency} onChange={(event) => { setUrgency(event.target.value); resetPage(); }}><option value="">Semua urgensi</option><option value="HIGH">Tinggi</option><option value="MEDIUM">Sedang</option><option value="LOW">Rendah</option></select><select aria-label="Filter bukti scope" className={control} value={scopeEvidence} onChange={(event) => { setScopeEvidence(event.target.value); resetPage(); }}><option value="">Semua status bukti</option><option value="draft">Draft scope tercatat</option><option value="missing">Bukti scope belum tercatat</option></select><label className="text-xs font-semibold text-muted-foreground">Umur minimum (hari kalender)<Input type="number" min="0" inputMode="numeric" placeholder="Semua umur" className="mt-1 bg-muted" value={minimumAge} onChange={(event) => { setMinimumAge(event.target.value); resetPage(); }} /></label><label className="text-xs font-semibold text-muted-foreground">Urutkan<select aria-label="Urutkan demand" className={control + " mt-1 w-full"} value={sort} onChange={(event) => { setSort(event.target.value); resetPage(); }}><option value="oldest">Pengajuan terlama</option><option value="newest">Pengajuan terbaru</option></select></label></div><p className="text-xs text-muted-foreground">Filter prioritas IT, pemilik analisis, dan gate resmi menunggu data keputusan serta validasi backend.</p></>}
    </Card>
    <div id="backlog-panel" role="tabpanel" aria-labelledby={tab === "demand" ? "backlog-demand-tab" : "backlog-ready-tab"} className="min-w-0">
      {tab === "ready" ? readyUnits.length ? <div className="space-y-3">{readyUnits.map((unit) => <Card key={unit.id}><Badge tone="success">Ready terverifikasi</Badge><h2 className="mt-2 text-base font-bold">{unit.id} · {unit.title}</h2><p className="mt-2 text-xs text-muted-foreground">Penjadwalan dan start tetap memerlukan pemeriksaan resource serta lock backend.</p></Card>)}</div> : <EmptyState title="Belum ada unit Ready yang terverifikasi" detail="Fixture belum memuat unit dengan scope approval versi tepat, WBS, estimasi final, dependensi, dan pemeriksaan readiness backend." /> : entries.length === 0 ? <EmptyState title="Belum ada demand" detail="Item yang diterima untuk analisis akan muncul setelah melewati triase IT." /> : filtered.length === 0 ? <EmptyState title="Tidak ada hasil" detail="Coba kata kunci atau kombinasi filter lain." /> : <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section aria-label="Daftar Demand" className="min-w-0 space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-bold">Daftar Demand Masuk Analisis</h2><span className="text-xs text-muted-foreground">{filtered.length} item</span></div>{visible.map((entry) => {
          const { request, item, detail, ageDays } = entry;
          const active = selected?.item.id === item.id;
          const requester = request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by] ?? "Belum tercatat";
          return <button key={item.id} type="button" aria-pressed={active} onClick={() => setSelectedId(item.id)} className={"surface-card w-full min-w-0 p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring " + (active ? "ring-2 ring-foreground" : "hover:bg-muted/40")}><span className="flex flex-wrap items-center justify-between gap-2"><Badge tone="neutral">{request.code} · Item {request.current_version.items.indexOf(item) + 1}</Badge><Badge tone="warning">Belum Ready</Badge></span><strong className="mt-3 block break-words text-sm">{item.title}</strong><span className="mt-1 block text-xs text-muted-foreground">{requester} · {catalog.departments[request.requesting_department_id] ?? "Departemen belum tercatat"}</span><span className="mt-3 block border-t pt-3 text-xs text-muted-foreground">Diajukan {request.current_version.submitted_at ? formatRequestDate(request.current_version.submitted_at) : "tanggal belum tercatat"} · {ageDays === null ? "Umur belum tersedia" : ageDays + " hari kalender"}</span><span className="mt-2 block text-xs text-muted-foreground">Urgensi pemohon: {detail?.urgency ? urgencyLabels[detail.urgency] ?? detail.urgency : "belum tercatat"} · {item.analysis_preview ? "Draft scope tercatat" : "Bukti scope belum tercatat"}</span></button>;
        })}<nav aria-label="Halaman Demand" className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground"><span>{(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length}</span><span className="flex items-center gap-2"><button type="button" disabled={currentPage === 1} aria-label="Halaman sebelumnya" onClick={() => { setPage(currentPage - 1); setSelectedId(null); }} className="rounded-lg border p-2 disabled:opacity-40"><ChevronLeft className="size-4" /></button><span>Halaman {currentPage}/{pages}</span><button type="button" disabled={currentPage === pages} aria-label="Halaman berikutnya" onClick={() => { setPage(currentPage + 1); setSelectedId(null); }} className="rounded-lg border p-2 disabled:opacity-40"><ChevronRight className="size-4" /></button></span></nav><p className="flex gap-2 rounded-xl border bg-surface p-3 text-xs text-muted-foreground"><Info aria-hidden="true" className="size-4 shrink-0" />Permintaan Pemeliharaan dan Darurat mengikuti jalur Operations melalui triase; tidak masuk Ready pengembangan secara otomatis.</p></section>
        {selected && <RequirementPanel entry={selected} catalog={catalog} user={user} />}
      </div>}
    </div>
  </div>;
}

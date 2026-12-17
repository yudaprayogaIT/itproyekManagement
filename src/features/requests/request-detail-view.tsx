"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import type { PreviewUser } from "@/types/workspace";
import type { RequestCatalog, RequestHeader, RequestItem, ItemDecision } from "./types";
import type { RequestDetailContent, RequestDetailItem } from "./detail-types";
import { administrativeLabels, decisionTone, deliveryLabel, formatRequestDate, itemDecisionDetail, statusTone } from "./presentation";

const tabs = ["Ringkasan", "Item Kebutuhan", "Konsep", "Persetujuan", "Pengembangan Terkait", "Diskusi", "Riwayat"] as const;
type DetailTab = typeof tabs[number];

const itemLabels: Record<ItemDecision, string> = {
  PENDING: "Menunggu Keputusan", UNDER_REVIEW: "Dalam Review", ACCEPTED_FOR_ANALYSIS: "Diterima untuk Analisis",
  NEED_REVISION: "Perlu Revisi", REJECTED: "Ditolak", DEFERRED: "Ditunda", LINKED_EXISTING: "Terkait Fitur Existing",
};
const priorityLabels: Record<string, string> = { HIGH: "Tinggi", MEDIUM: "Sedang", LOW: "Rendah" };

function Field({ label, value }: { label: string; value?: string | null }) {
  return <div className="min-w-0"><dt className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-sm font-semibold">{value?.trim() || "Belum tercatat"}</dd></div>;
}

function DetailText({ label, value }: { label: string; value?: string }) {
  return <div className="rounded-2xl bg-muted/60 p-4"><h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{value?.trim() || "Belum tercatat pada data pratinjau."}</p></div>;
}

function ItemCard({ item, index, detail }: { item: RequestItem; index: number; detail?: RequestDetailItem }) {
  const fields = [
    ["Deskripsi kebutuhan", detail?.description], ["Alur yang diharapkan", detail?.expected_flow],
    ["Aturan bisnis", detail?.business_rules], ["Hasil yang diharapkan", detail?.expected_output],
    ["Kriteria penerimaan", detail?.acceptance_criteria], ["Prioritas pengguna", detail?.user_priority ? priorityLabels[detail.user_priority] ?? detail.user_priority : undefined],
    ["Ketergantungan yang diketahui", detail?.known_dependencies],
  ];
  return <article className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold text-muted-foreground">Item {index + 1} · Versi aktif</p><h3 className="mt-1 text-base font-bold">{item.title}</h3></div><Badge tone={decisionTone(item.decision)} className="max-w-full whitespace-normal">{itemLabels[item.decision]}</Badge></div>
    <dl className="mt-4 grid gap-3 sm:grid-cols-2">{fields.map(([label, value]) => value ? <div key={label} className="min-w-0"><dt className="text-xs font-semibold text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap text-sm">{value}</dd></div> : null)}</dl>
    {!fields.some(([, value]) => value) && <p className="mt-4 text-sm text-muted-foreground">Rincian kebutuhan belum tersedia pada fixture pratinjau.</p>}
    {detail?.review_reason && item.decision !== "PENDING" ? <p className="mt-4 rounded-xl border-l-4 border-teal bg-background px-4 py-3 text-sm"><strong>Alasan reviewer:</strong> {detail.review_reason}</p> : null}
    {!detail?.review_reason && item.decision !== "PENDING" ? <p className="mt-4 text-xs text-muted-foreground">Alasan keputusan belum tersedia pada fixture pratinjau.</p> : null}
  </article>;
}

export function RequestDetailView({ request, detail, catalog, user, attachmentPreviewOnly }: { request: RequestHeader; detail: RequestDetailContent | null; catalog: RequestCatalog; user: PreviewUser; attachmentPreviewOnly: boolean }) {
  const [tab, setTab] = useState<DetailTab>("Ringkasan");
  const ownEditableDraft = request.preview_editable && request.state === "DRAFT" && request.submitted_by === user.id;
  const application = request.application_id ? catalog.applications[request.application_id] : request.proposed_application_name;
  const requester = request.submitted_by === user.id ? user.name : catalog.people[request.submitted_by];
  const origins = request.origins.map((origin) => catalog.branches[origin.branch_id]).filter(Boolean).join(", ");
  const desiredDate = detail?.desired_date?.includes("-") ? formatRequestDate(detail.desired_date) : detail?.desired_date;
  const conceptPresent = Boolean(detail && [detail.problem, detail.current_process, detail.objective, detail.concept_flow, detail.business_rules, detail.expected_outcome].some(Boolean));

  return <div className="min-w-0 space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/requests" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Daftar Permintaan</Link>{ownEditableDraft ? <Link href={`/requests/new?draft=${encodeURIComponent(request.id)}`} className="inline-flex min-h-10 items-center rounded-full bg-[#1c211f] px-5 text-sm font-bold text-white dark:bg-lime dark:text-[#1c211f]">Lanjutkan Draf</Link> : null}</div>

    <Card className="space-y-6">
      <div><div className="flex flex-wrap items-center gap-2"><Badge tone="dark">{request.code}</Badge><span className="text-xs text-muted-foreground">Versi {request.current_version.version_no} · terakhir diperbarui {formatRequestDate(request.current_version.updated_at)}</span></div><h1 className="mt-4 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">{request.title}</h1><p className="mt-2 text-sm text-muted-foreground">{request.type === "NEW_APPLICATION" ? "Aplikasi baru" : request.type === "EXISTING_APPLICATION" ? "Aplikasi existing" : "Jenis belum dipilih"} · {application || "Aplikasi belum tercatat"}</p></div>
      <dl className="grid gap-4 border-t pt-5 sm:grid-cols-2 xl:grid-cols-5"><Field label="Pemohon" value={requester} /><Field label="Departemen" value={catalog.departments[request.requesting_department_id]} /><Field label="Cabang asal" value={origins} /><Field label="Business Owner" value={detail?.business_owner_id ? catalog.people[detail.business_owner_id] : null} /><Field label="Business PIC" value={detail?.business_pic_id ? catalog.people[detail.business_pic_id] : null} /></dl>
      <div className="grid gap-3 lg:grid-cols-3"><div className="rounded-2xl bg-muted p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Tahap administratif</p><Badge tone={statusTone(request.state)} className="mt-2 whitespace-normal">{administrativeLabels[request.state]}</Badge></div><div className="rounded-2xl bg-teal/10 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Keputusan item agregat</p><Badge tone="neutral" className="mt-2 whitespace-normal">{itemDecisionDetail(request.current_version.items)}</Badge></div><div className="rounded-2xl bg-muted p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Ringkasan Pengembangan</p><Badge tone="neutral" className="mt-2 whitespace-normal">{deliveryLabel(request.delivery_summary)}</Badge></div></div>
      <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0" /> Penerimaan item untuk analisis tidak berarti scope telah disetujui atau jadwal pengembangan telah dikomitmenkan.</p>
    </Card>

    <div className="-mx-1 overflow-x-auto px-1 pb-1"><div role="tablist" aria-label="Bagian detail permintaan" className="flex min-w-max gap-2">{tabs.map((name) => <button key={name} id={`tab-${tabs.indexOf(name)}`} role="tab" type="button" aria-selected={tab === name} aria-controls="request-detail-panel" onClick={() => setTab(name)} className={`min-h-10 rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring ${tab === name ? "border-[#1c211f] bg-[#1c211f] text-lime dark:border-lime dark:bg-lime dark:text-[#1c211f]" : "border-border bg-surface hover:bg-muted"}`}>{name}{name === "Item Kebutuhan" ? ` (${request.current_version.items.length})` : ""}</button>)}</div></div>

    <div id="request-detail-panel" role="tabpanel" aria-labelledby={`tab-${tabs.indexOf(tab)}`} tabIndex={0} className="min-w-0">
      {tab === "Ringkasan" && <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]"><Card><h2 className="text-xl font-bold">Konteks dan Tujuan Bisnis</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><DetailText label="Masalah bisnis" value={detail?.problem} /><DetailText label="Tujuan" value={detail?.objective} /></div><dl className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2"><Field label="Target pengguna" value={detail?.target_users} /><Field label="Urgensi" value={detail?.urgency ? priorityLabels[detail.urgency] ?? detail.urgency : null} /><Field label="Tanggal yang diharapkan" value={desiredDate} /><Field label="Alasan urgensi" value={detail?.urgency_reason} /></dl><p className="mt-5 text-xs text-muted-foreground">Tanggal yang diharapkan adalah usulan pemohon, bukan jadwal pengembangan yang dikomitmenkan.</p></Card><Card><h2 className="text-lg font-bold">Status dan Data Terkait</h2><p className="mt-3 text-sm text-muted-foreground">{request.current_version.items.length} item kebutuhan pada versi aktif.</p><p className="mt-3 text-sm text-muted-foreground">{request.current_version.approvals.length ? `${request.current_version.approvals.length} catatan persetujuan tersedia.` : "Belum ada catatan persetujuan pada versi aktif."}</p><p className="mt-3 text-sm text-muted-foreground">Relasi pengembangan hanya ditampilkan bila tercatat dan terverifikasi.</p></Card></div>}

      {tab === "Item Kebutuhan" && (request.current_version.items.length ? <Card><h2 className="text-xl font-bold">Item Kebutuhan</h2><p className="mt-1 text-sm text-muted-foreground">Keputusan ditampilkan per item pada versi aktif; tindakan review memerlukan izin dan validasi versi di backend.</p><div className="mt-5 space-y-4">{request.current_version.items.map((item, index) => <ItemCard key={item.id} item={item} index={index} detail={detail?.items?.[item.id]} />)}</div></Card> : <EmptyState title="Belum ada item kebutuhan" detail="Draf ini belum memiliki item kebutuhan." />)}

      {tab === "Konsep" && (conceptPresent || detail?.attachment_names?.length ? <Card><h2 className="text-xl font-bold">Konsep Permintaan</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><DetailText label="Masalah bisnis" value={detail?.problem} /><DetailText label="Proses saat ini" value={detail?.current_process} /><DetailText label="Tujuan" value={detail?.objective} /><DetailText label="Konsep dan alur bisnis" value={detail?.concept_flow} /><DetailText label="Aturan bisnis" value={detail?.business_rules} /><DetailText label="Hasil yang diharapkan" value={detail?.expected_outcome} /></div><h3 className="mt-6 text-sm font-bold">Lampiran</h3>{detail?.attachment_names?.length ? <ul className="mt-2 list-inside list-disc text-sm">{detail.attachment_names.map((name) => <li key={name}>{name}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Belum ada lampiran tercatat.</p>}{attachmentPreviewOnly && detail?.attachment_names?.length ? <p className="mt-2 text-xs text-muted-foreground">Nama file hanya tersimpan dalam preview; file belum diunggah ke backend dan tidak tersedia untuk diunduh.</p> : null}</Card> : <EmptyState title="Konsep belum tersedia" detail="Fixture pratinjau ini belum memuat rincian konsep." />)}

      {tab === "Persetujuan" && (request.current_version.approvals.length ? <Card><h2 className="text-xl font-bold">Persetujuan Versi Aktif</h2><div className="mt-5 space-y-3">{request.current_version.approvals.map((approval, index) => <div key={`${approval.target_version_id}-${index}`} className="rounded-xl border p-4"><p className="text-sm font-semibold">{approval.target_type === "REQUEST_VERSION" ? "Persetujuan permintaan" : approval.target_type}</p><p className="mt-1 text-sm text-muted-foreground">Status: {approval.state === "PENDING" ? "Menunggu keputusan" : approval.state === "APPROVED" ? "Disetujui" : approval.state === "REJECTED" ? "Ditolak" : approval.state}</p><p className="mt-1 text-xs text-muted-foreground">{approval.decided_at ? `Diputuskan ${formatRequestDate(approval.decided_at)}` : "Belum ada waktu keputusan"}</p></div>)}</div></Card> : <EmptyState title="Belum ada catatan persetujuan" detail="Fixture tidak memuat keputusan persetujuan untuk versi aktif ini. Status administratif tetap ditampilkan secara terpisah." />)}

      {tab === "Pengembangan Terkait" && <EmptyState title="Belum ada pengembangan terkait yang terverifikasi" detail="Penerimaan untuk analisis belum membentuk scope, unit pengembangan, atau jadwal yang dikomitmenkan." />}

      {tab === "Diskusi" && <EmptyState title="Belum ada diskusi tercatat" detail="Fixture pratinjau tidak memuat pesan diskusi. Pengiriman pesan menunggu otorisasi dan penyimpanan backend." />}

      {tab === "Riwayat" && <Card><h2 className="text-xl font-bold">Riwayat yang Tercatat</h2><ol className="mt-5 space-y-4 border-l-2 border-border pl-5 text-sm">{request.current_version.submitted_at && <li><strong>Versi {request.current_version.version_no} diajukan</strong><p className="text-muted-foreground">{formatRequestDate(request.current_version.submitted_at)}</p></li>}<li><strong>Versi {request.current_version.version_no} terakhir diperbarui</strong><p className="text-muted-foreground">{formatRequestDate(request.current_version.updated_at)}</p></li></ol><p className="mt-5 text-xs text-muted-foreground">Riwayat versi, keputusan item, dan audit lengkap belum tersedia dalam fixture pratinjau. Tidak ada aktivitas tambahan yang diasumsikan.</p></Card>}
    </div>
  </div>;
}

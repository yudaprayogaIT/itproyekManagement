"use client";

import { useState } from "react";
import Link from "next/link";
import { AppWindow, Search } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state";
import type { PreviewUser } from "@/types/workspace";
import type { ApplicationCriticality, ApplicationLifecycle, ApplicationRegistryRow } from "./types";

export const lifecycleLabels: Record<ApplicationLifecycle, string> = {
  PROPOSED: "Diusulkan", PLANNED: "Direncanakan", DEVELOPMENT: "Dalam Pengembangan",
  ACTIVE: "Aktif", MAINTENANCE: "Pemeliharaan", RETIRED: "Dipensiunkan",
};
export const criticalityLabels: Record<ApplicationCriticality, string> = { HIGH: "Tinggi", MEDIUM: "Sedang", LOW: "Rendah" };
const selectClass = "h-10 min-w-0 rounded-xl border border-input bg-muted px-3 text-sm text-foreground focus-visible:border-ring";
const actionReason = "Perubahan registry memerlukan otorisasi serta penyimpanan backend.";

export function lifecycleTone(value: ApplicationLifecycle | null): BadgeTone {
  if (value === "ACTIVE") return "success";
  if (value === "MAINTENANCE" || value === "DEVELOPMENT") return "warning";
  if (value === "RETIRED") return "neutral";
  return "dark";
}

export function criticalityTone(value: ApplicationCriticality | null): BadgeTone {
  if (value === "HIGH") return "danger";
  if (value === "MEDIUM") return "warning";
  return "neutral";
}

function ApplicationFacts({ app, people, user }: { app: ApplicationRegistryRow; people: Record<string, string>; user: PreviewUser }) {
  const technicalOwner = app.technical_owner_id === user.id ? user.name : app.technical_owner_id ? people[app.technical_owner_id] : null;
  return <div className="grid gap-3 text-sm sm:grid-cols-2">
    <div><p className="text-xs font-semibold text-muted-foreground">Owner bisnis</p><p className="mt-1 font-medium">{app.business_owner_id ? people[app.business_owner_id] ?? "Belum tercatat" : "Belum tercatat"}</p></div>
    <div><p className="text-xs font-semibold text-muted-foreground">Owner teknis</p><p className="mt-1 font-medium">{technicalOwner ?? "Belum tercatat"}</p></div>
    <div><p className="text-xs font-semibold text-muted-foreground">Permintaan terkait dalam cakupan preview</p><p className="mt-1 font-medium">{app.related_request_count}</p></div>
    <div><p className="text-xs font-semibold text-muted-foreground">Ringkasan pemeliharaan</p><p className="mt-1 font-medium">Data tiket belum terhubung</p></div>
  </div>;
}

export function ApplicationRegistryView({ applications, people, user }: { applications: ApplicationRegistryRow[]; people: Record<string, string>; user: PreviewUser }) {
  const [search, setSearch] = useState("");
  const [lifecycle, setLifecycle] = useState("");
  const [criticality, setCriticality] = useState("");
  const [owner, setOwner] = useState("");
  const [sort, setSort] = useState("name");
  const ownerIds = [...new Set(applications.map((app) => app.business_owner_id).filter((id): id is string => Boolean(id)))];
  const filtered = applications.filter((app) => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    const searchable = [app.id, app.name, app.business_owner_id ? people[app.business_owner_id] : "", app.technical_owner_id === user.id ? user.name : app.technical_owner_id ? people[app.technical_owner_id] : ""].join(" ").toLocaleLowerCase("id-ID");
    return (!query || searchable.includes(query)) && (!lifecycle || app.lifecycle === lifecycle)
      && (!criticality || app.criticality === criticality) && (!owner || app.business_owner_id === owner);
  }).sort((a, b) => sort === "requests" ? b.related_request_count - a.related_request_count || a.name.localeCompare(b.name, "id-ID") : a.name.localeCompare(b.name, "id-ID"));

  return <div className="min-w-0 space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Registry Aplikasi</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Daftar aplikasi dalam cakupan IT, owner, kritikalitas, tahap siklus hidup, dan ringkasan data yang tersedia.</p></div><button type="button" disabled title={actionReason} className="min-h-10 rounded-full bg-[#1c211f] px-4 text-sm font-bold text-white opacity-60 dark:bg-lime dark:text-[#1c211f]">Tambah Aplikasi</button></header>
    <div className="grid gap-3 sm:grid-cols-3"><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Aplikasi dalam cakupan</p><p className="mt-1 text-2xl font-extrabold">{applications.length}</p></Card><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Aktif</p><p className="mt-1 text-2xl font-extrabold">{applications.filter((app) => app.lifecycle === "ACTIVE").length}</p></Card><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Pemeliharaan</p><p className="mt-1 text-2xl font-extrabold">{applications.filter((app) => app.lifecycle === "MAINTENANCE").length}</p></Card></div>
    <Card className="space-y-3"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><div className="relative sm:col-span-2"><Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Cari aplikasi" placeholder="Cari aplikasi atau owner..." className="bg-muted pl-9" value={search} onChange={(event) => setSearch(event.target.value)} /></div><select aria-label="Filter siklus hidup" className={selectClass} value={lifecycle} onChange={(event) => setLifecycle(event.target.value)}><option value="">Semua tahap</option>{Object.entries(lifecycleLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select><select aria-label="Filter kritikalitas" className={selectClass} value={criticality} onChange={(event) => setCriticality(event.target.value)}><option value="">Semua kritikalitas</option>{Object.entries(criticalityLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select><select aria-label="Filter owner bisnis" className={selectClass} value={owner} onChange={(event) => setOwner(event.target.value)}><option value="">Semua owner</option>{ownerIds.map((id) => <option key={id} value={id}>{people[id] ?? id}</option>)}</select></div><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground"><strong className="text-foreground">{filtered.length}</strong> aplikasi ditemukan</p><select aria-label="Urutkan aplikasi" className={selectClass} value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Nama aplikasi</option><option value="requests">Permintaan terkait terbanyak</option></select></div></Card>
    {applications.length === 0 ? <EmptyState title="Belum ada aplikasi dalam cakupan" detail="Registry akan tampil setelah data aplikasi yang diizinkan tersedia." /> : filtered.length === 0 ? <EmptyState title="Tidak ada hasil" detail="Coba kata kunci atau filter lain." /> : <Card className="overflow-hidden p-0 sm:p-0">
      <div className="hidden overflow-x-auto lg:block"><table className="w-full min-w-[950px] text-left text-sm"><thead className="bg-muted text-xs font-bold text-muted-foreground"><tr><th className="px-5 py-4">Aplikasi</th><th className="px-3 py-4">Tahap</th><th className="px-3 py-4">Kritikalitas</th><th className="px-3 py-4">Owner bisnis / teknis</th><th className="px-3 py-4">Permintaan terkait</th><th className="px-3 py-4">Pemeliharaan</th><th className="px-5 py-4 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-border">{filtered.map((app) => <tr key={app.id} className="align-top hover:bg-muted/40"><td className="max-w-56 px-5 py-4"><span className="flex items-start gap-2"><AppWindow aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-teal" /><strong className="break-words">{app.name}</strong></span><p className="mt-1 text-xs text-muted-foreground">{app.id}</p></td><td className="px-3 py-4"><Badge tone={lifecycleTone(app.lifecycle)}>{app.lifecycle ? lifecycleLabels[app.lifecycle] : "Belum tercatat"}</Badge></td><td className="px-3 py-4"><Badge tone={criticalityTone(app.criticality)}>{app.criticality ? criticalityLabels[app.criticality] : "Belum dinilai"}</Badge></td><td className="px-3 py-4"><p>{app.business_owner_id ? people[app.business_owner_id] ?? "Belum tercatat" : "Belum tercatat"}</p><p className="mt-1 text-xs text-muted-foreground">{app.technical_owner_id === user.id ? user.name : app.technical_owner_id ? people[app.technical_owner_id] ?? "Belum tercatat" : "Belum tercatat"}</p></td><td className="px-3 py-4">{app.related_request_count} <span className="text-xs text-muted-foreground">dalam cakupan</span></td><td className="px-3 py-4 text-muted-foreground">Data tiket belum terhubung</td><td className="px-5 py-4 text-right"><Link href={`/applications/${encodeURIComponent(app.id)}`} className="inline-flex min-h-9 items-center rounded-full bg-muted px-3 text-xs font-semibold hover:bg-border focus-visible:outline-2 focus-visible:outline-ring">Buka Detail</Link></td></tr>)}</tbody></table></div>
      <div className="divide-y divide-border lg:hidden">{filtered.map((app) => <article key={app.id} className="space-y-4 p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-2"><AppWindow aria-hidden="true" className="mt-1 size-5 shrink-0 text-teal" /><div><h2 className="break-words text-base font-bold">{app.name}</h2><p className="mt-1 text-xs text-muted-foreground">{app.id}</p></div></div><Link href={`/applications/${encodeURIComponent(app.id)}`} className="inline-flex min-h-9 items-center rounded-full bg-muted px-3 text-xs font-semibold hover:bg-border focus-visible:outline-2 focus-visible:outline-ring">Buka Detail</Link></div><div className="flex flex-wrap gap-2"><Badge tone={lifecycleTone(app.lifecycle)}>{app.lifecycle ? lifecycleLabels[app.lifecycle] : "Belum tercatat"}</Badge><Badge tone={criticalityTone(app.criticality)}>{app.criticality ? criticalityLabels[app.criticality] : "Belum dinilai"}</Badge></div><ApplicationFacts app={app} people={people} user={user} /></article>)}</div>
    </Card>}
    <p className="text-xs text-muted-foreground">Metadata dan hitungan permintaan berasal dari fixture sintetis sesuai cakupan pratinjau. Modul, release, dan tiket pemeliharaan belum terhubung; tidak dianggap nol. Perubahan lifecycle, termasuk pensiun aplikasi, menunggu otorisasi dan backend agar histori tetap terjaga.</p>
  </div>;
}

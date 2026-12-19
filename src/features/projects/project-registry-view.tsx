"use client";

import { useState } from "react";
import Link from "next/link";
import { FolderKanban, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state";
import { formatRequestDate } from "@/features/requests/presentation";
import { projectSourceLabels, projectStatusLabels } from "./presentation";
import type { PreviewProjectStatus, ProjectRegistryRow, ProjectSourceType } from "./types";

const pageSize = 5;
const selectClass = "h-10 min-w-0 rounded-xl border border-input bg-muted px-3 text-sm text-foreground focus-visible:border-ring";

function ProjectFacts({ project }: { project: ProjectRegistryRow }) {
  return <div className="grid gap-3 text-sm sm:grid-cols-2">
    <div><p className="text-xs font-semibold text-muted-foreground">Aplikasi utama</p><p className="mt-1 font-medium">{project.primaryApplicationName ?? "Belum terkait"}</p></div>
    <div><p className="text-xs font-semibold text-muted-foreground">Business Owner</p><p className="mt-1 font-medium">{project.businessOwnerName ?? "Belum ditetapkan"}</p></div>
    <div><p className="text-xs font-semibold text-muted-foreground">Penanggung jawab IT</p><p className="mt-1 font-medium">{project.itOwnerName}</p></div>
    <div><p className="text-xs font-semibold text-muted-foreground">Unit Pengembangan</p><p className="mt-1 font-medium">{project.unitCount === null ? "Data unit belum lengkap" : `${project.unitCount} unit tercatat`}</p></div>
  </div>;
}

export function ProjectRegistryView({ projects, canOpenCreate = false }: { projects: ProjectRegistryRow[]; canOpenCreate?: boolean }) {
  const [search, setSearch] = useState("");
  const [source, setSource] = useState<ProjectSourceType | "">("");
  const [status, setStatus] = useState<PreviewProjectStatus | "">("");
  const [application, setApplication] = useState("");
  const [owner, setOwner] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const applications = [...new Set(projects.flatMap((project) => project.applicationNames))].sort((a, b) => a.localeCompare(b, "id-ID"));
  const owners = [...new Set(projects.map((project) => project.businessOwnerName).filter((name): name is string => Boolean(name)))].sort((a, b) => a.localeCompare(b, "id-ID"));
  const filtered = projects.filter((project) => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    const searchable = [project.code, project.name, project.primaryApplicationName, project.itOwnerName,
      project.businessOwnerName, ...project.sourceRequestCodes].join(" ").toLocaleLowerCase("id-ID");
    return (!query || searchable.includes(query)) && (!source || project.sourceType === source)
      && (!status || project.status === status) && (!application || project.applicationNames.includes(application))
      && (!owner || project.businessOwnerName === owner);
  }).sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name, "id-ID");
    if (sort === "code") return a.code.localeCompare(b.code, "id-ID");
    return sort === "oldest" ? Date.parse(a.createdAt) - Date.parse(b.createdAt)
      : Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const resetPage = () => setPage(1);

  return <div className="min-w-0 space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Daftar Proyek</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Registry proyek induk dalam cakupan pratinjau. Request, Demand, Project, dan Unit Pengembangan memiliki identitas serta gate yang berbeda.</p></div>{canOpenCreate ? <Link href="/projects/new" className="inline-flex min-h-10 items-center rounded-full bg-[#1c211f] px-4 text-sm font-bold text-white dark:bg-lime dark:text-[#1c211f]">Buat Proyek</Link> : <button type="button" disabled title="Akun preview belum memiliki cakupan untuk membuka formulir proyek." className="min-h-10 rounded-full bg-[#1c211f] px-4 text-sm font-bold text-white opacity-60 dark:bg-lime dark:text-[#1c211f]">Buat Proyek</button>}</header>
    <div className="grid gap-3 sm:grid-cols-3"><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Proyek dalam cakupan</p><p className="mt-1 text-2xl font-extrabold">{projects.length}</p></Card><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Dari kebutuhan bisnis</p><p className="mt-1 text-2xl font-extrabold">{projects.filter((project) => project.sourceType === "BUSINESS_REQUEST").length}</p></Card><Card className="p-4 sm:p-4"><p className="text-xs font-semibold text-muted-foreground">Inisiatif internal IT</p><p className="mt-1 text-2xl font-extrabold">{projects.filter((project) => project.sourceType === "INTERNAL_IT").length}</p></Card></div>
    <Card className="space-y-3"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><div className="relative sm:col-span-2"><Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Cari proyek" placeholder="Cari ID, nama, aplikasi, atau owner..." className="bg-muted pl-9" value={search} onChange={(event) => { setSearch(event.target.value); resetPage(); }} /></div><select aria-label="Filter sumber proyek" className={selectClass} value={source} onChange={(event) => { setSource(event.target.value as ProjectSourceType | ""); resetPage(); }}><option value="">Semua sumber</option>{Object.entries(projectSourceLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select><select aria-label="Filter status proyek" className={selectClass} value={status} onChange={(event) => { setStatus(event.target.value as PreviewProjectStatus | ""); resetPage(); }}><option value="">Semua status</option>{Object.entries(projectStatusLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select><select aria-label="Filter aplikasi" className={selectClass} value={application} onChange={(event) => { setApplication(event.target.value); resetPage(); }}><option value="">Semua aplikasi</option>{applications.map((name) => <option key={name} value={name}>{name}</option>)}</select></div><div className="flex flex-wrap items-center justify-between gap-3"><select aria-label="Filter Business Owner" className={selectClass} value={owner} onChange={(event) => { setOwner(event.target.value); resetPage(); }}><option value="">Semua Business Owner</option>{owners.map((name) => <option key={name} value={name}>{name}</option>)}</select><p className="text-sm text-muted-foreground"><strong className="text-foreground">{filtered.length}</strong> proyek ditemukan</p><select aria-label="Urutkan proyek" className={selectClass} value={sort} onChange={(event) => { setSort(event.target.value); resetPage(); }}><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="name">Nama proyek</option><option value="code">ID proyek</option></select></div></Card>
    {projects.length === 0 ? <EmptyState title="Belum ada proyek dalam cakupan" detail="Proyek yang diizinkan akan tampil di sini ketika data registry tersedia." /> : filtered.length === 0 ? <EmptyState title="Tidak ada hasil" detail="Coba kata kunci atau kombinasi filter lain." /> : <Card className="overflow-hidden p-0 sm:p-0">
      <div className="hidden overflow-x-auto xl:block"><table className="w-full min-w-[1120px] text-left text-sm"><thead className="bg-muted text-xs font-bold text-muted-foreground"><tr><th className="px-5 py-4">Proyek</th><th className="px-3 py-4">Sumber</th><th className="px-3 py-4">Aplikasi</th><th className="px-3 py-4">Owner bisnis / IT</th><th className="px-3 py-4">Status</th><th className="px-3 py-4">Unit Pengembangan</th><th className="px-3 py-4">Progress / Jadwal</th><th className="px-5 py-4 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-border">{visible.map((project) => <tr key={project.id} className="align-top hover:bg-muted/40"><td className="max-w-56 px-5 py-4"><span className="flex items-start gap-2"><FolderKanban aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-teal" /><strong className="break-words">{project.name}</strong></span><p className="mt-1 text-xs text-muted-foreground">{project.code}</p></td><td className="px-3 py-4"><p>{projectSourceLabels[project.sourceType]}</p>{project.sourceRequestCodes.length ? <p className="mt-1 text-xs text-muted-foreground">{project.sourceRequestCodes.join(", ")}</p> : null}</td><td className="max-w-40 px-3 py-4">{project.primaryApplicationName ?? "Belum terkait"}</td><td className="px-3 py-4"><p>{project.businessOwnerName ?? "Belum ditetapkan"}</p><p className="mt-1 text-xs text-muted-foreground">{project.itOwnerName}</p></td><td className="px-3 py-4"><Badge tone={project.status === "DISCOVERY" ? "warning" : "neutral"}>{projectStatusLabels[project.status]}</Badge></td><td className="px-3 py-4"><p>{project.unitCount === null ? "Data unit belum lengkap" : `${project.unitCount} unit tercatat`}</p><p className="mt-1 text-xs text-muted-foreground">{project.units.map((unit) => `${unit.code} · ${projectStatusLabels[unit.state]}`).join(", ") || "Belum tersedia"}</p></td><td className="px-3 py-4 text-xs text-muted-foreground"><p>Progress: {project.progressPercent === null ? "N/A" : `${project.progressPercent}%`}</p><p className="mt-1">Komitmen: {project.committedDate ? formatRequestDate(project.committedDate) : "Belum tersedia"}</p><p className="mt-1">Outcome: {project.outcome ?? "Belum tersedia"}</p></td><td className="px-5 py-4 text-right"><Link href={`/projects/${encodeURIComponent(project.id)}`} className="inline-flex min-h-9 items-center rounded-full bg-muted px-3 text-xs font-semibold hover:bg-muted/70">Buka Detail</Link></td></tr>)}</tbody></table></div>
      <div className="divide-y divide-border xl:hidden">{visible.map((project) => <article key={project.id} className="space-y-4 p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-2"><FolderKanban aria-hidden="true" className="mt-1 size-5 shrink-0 text-teal" /><div><h2 className="break-words text-base font-bold">{project.name}</h2><p className="mt-1 text-xs text-muted-foreground">{project.code}</p></div></div><Link href={`/projects/${encodeURIComponent(project.id)}`} className="inline-flex min-h-9 items-center rounded-full bg-muted px-3 text-xs font-semibold hover:bg-muted/70">Buka Detail</Link></div><div className="flex flex-wrap gap-2"><Badge tone={project.status === "DISCOVERY" ? "warning" : "neutral"}>{projectStatusLabels[project.status]}</Badge><Badge tone="dark">{projectSourceLabels[project.sourceType]}</Badge></div><ProjectFacts project={project} />{project.sourceRequestCodes.length ? <p className="text-xs text-muted-foreground">Sumber permintaan: {project.sourceRequestCodes.join(", ")}</p> : null}<p className="text-xs text-muted-foreground">{project.units.map((unit) => `${unit.code} · ${projectStatusLabels[unit.state]}`).join(", ") || "Data unit belum tersedia"} · Progress {project.progressPercent === null ? "N/A" : `${project.progressPercent}%`} · Jadwal committed {project.committedDate ? formatRequestDate(project.committedDate) : "belum tersedia"}</p></article>)}</div>
      <nav aria-label="Halaman Daftar Proyek" className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-4 text-xs text-muted-foreground"><span>{(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length}</span><span className="flex items-center gap-2"><button type="button" disabled={currentPage === 1} aria-label="Halaman sebelumnya" onClick={() => setPage(currentPage - 1)} className="rounded-lg border p-2 disabled:opacity-40">Sebelumnya</button><span>Halaman {currentPage}/{pageCount}</span><button type="button" disabled={currentPage === pageCount} aria-label="Halaman berikutnya" onClick={() => setPage(currentPage + 1)} className="rounded-lg border p-2 disabled:opacity-40">Berikutnya</button></span></nav>
    </Card>}
    <p className="text-xs text-muted-foreground">Formulir S12 tersedia untuk tinjau input; penyimpanan proyek dan tindakan detail S13 memerlukan backend. Status proyek berasal dari fixture proyek; progress, outcome, dan tanggal komitmen memerlukan bukti unit, scope, pekerjaan, jadwal, dan closure yang belum ada.</p>
  </div>;
}

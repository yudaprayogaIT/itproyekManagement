import {
  Check, Hourglass, Inbox, LockKeyhole, ShieldCheck,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { DashboardFilters } from "./filters";
import { formatAsOf, formatDate, safePercentage, trialProgress, workloadTotals } from "./presentation";
import { projectStatusLabels } from "@/features/projects/presentation";
import type { PreviewUser } from "@/types/workspace";
import type { DashboardSnapshot, Tone } from "./types";

function SectionHeading({ title, subtitle, aside }: { title: string; subtitle?: string; aside?: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-lg font-extrabold tracking-tight sm:text-xl">{title}</h2>{subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}</div>{aside}</div>;
}
function toneOf(value: string): BadgeTone {
  if (/darurat|mendesak|belum siap|pending|perlu triase/i.test(value)) return "danger";
  if (/menunggu|perhatian|demand|rutin/i.test(value)) return "warning";
  if (/ready|selesai|ditriase/i.test(value)) return "success";
  return "neutral";
}
function progress(label: string, value: number | null, detail: string, color: string) {
  return <div><div className="mb-2 flex items-center justify-between gap-2 text-sm"><span className="font-semibold">{label}</span><strong>{detail}</strong></div><div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={label} aria-valuenow={value ?? undefined} aria-valuetext={value === null ? "N/A" : undefined} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full" style={{ width: Math.min(value ?? 0, 100) + "%", background: color }} /></div></div>;
}

function Summary({ snapshot }: { snapshot: DashboardSnapshot }) {
  const trial = trialProgress(snapshot.trial, snapshot.asOf);
  const metrics = [
    { label: "Unit Aktif", value: snapshot.summary.activeUnits, detail: "Dari registry proyek dalam cakupan", color: "var(--lime)" },
    { label: "Permintaan dalam cakupan", value: snapshot.summary.requestCount, detail: snapshot.summary.needsTriage + " membutuhkan review IT", color: "#93e4d6" },
    { label: "Ready Backlog", value: snapshot.summary.readyBacklog, detail: snapshot.summary.readyBacklog ? "Gate terpenuhi; belum aktif" : "Belum ada unit terverifikasi", color: "var(--emerald)" },
  ];
  return <section aria-label="Ringkasan proyek" className="grid gap-5 rounded-[20px] bg-teal p-5 text-white shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.05fr] lg:p-6">
    {metrics.map((metric) => <div key={metric.label} className="flex min-w-0 items-center gap-4"><div className="metric-ring" style={{ color: metric.color }} aria-hidden="true" /><div className="min-w-0"><p className="text-xl font-extrabold">{metric.value} {metric.label}</p><p className="mt-1 text-sm text-white/85">{metric.detail}</p></div></div>)}
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-lime px-5 py-4 text-[#1c211f]"><div><p className="text-3xl font-extrabold tracking-tight">{trial.total ? trial.remaining + " hari kerja" : "N/A"}</p><p className="text-sm font-semibold">Ilustrasi User Trial · hingga {formatDate(snapshot.trial.deadline)}</p></div><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1c211f] text-lime"><Hourglass className="size-5" /></span></div>
  </section>;
}

function ActiveDelivery({ snapshot }: { snapshot: DashboardSnapshot }) {
  const unit = snapshot.activeDelivery;
  const trial = trialProgress(snapshot.trial, snapshot.asOf);
  return <Card aria-labelledby="active-delivery-title">
    <p className="mb-4 rounded-lg bg-muted p-3 text-xs font-semibold text-muted-foreground">Ilustrasi nonoperasional · {unit.id} belum memiliki proyek dan unit kanonis. Status, progress, jadwal, serta lock di bawah ini hanya contoh tampilan dan tidak masuk hitungan registry.</p>
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4"><div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Contoh Pengembangan · {unit.id}</p><h2 id="active-delivery-title" className="text-xl font-extrabold tracking-tight sm:text-2xl">{unit.name}</h2><p className="mt-1 text-sm text-muted-foreground">Fase contoh: {unit.phase} · Build {unit.build}</p></div><Badge tone="warning">{unit.health}</Badge></div>
    <ol className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-5" aria-label="Siklus unit proyek">
      {unit.lifecycle.map((step, index) => <li key={step.label} className="relative min-w-0 text-center">
        {index < unit.lifecycle.length - 1 && <span aria-hidden="true" className={`absolute left-1/2 right-[-50%] top-4 hidden h-[3px] md:block ${step.state === "complete" ? "bg-[#88b04b]" : "bg-border"}`} />}
        <span className={`relative mx-auto mb-2 flex size-8 items-center justify-center rounded-full ${step.state === "complete" ? "bg-[#88b04b] text-white" : step.state === "current" ? "bg-[#1c211f] text-lime" : "bg-muted text-muted-foreground"}`} aria-hidden="true">{step.state === "complete" ? <Check className="size-4" /> : <span className="size-2 rounded-full bg-current" />}</span>
        <p className="text-xs font-bold sm:text-sm">{step.label}</p><p className="mt-1 text-[11px] leading-4 text-muted-foreground sm:text-xs">{step.detail}</p>
      </li>)}
    </ol>
    <div className="mt-6 grid gap-4 border-t pt-5 md:grid-cols-3">
      {progress("Development", unit.developmentPercent, `${unit.developmentPercent}%`, "#94b948")}
      {progress("Internal Testing", safePercentage(unit.internalTesting.passed, unit.internalTesting.required), unit.internalTesting.required ? `${unit.internalTesting.passed}/${unit.internalTesting.required} tes wajib lulus` : "N/A · belum ada tes wajib", "#21df9a")}
      {progress("User Trial · eksekusi", safePercentage(snapshot.trial.executedCases, snapshot.trial.requiredCases), snapshot.trial.requiredCases ? `${snapshot.trial.executedCases}/${snapshot.trial.requiredCases} kasus` : "N/A · belum ada kasus wajib", "#749591")}
    </div>
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground"><span>Trial: {trial.total ? `hari kerja ${trial.elapsed}/${trial.total}` : "N/A · kalender belum tersedia"}</span><span>Lulus: {snapshot.trial.passedCases}/{snapshot.trial.executedCases} dieksekusi</span><span>Feedback terbuka: {snapshot.trial.openFeedback}</span><span>Acceptance: {snapshot.trial.acceptance}</span></div>
    <div className="soft-row mt-6 flex flex-wrap items-center gap-3 px-4 py-3 text-sm"><span className="size-2.5 rounded-full bg-warning" aria-hidden="true" /><span><strong>Tindakan berikutnya:</strong> {unit.nextAction.title}</span><span className="text-muted-foreground">Pemilik: {unit.nextAction.owner}</span><span className="text-xs text-muted-foreground">{unit.nextAction.note}</span></div>
    <div className="mt-6 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2 xl:grid-cols-4">
      <div><p className="text-xs text-muted-foreground">Baseline awal</p><strong>{formatDate(unit.baselineDate)}</strong></div>
      <div><p className="text-xs text-muted-foreground">Komitmen terkini</p><strong>{formatDate(unit.committedDate)}</strong></div>
      <div><p className="text-xs text-muted-foreground">Forecast</p><strong className="text-[#c8533b] dark:text-[#f49b83]">{formatDate(unit.forecastDate)}</strong></div>
      <div><p className="text-xs text-muted-foreground">Resource lock</p><strong className="inline-flex items-center gap-1"><LockKeyhole className="size-3.5" />{unit.resourceLock.active ? "Aktif untuk unit ini" : "Tidak aktif"}</strong></div>
    </div>
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground"><span>Rilis: {snapshot.trial.release}</span><span>Closure: {snapshot.trial.closure}</span><span>Development selesai tidak berarti unit/proyek selesai.</span></div>
  </Card>;
}

function Workload({ people }: { people: DashboardSnapshot["workload"] }) {
  const legend = [ ["Development", "#94b948"], ["Testing", "#21df9a"], ["Maintenance", "#749591"], ["Emergency", "#de7a61"], ["Tersedia", "#e6e8eb"] ];
  return <Card aria-labelledby="workload-title"><SectionHeading title="Kapasitas Developer" subtitle="Satu Frontend dan satu Backend · jam efektif minggu ini" />
    <div className="space-y-7">{people.map((person) => { const total = workloadTotals(person); const segments = [person.developmentHours, person.testingHours, person.maintenanceHours, person.emergencyHours, total.free]; return <div key={person.name}>
      <div className="mb-3 flex items-center gap-3"><Avatar initials={person.initials} /><div className="min-w-0 flex-1"><p className="text-sm font-bold">{person.name}</p><p className="text-xs text-muted-foreground">{person.role} · tersedia {person.availableHours} jam</p></div><strong className={`text-xl ${total.overload ? "text-[#de7a61]" : ""}`}>{total.utilization === null ? "N/A" : `${total.utilization}%`}</strong></div>
      <div className="capacity-track" aria-label={`${person.name}: ${total.planned} jam rencana dan ${person.emergencyHours} jam interupsi dari ${person.availableHours} jam efektif`} role="img">{segments.map((hours, index) => hours > 0 && <span key={index} style={{ width: `${hours / Math.max(total.allocated, person.availableHours) * 100}%`, background: legend[index][1] }} />)}</div>
      <div className="mt-2 flex flex-wrap justify-between gap-1 text-xs text-muted-foreground"><span>{total.planned} jam rencana + {person.emergencyHours} jam darurat / {person.availableHours} jam efektif · {total.free} jam tersedia</span><span>{total.overload ? `Lebih ${total.overload} jam; perlu penyesuaian` : `${person.actualLoggedHours} jam aktual tercatat`}</span></div>
      <p className="mt-1 text-[11px] text-muted-foreground">{person.standardHours} jam standar − {person.reserveHours} jam reserve − {person.absenceHours} jam absen = {person.availableHours} jam efektif · {person.actualLoggedHours} jam aktual tercatat</p>
    </div>; })}</div>
    <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t pt-4">{legend.map(([name, color]) => <span key={name} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><i className="size-2.5 rounded-full" style={{ background: color }} />{name}</span>)}</div>
    <p className="mt-3 text-xs text-muted-foreground">Utilisasi adalah jam kerja terencana ÷ jam efektif; tidak menunjukkan status resource lock.</p>
  </Card>;
}

function Timeline({ entries }: { entries: DashboardSnapshot["timeline"] }) {
  const start = Date.parse("2026-12-22T00:00:00Z"); const end = Date.parse("2027-01-28T00:00:00Z");
  const position = (date: string) => Math.max(0, Math.min(100, (Date.parse(`${date}T00:00:00Z`) - start) / (end - start) * 100));
  const colors = { active: "#d9fc52", demand: "#749591", ready: "#21df9a" };
  return <Card className="bg-[#1c211f] text-white dark:bg-[#28332d]" aria-labelledby="timeline-title"><SectionHeading title="Timeline Pengembangan" subtitle="Ilustrasi nonoperasional · bukan jadwal unit kanonis" aside={<Badge tone="dark" className="bg-white/10 text-white">{entries.length} Contoh</Badge>} />
    <div className="hidden lg:block"><div className="mb-4 ml-[132px] flex justify-between text-xs text-white/65"><span>22 Des</span><span>1 Jan</span><span>11 Jan</span><span>18 Jan</span><span>28 Jan</span></div><div className="space-y-5">{entries.map((item) => <div key={item.id} className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-5"><strong className="text-xs">{item.id}</strong><div><div className="timeline-track"><span className="timeline-bar" style={{ left: `${position(item.start)}%`, width: `${Math.max(4, position(item.end) - position(item.start))}%`, background: colors[item.kind] }} /></div><p className="mt-1 text-[11px] text-white/65">{item.label} · {item.note}</p></div></div>)}</div></div>
    <ul className="space-y-3 lg:hidden">{entries.map((item) => <li key={item.id} className="rounded-xl bg-white/10 p-3"><div className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: colors[item.kind] }} /><strong className="text-sm">{item.id}</strong></div><p className="mt-1 text-sm">{item.label}</p><p className="mt-1 text-xs text-white/70">{formatDate(item.start)} – {formatDate(item.end)} · {item.note}</p></li>)}</ul>
    <div className="mt-6 flex flex-wrap gap-4 border-t border-white/15 pt-4 text-xs text-white/75"><StatusIndicator label="Unit aktif / forecast" tone="dark" /><StatusIndicator label="Demand estimasi" tone="neutral" />{entries.some((item) => item.kind === "ready") && <StatusIndicator label="Ready belum dijadwalkan" tone="success" />}</div>
  </Card>;
}

function RowList({ rows }: { rows: { id: string; title: string; status?: string; age?: string; detail?: string; kind?: Tone }[] }) {
  if (!rows.length) return <p className="soft-row p-5 text-sm text-muted-foreground">Belum ada item dalam pratinjau ini.</p>;
  return <ul className="space-y-3">{rows.map((row) => <li key={row.id} className="soft-row flex min-w-0 flex-wrap items-center gap-3 px-4 py-3"><span className={`size-2.5 shrink-0 rounded-full ${row.kind === "danger" ? "bg-warning" : row.kind === "warning" ? "bg-[#a4c330]" : "bg-teal"}`} aria-hidden="true" /><div className="min-w-[150px] flex-1"><p className="text-sm font-bold">{row.id} · {row.title}</p>{row.detail && <p className="mt-1 text-xs text-muted-foreground">{row.detail}</p>}{row.age && <p className="mt-1 text-xs text-muted-foreground">Umur: {row.age}</p>}</div>{row.status && <Badge tone={toneOf(row.status)}>{row.status}</Badge>}</li>)}</ul>;
}

export function DashboardView({ snapshot, user }: { snapshot: DashboardSnapshot; user: PreviewUser }) {
  const trial = trialProgress(snapshot.trial, snapshot.asOf);
  return <div className="space-y-6">
    <section className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-teal">{formatAsOf(snapshot.asOf)}</p><h1 className="mt-2 text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold leading-tight tracking-tight">Selamat pagi, {user.name}</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">{snapshot.summary.activeUnits} unit pengembangan aktif dalam registry, {snapshot.summary.urgentIncidents} insiden contoh, dan {snapshot.summary.pendingApprovals} persetujuan tertunda.</p></div><div className="surface-card min-w-[220px] px-4 py-3"><p className="text-sm font-bold">Tindakan hari ini</p><p className="mt-2 text-xs"><StatusIndicator label={`${snapshot.summary.urgentIncidents} insiden mendesak`} tone="danger" /></p><p className="mt-1 text-xs"><StatusIndicator label={`${snapshot.summary.pendingApprovals} persetujuan tertunda`} tone="warning" /></p></div></section>
    <div className="flex flex-wrap items-center justify-between gap-2"><DashboardFilters period={snapshot.period} team={snapshot.team} /><p className="text-xs text-muted-foreground">Data per {formatAsOf(snapshot.asOf)} WIB · fixture sintetis</p></div>
    <Summary snapshot={snapshot} />
    <Card><SectionHeading title="Proyek dalam cakupan" subtitle="Identitas dan status dari registry proyek yang sama dengan Daftar Proyek dan Detail Aplikasi" />{snapshot.projects.length ? <ul className="space-y-2">{snapshot.projects.map((project) => <li key={project.id} className="soft-row px-4 py-3 text-sm"><strong>{project.code} · {project.name}</strong><p className="mt-1 text-xs text-muted-foreground">{project.units.map((unit) => `${unit.code} (${projectStatusLabels[unit.state]})`).join(", ") || "Unit belum tersedia"} · {projectStatusLabels[project.status]} · Progress {project.progressPercent === null ? "N/A" : `${project.progressPercent}%`} · Jadwal committed {project.committedDate ?? "belum tersedia"}</p></li>)}</ul> : <p className="text-sm text-muted-foreground">Belum ada proyek dalam cakupan.</p>}</Card>
    <ActiveDelivery snapshot={snapshot} />
    <div className="grid gap-6 xl:grid-cols-2"><Workload people={snapshot.workload} /><Timeline entries={snapshot.timeline} /></div>
    <div className="grid gap-6 xl:grid-cols-2"><Card><SectionHeading title="Perlu Perhatian & Keputusan Tertunda" subtitle={`${snapshot.attention.length} item membutuhkan tindakan`} aside={<Badge tone="danger">{snapshot.attention.length} Item</Badge>} /><RowList rows={snapshot.attention.map((row) => ({ ...row, status: row.kind === "danger" ? "Mendesak" : "Menunggu keputusan" }))} /></Card><Card><SectionHeading title="Rencana Pengembangan Berikutnya" subtitle="Rencana setelah unit aktif ditutup; tanggal estimasi belum menjadi jadwal yang dikomitmenkan" /><RowList rows={snapshot.upcoming.map((row) => ({ id: row.id, title: row.title, detail: `${row.dateLabel} · ${row.detail}`, status: row.status }))} /></Card></div>
    <div className="grid gap-6 xl:grid-cols-2"><Card><SectionHeading title="Kotak Masuk Permintaan" subtitle={`${snapshot.summary.inboxCount} permintaan · ${snapshot.summary.needsTriage} perlu review IT`} aside={<Inbox aria-hidden="true" className="size-5 text-teal" />} /><RowList rows={snapshot.inbox} /></Card><Card><SectionHeading title="Backlog Pengembangan" subtitle="Demand dan Ready dipisah menurut gate" /><RowList rows={snapshot.backlog} /></Card></div>
    <div className="grid gap-6 xl:grid-cols-2"><Card><SectionHeading title="Pemeliharaan & Darurat" subtitle="Interupsi dicatat terpisah dari rencana development" aside={<Badge tone="danger">6 jam interupsi</Badge>} /><RowList rows={snapshot.operations} /></Card><Card><SectionHeading title="Aktivitas Terbaru" subtitle="Waktu absolut agar kronologi dapat diperiksa" /><ul className="space-y-4">{snapshot.activity.map((event, index) => <li key={`${event.actor}-${index}`} className="flex gap-3"><Avatar initials={event.initials} /><div><p className="text-sm"><strong>{event.actor}</strong> {event.action}</p><p className="mt-1 text-xs text-muted-foreground">{formatAsOf(event.at)} WIB{event.illustrative ? " · ilustrasi nonoperasional" : ""}</p></div></li>)}</ul></Card></div>
    <div className="flex flex-wrap items-start gap-3 rounded-2xl bg-[#e3f5ee] p-4 text-sm text-[#1c211f] dark:bg-[#28443b] dark:text-[#edf4ef]"><ShieldCheck className="size-5 shrink-0" /><p><strong>Catatan pratinjau:</strong> Trial dihitung dari daftar {trial.total} hari kerja pada kalender contoh. Approval, gate, lock, kapasitas, serta izin akses yang otoritatif harus diproses backend. Tidak ada tindakan mutasi pada dashboard ini.</p></div>
  </div>;
}

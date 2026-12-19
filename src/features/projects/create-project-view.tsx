"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ClipboardCheck, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CreateProjectContext, CreateProjectDraft } from "./create-types";
import { emptyProjectDraft } from "./create-types";
import { validateProjectDraft } from "./create-validation";
import { projectSourceLabels } from "./presentation";

const control = "min-h-11 w-full rounded-xl border border-input bg-surface px-3 text-sm text-foreground focus-visible:border-ring";

export function CreateProjectView({ context, itOwnerName }: { context: CreateProjectContext; itOwnerName: string }) {
  const router = useRouter();
  const [form, setForm] = useState<CreateProjectDraft>(() => emptyProjectDraft(context.itOwnerId));
  const [dirty, setDirty] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const issues = reviewed ? validateProjectDraft(form, context) : [];
  const error = (field: keyof CreateProjectDraft) => issues.find((issue) => issue.field === field)?.message;
  const update = <K extends keyof CreateProjectDraft>(field: K, value: CreateProjectDraft[K]) => {
    setForm((current) => ({ ...current, [field]: value,
      ...((field === "sourceType" || field === "applicationId") ? { demandItemIds: [] } : {}),
      ...(field === "sourceType" && value === "INTERNAL_IT" ? { businessOwnerId: "" } : {}),
    }));
    setDirty(true);
    setReviewed(false);
  };
  const cancel = () => {
    if (!dirty || window.confirm("Ada perubahan yang belum disimpan. Batalkan dan kembali ke daftar?")) router.push("/projects");
  };
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const field = (id: keyof CreateProjectDraft, label: string, required = false) => <div className="space-y-2">
    <label htmlFor={id} className="text-sm font-semibold">{label}{required ? <span className="ml-1 text-destructive">*</span> : null}</label>
    <Input id={id} value={String(form[id])} onChange={(event) => update(id, event.target.value as never)} aria-invalid={Boolean(error(id))} className={error(id) ? "border-destructive" : ""} />
    {error(id) ? <p className="text-xs text-destructive">{error(id)}</p> : null}
  </div>;
  const textArea = (id: "background" | "objective", label: string) => <div className="space-y-2">
    <label htmlFor={id} className="text-sm font-semibold">{label}<span className="ml-1 text-destructive">*</span></label>
    <textarea id={id} rows={4} value={form[id]} onChange={(event) => update(id, event.target.value)} aria-invalid={Boolean(error(id))} className={`${control} resize-y py-3 ${error(id) ? "border-destructive" : ""}`} />
    {error(id) ? <p className="text-xs text-destructive">{error(id)}</p> : null}
  </div>;
  const select = (id: keyof CreateProjectDraft, label: string, options: [string, string][], required = false, blank = "Pilih...") => <div className="space-y-2">
    <label htmlFor={id} className="text-sm font-semibold">{label}{required ? <span className="ml-1 text-destructive">*</span> : null}</label>
    <select id={id} value={String(form[id])} onChange={(event) => update(id, event.target.value as never)} aria-invalid={Boolean(error(id))} className={`${control} ${error(id) ? "border-destructive" : ""}`}><option value="">{blank}</option>{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
    {error(id) ? <p className="text-xs text-destructive">{error(id)}</p> : null}
  </div>;
  const people = Object.entries(context.people);
  const selected = context.demandOptions.filter((option) => form.demandItemIds.includes(option.itemId));
  const availableDemand = context.demandOptions.filter((option) => (option.applicationId ?? "") === form.applicationId);

  return <div className="min-w-0 space-y-6">
    <header><button type="button" onClick={cancel} className="mb-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Kembali ke daftar</button><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Buat Proyek</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Tinjau calon proyek dari item Demand atau inisiatif internal IT. Input ini belum membuat proyek maupun mengubah request.</p></header>
    <Card className="space-y-5"><div><h2 className="text-lg font-bold">1. Identitas dan sumber</h2><p className="mt-1 text-sm text-muted-foreground">Pilih sumber sebelum menautkan item Demand.</p></div>
      {select("sourceType", "Sumber proyek", Object.entries(projectSourceLabels), true)}
      {field("name", "Nama proyek", true)}
      {select("applicationId", "Aplikasi terkait", Object.entries(context.applications), false, "Belum terkait / aplikasi baru")}
      <div className="grid gap-5 sm:grid-cols-2">{textArea("background", "Latar belakang")}{textArea("objective", "Tujuan")}</div>
    </Card>
    <Card className="space-y-5"><div><h2 className="text-lg font-bold">2. Pemilik dan otorisasi</h2><p className="mt-1 text-sm text-muted-foreground">Pilihan sponsor adalah calon referensi; approval dan hak sponsor belum diverifikasi.</p></div>
      <div className="grid gap-5 sm:grid-cols-2">{select("businessOwnerId", "Business Owner", people, form.sourceType === "BUSINESS_REQUEST", "Belum ditetapkan")}{select("sponsorId", "Calon sponsor", [...people, [context.itOwnerId, itOwnerName]], true)}</div>
      <div><p className="text-sm font-semibold">Penanggung jawab IT</p><p className="mt-2 rounded-xl bg-muted p-3 text-sm">{itOwnerName} · akun preview</p>{error("itOwnerId") ? <p className="text-xs text-destructive">{error("itOwnerId")}</p> : null}</div>
    </Card>
    <Card className="space-y-5"><div><h2 className="text-lg font-bold">3. Sumber Demand dan prioritas</h2><p className="mt-1 text-sm text-muted-foreground">Prioritas adalah catatan usulan, bukan komitmen jadwal atau status Ready.</p></div>
      {form.sourceType === "BUSINESS_REQUEST" ? <div><p className="text-sm font-semibold">Item Demand eligible <span className="text-destructive">*</span></p><p className="mt-1 text-xs text-muted-foreground">Hanya item diterima untuk analisis dan belum direncanakan pada aplikasi terpilih. Setiap item dipilih terpisah.</p>{availableDemand.length ? <div className="mt-3 space-y-2">{availableDemand.map((option) => <label key={option.itemId} className="flex items-start gap-3 rounded-xl bg-muted p-3 text-sm"><input type="checkbox" className="mt-1" checked={form.demandItemIds.includes(option.itemId)} onChange={(event) => update("demandItemIds", event.target.checked ? [...form.demandItemIds, option.itemId] : form.demandItemIds.filter((id) => id !== option.itemId))} /><span><strong>{option.requestCode} · {option.itemTitle}</strong><span className="block text-xs text-muted-foreground">Item {option.itemId}</span></span></label>)}</div> : <p className="mt-3 rounded-xl bg-muted p-4 text-sm text-muted-foreground">Belum ada item Demand eligible untuk aplikasi ini dalam cakupan preview.</p>}{error("demandItemIds") ? <p className="mt-2 text-xs text-destructive">{error("demandItemIds")}</p> : null}</div> : <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Inisiatif internal IT tidak memerlukan request ID. Proposal dan approval IT Manager tetap diperlukan sebelum proyek dapat diotorisasi.</p>}
      {field("priorityNote", "Catatan prioritas usulan")}
    </Card>
    <Card className="space-y-5"><div><h2 className="text-lg font-bold">4. Tinjau input</h2><p className="mt-1 text-sm text-muted-foreground">Ringkasan ini hanya di halaman ini; belum ada penyimpanan draf proyek pada preview.</p></div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Proyek</dt><dd className="font-semibold">{form.name.trim() || "Belum diisi"}</dd></div><div><dt className="text-muted-foreground">Sumber</dt><dd>{form.sourceType ? projectSourceLabels[form.sourceType] : "Belum dipilih"}</dd></div><div><dt className="text-muted-foreground">Aplikasi</dt><dd>{context.applications[form.applicationId] ?? "Belum dipilih"}</dd></div><div><dt className="text-muted-foreground">Item Demand</dt><dd>{selected.map((item) => `${item.requestCode}/${item.itemId}`).join(", ") || "Tidak ada"}</dd></div></dl>
      {reviewed ? <div role="status" className="rounded-xl bg-muted p-4 text-sm">{issues.length ? <><strong>{issues.length} isian perlu diperiksa:</strong><ul className="mt-2 list-inside list-disc space-y-1">{issues.map((issue, index) => <li key={`${issue.field}-${index}`}>{issue.message}</li>)}</ul></> : <p>Input lengkap untuk ditinjau. Otorisasi dan penyimpanan proyek tetap menunggu backend.</p>}</div> : null}
      <div className="flex flex-wrap gap-3"><button type="button" onClick={() => setReviewed(true)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1c211f] px-5 text-sm font-bold text-white dark:bg-lime dark:text-[#1c211f]"><ClipboardCheck className="size-4" /> Tinjau input</button><button type="button" disabled title="Draft proyek belum didukung oleh preview. Otorisasi sumber dan sponsor menunggu backend." className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-5 text-sm font-semibold opacity-55"><Save className="size-4" /> Simpan Draf</button><button type="button" disabled title="Pembuatan proyek memerlukan otorisasi sumber, sponsor, approval, dan validasi backend." className="min-h-11 rounded-xl border px-5 text-sm font-semibold opacity-55">Buat Proyek</button><button type="button" onClick={cancel} className="min-h-11 rounded-xl px-5 text-sm font-semibold hover:bg-muted">Batal</button></div>
      <p className="text-xs text-muted-foreground">Simpan Draf dan Buat Proyek nonaktif: preview belum memiliki approval proposal internal atau otorisasi sumber/sponsor. Tidak ada unit, scope approved, jadwal committed, progress, Ready, atau resource lock yang dibuat.</p>
    </Card>
  </div>;
}

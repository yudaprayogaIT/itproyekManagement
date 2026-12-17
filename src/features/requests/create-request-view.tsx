"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, FileText, Plus, Save, Send, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { RequestCatalog, RequestPreviewAccess } from "./types";
import type { PreviewRoutingPolicy, RequestFormDraft, RequestFormItem, RequestType } from "./create-types";
import { emptyRequestForm, emptyRequestItem } from "./create-types";
import { getMissingFields, resolvePreviewRoute } from "./create-validation";
import { saveRequestPreview } from "@/app/(workspace)/requests/new/actions";

const controlClass = "min-h-11 w-full min-w-0 rounded-xl border border-input bg-surface px-3 text-sm text-foreground focus-visible:border-ring";
const textareaClass = `${controlClass} resize-y py-3`;
const primaryClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1c211f] px-5 text-sm font-bold text-white transition-colors hover:bg-[#333a36] disabled:cursor-wait disabled:opacity-60 dark:bg-lime dark:text-[#1c211f]";
const secondaryClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border bg-surface px-5 text-sm font-semibold hover:bg-muted disabled:opacity-60";
const priorityLabels = { LOW: "Rendah", MEDIUM: "Sedang", HIGH: "Tinggi" } as const;

function FormInput({ id, label, value, onChange, required, error, type = "text", placeholder, errorText }: {
  id: string; label: string; value: string; onChange: (value: string) => void;
  required?: boolean; error?: boolean; type?: string; placeholder?: string; errorText?: string;
}) {
  return <div className="min-w-0 space-y-2">
    <label htmlFor={id} className="block text-sm font-semibold">{label}{required && <span className="ml-1 text-destructive">*</span>}</label>
    <Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-invalid={error || undefined} className={error ? "border-destructive" : ""} />
    {error && <p className="text-xs text-destructive">{errorText ?? "Wajib diisi sebelum mengirim permintaan."}</p>}
  </div>;
}

function FormTextArea({ id, label, value, onChange, required, error, rows = 3, hint }: {
  id: string; label: string; value: string; onChange: (value: string) => void;
  required?: boolean; error?: boolean; rows?: number; hint?: string;
}) {
  return <div className="min-w-0 space-y-2">
    <label htmlFor={id} className="block text-sm font-semibold">{label}{required && <span className="ml-1 text-destructive">*</span>}</label>
    {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} rows={rows} aria-invalid={error || undefined} className={`${textareaClass} ${error ? "border-destructive" : ""}`} />
    {error && <p className="text-xs text-destructive">Wajib diisi sebelum mengirim permintaan.</p>}
  </div>;
}

function FormSelect({ id, label, value, onChange, options, required, error, emptyLabel = "Pilih..." }: {
  id: string; label: string; value: string; onChange: (value: string) => void;
  options: { value: string; label: string }[]; required?: boolean; error?: boolean; emptyLabel?: string;
}) {
  return <div className="min-w-0 space-y-2">
    <label htmlFor={id} className="block text-sm font-semibold">{label}{required && <span className="ml-1 text-destructive">*</span>}</label>
    <select id={id} className={`${controlClass} ${error ? "border-destructive" : ""}`} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={error || undefined}>
      <option value="">{emptyLabel}</option>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    {error && <p className="text-xs text-destructive">Pilih nilai yang tersedia sebelum mengirim.</p>}
  </div>;
}

function SectionHeading({ number, title, detail, action, accent = false }: { number: number; title: string; detail: string; action?: React.ReactNode; accent?: boolean }) {
  return <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b pb-5">
    <div className="flex min-w-0 items-start gap-3"><span className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${accent ? "bg-lime text-[#1c211f]" : "bg-muted"}`}>{number}</span><div><h2 className="text-lg font-extrabold sm:text-xl">{title}</h2><p className={`mt-1 text-sm ${accent ? "text-white/70 dark:text-muted-foreground" : "text-muted-foreground"}`}>{detail}</p></div></div>
    {action}
  </div>;
}

export function CreateRequestView({ catalog, access, routingPolicy, draft, requestedDraftId }: {
  catalog: RequestCatalog;
  access: RequestPreviewAccess;
  routingPolicy: PreviewRoutingPolicy;
  draft: { id: string; code: string; form: RequestFormDraft } | null;
  requestedDraftId: string | null;
}) {
  const router = useRouter();
  const [form, setForm] = useState<RequestFormDraft>(() => draft?.form ?? emptyRequestForm());
  const [draftId, setDraftId] = useState<string | null>(draft?.id ?? null);
  const [draftCode, setDraftCode] = useState<string | null>(draft?.code ?? null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<"draft" | "submit" | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [message, setMessage] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const missing = getMissingFields(form, catalog, access, routingPolicy);
  const errors = new Set(showErrors ? missing.map((field) => field.key) : []);
  const route = resolvePreviewRoute(form, routingPolicy);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    const onLink = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hash && anchor.pathname === location.pathname || anchor.origin !== location.origin || anchor.pathname === location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      if (window.confirm("Ada perubahan yang belum disimpan. Keluar dari formulir?")) router.push(anchor.pathname + anchor.search);
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", onLink, true);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("click", onLink, true); };
  }, [dirty, router]);

  function update<K extends keyof RequestFormDraft>(key: K, value: RequestFormDraft[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setSavedMessage("");
  }
  function changeType(type: RequestType) {
    if (type === form.type) return;
    if ((form.application_id || form.proposed_application_name || form.target_users) && !window.confirm("Mengubah jenis permintaan akan mengosongkan pilihan aplikasi yang tidak sesuai. Lanjutkan?")) return;
    setForm((current) => ({ ...current, type, application_id: "", proposed_application_name: "", target_users: "" }));
    setDirty(true);
  }
  function updateItem(key: string, field: keyof RequestFormItem, value: string) {
    setForm((current) => ({ ...current, items: current.items.map((item) => item.client_key === key ? { ...item, [field]: value } : item) }));
    setDirty(true);
    setSavedMessage("");
  }
  function addItem() { update("items", [...form.items, emptyRequestItem()]); }
  function removeItem(key: string) { update("items", form.items.filter((item) => item.client_key !== key)); }
  function cancel() {
    if (!dirty || window.confirm("Ada perubahan yang belum disimpan. Batalkan dan kembali ke daftar?")) router.push("/requests");
  }
  async function persist(submit: boolean) {
    if (busy) return;
    setMessage("");
    setSavedMessage("");
    if (submit && missing.length) {
      setShowErrors(true);
      setMessage("Permintaan belum lengkap. Periksa daftar isian wajib pada bagian Tinjau & kirim.");
      document.getElementById("step-review")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setBusy(submit ? "submit" : "draft");
    try {
      const result = await saveRequestPreview(form, draftId, submit);
      if (!result.ok) {
        setMessage(result.message);
        if (result.missing) setShowErrors(true);
        return;
      }
      setDirty(false);
      setShowErrors(false);
      setDraftId(result.id);
      setDraftCode(result.code);
      if (submit) {
        router.push(`/requests/${result.id}`);
        router.refresh();
      } else {
        setSavedMessage(`Draf ${result.code} tersimpan sementara. Draf tersedia di Daftar Permintaan selama server development tetap berjalan.`);
        if (!draftId) router.replace(`/requests/new?draft=${result.id}`);
      }
    } catch {
      setMessage("Permintaan belum dapat disimpan. Coba lagi.");
    } finally {
      setBusy(null);
    }
  }

  const peopleOptions = Object.entries(catalog.people).map(([value, label]) => ({ value, label }));
  const departmentOptions = access.department_ids.filter((id) => catalog.departments[id]).map((value) => ({ value, label: catalog.departments[value] }));
  const branchOptions = Object.entries(catalog.branches).filter(([id]) => !form.origin_branch_ids.includes(id)).map(([value, label]) => ({ value, label }));
  const priorityOptions = Object.entries(priorityLabels).map(([value, label]) => ({ value, label }));
  const appName = form.type === "NEW_APPLICATION" ? form.proposed_application_name : catalog.applications[form.application_id];

  return <div className="min-w-0 space-y-6 pb-10">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0"><button type="button" onClick={cancel} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Kembali ke daftar</button><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{draftCode ? `Lanjutkan ${draftCode}` : "Buat Permintaan"}</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Simpan draf untuk dilanjutkan, atau kirim setelah identitas, konsep, dan item kebutuhan lengkap.</p></div>
      <span className="rounded-full border bg-surface px-4 py-2 text-xs font-semibold">{dirty ? "Perubahan belum disimpan" : draftCode ? "Draf tersimpan" : "Draf baru"}</span>
    </div>
    {requestedDraftId && !draft && <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">Draf preview tidak tersedia. Penyimpanan preview hilang saat server development dimulai ulang.</div>}
    {message && <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" />{message}</div>}
    {savedMessage && <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald/40 bg-secondary p-4 text-sm"><CheckCircle2 className="mt-0.5 size-4 shrink-0" />{savedMessage}</div>}
    <nav aria-label="Tahapan formulir" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
      {[
        ["step-identity", "1", "Identitas permintaan"],
        ["step-concept", "2", "Latar belakang & konsep"],
        ["step-items", "3", "Item kebutuhan"],
        ["step-review", "4", "Tinjau & kirim"],
      ].map(([href, number, label]) => <a key={href} href={`#${href}`} className="flex min-w-0 items-center gap-3 rounded-xl border bg-surface px-4 py-3 text-sm font-semibold hover:border-ring"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs">{number}</span><span className="truncate">{label}</span></a>)}
    </nav>

    <Card id="step-identity" className="min-w-0 scroll-mt-6">
      <SectionHeading number={1} title="Identitas permintaan" detail="Tentukan jenis, aplikasi, dan unit bisnis asal permintaan." />
      <div className="space-y-5">
        <div id="type" className="space-y-2"><p className="text-sm font-semibold">Jenis permintaan <span className="text-destructive">*</span></p><div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-muted p-1" role="group" aria-label="Jenis permintaan">{([["EXISTING_APPLICATION", "Aplikasi Existing"], ["NEW_APPLICATION", "Aplikasi Baru"]] as const).map(([value, label]) => <button type="button" key={value} aria-pressed={form.type === value} onClick={() => changeType(value)} className={`min-h-10 rounded-lg px-4 text-sm font-semibold ${form.type === value ? "bg-[#1c211f] text-white dark:bg-lime dark:text-[#1c211f]" : "text-muted-foreground"}`}>{label}</button>)}</div>{errors.has("type") && <p className="text-xs text-destructive">Pilih jenis permintaan.</p>}</div>
        <FormInput id="title" label="Judul permintaan" required value={form.title} onChange={(value) => update("title", value)} error={errors.has("title")} placeholder="Ringkas kebutuhan bisnis Anda" />
        <div className="grid gap-5 md:grid-cols-2">
          {form.type === "EXISTING_APPLICATION" && <FormSelect id="application_id" label="Aplikasi existing" required value={form.application_id} onChange={(value) => update("application_id", value)} options={Object.entries(catalog.applications).map(([value, label]) => ({ value, label }))} error={errors.has("application_id")} />}
          {form.type === "NEW_APPLICATION" && <><FormInput id="proposed_application_name" label="Nama aplikasi usulan" required value={form.proposed_application_name} onChange={(value) => update("proposed_application_name", value)} error={errors.has("proposed_application_name")} /><FormInput id="target_users" label="Pengguna sasaran" required value={form.target_users} onChange={(value) => update("target_users", value)} error={errors.has("target_users")} placeholder="Contoh: kasir seluruh cabang" /></>}
          <FormSelect id="requesting_department_id" label="Departemen pemohon" required value={form.requesting_department_id} onChange={(value) => update("requesting_department_id", value)} options={departmentOptions} error={errors.has("requesting_department_id")} />
          <div id="origin_branch_ids" className="min-w-0 space-y-2"><label htmlFor="add-origin" className="block text-sm font-semibold">Cabang/origin <span className="text-destructive">*</span></label><select id="add-origin" value="" onChange={(event) => { if (event.target.value) update("origin_branch_ids", [...form.origin_branch_ids, event.target.value]); }} className={controlClass}><option value="">+ Tambah cabang</option>{branchOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select><div className="flex flex-wrap gap-2">{form.origin_branch_ids.map((id) => <span key={id} className="inline-flex max-w-full items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold"><span className="truncate">{catalog.branches[id] ?? id}</span><button type="button" aria-label={`Hapus ${catalog.branches[id] ?? id}`} onClick={() => update("origin_branch_ids", form.origin_branch_ids.filter((branch) => branch !== id))}><X className="size-3.5" /></button></span>)}</div>{errors.has("origin_branch_ids") && <p className="text-xs text-destructive">Pilih minimal satu cabang yang tersedia.</p>}</div>
          <FormSelect id="business_owner_id" label="Business Owner" required value={form.business_owner_id} onChange={(value) => update("business_owner_id", value)} options={peopleOptions} error={errors.has("business_owner_id")} />
          <FormSelect id="business_pic_id" label="Business PIC" required value={form.business_pic_id} onChange={(value) => update("business_pic_id", value)} options={peopleOptions} error={errors.has("business_pic_id")} />
          <FormInput id="desired_date" label="Tanggal yang diharapkan" value={form.desired_date} onChange={(value) => update("desired_date", value)} placeholder="DD/MM/YYYY" error={errors.has("desired_date")} errorText="Gunakan tanggal valid dengan format DD/MM/YYYY." />
          <FormSelect id="urgency" label="Urgensi pengguna" required value={form.urgency} onChange={(value) => update("urgency", value as RequestFormDraft["urgency"])} options={priorityOptions} error={errors.has("urgency")} />
        </div>
        <p className="text-xs text-muted-foreground">Tanggal yang diharapkan adalah usulan pemohon dan belum menjadi jadwal pengembangan yang dikomitmenkan.</p>
        <FormInput id="urgency_reason" label="Alasan urgensi" required value={form.urgency_reason} onChange={(value) => update("urgency_reason", value)} error={errors.has("urgency_reason")} />
      </div>
    </Card>

    <Card id="step-concept" className="min-w-0 scroll-mt-6">
      <SectionHeading number={2} title="Latar belakang & konsep" detail="Jelaskan masalah, tujuan, alur, dan aturan bisnis agar tim peninjau memahami kebutuhan." />
      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2"><FormTextArea id="problem" label="Masalah bisnis" required value={form.problem} onChange={(value) => update("problem", value)} error={errors.has("problem")} hint="Apa kendala utama saat ini dan siapa yang terdampak?" /></div>
        <FormTextArea id="current_process" label="Proses saat ini" value={form.current_process} onChange={(value) => update("current_process", value)} />
        <FormTextArea id="objective" label="Tujuan / manfaat" required value={form.objective} onChange={(value) => update("objective", value)} error={errors.has("objective")} />
        <FormTextArea id="concept_flow" label="Konsep dan alur bisnis" required value={form.concept_flow} onChange={(value) => update("concept_flow", value)} error={errors.has("concept_flow")} />
        <FormTextArea id="business_rules" label="Aturan bisnis" required value={form.business_rules} onChange={(value) => update("business_rules", value)} error={errors.has("business_rules")} />
        <div className="md:col-span-2"><FormTextArea id="expected_outcome" label="Hasil keseluruhan yang diharapkan" value={form.expected_outcome} onChange={(value) => update("expected_outcome", value)} rows={2} /></div>
        <div className="min-w-0 space-y-3 md:col-span-2"><label htmlFor="attachments" className="block text-sm font-semibold">Lampiran pendukung</label><div className="rounded-xl border border-dashed bg-muted/50 p-5"><input id="attachments" type="file" multiple className="block w-full max-w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2" onChange={(event) => { const names = Array.from(event.target.files ?? []).map((file) => file.name); if (names.length) update("attachment_names", [...new Set([...form.attachment_names, ...names])]); event.target.value = ""; }} /><p className="mt-2 text-xs text-muted-foreground">Preview hanya mencatat nama berkas. Isi berkas belum diunggah atau disimpan ke backend.</p></div>{form.attachment_names.map((name) => <div key={name} className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-secondary px-4 py-2 text-sm"><span className="flex min-w-0 items-center gap-2"><FileText className="size-4 shrink-0" /><span className="truncate">{name} · dipilih lokal, belum diunggah</span></span><button type="button" aria-label={`Hapus lampiran ${name}`} onClick={() => update("attachment_names", form.attachment_names.filter((item) => item !== name))}><Trash2 className="size-4" /></button></div>)}</div>
      </div>
    </Card>

    <Card id="step-items" className="min-w-0 scroll-mt-6">
      <SectionHeading number={3} title="Item kebutuhan" detail="Draf boleh kosong; pengajuan resmi memerlukan minimal satu item lengkap." action={<button type="button" className={secondaryClass} onClick={addItem}><Plus className="size-4" /> Tambah item</button>} />
      {form.items.length === 0 && <div id="items" className="rounded-xl border border-dashed bg-muted/40 px-5 py-10 text-center"><p className="text-sm font-semibold">Belum ada item kebutuhan</p><p className="mt-1 text-xs text-muted-foreground">Tambahkan item untuk menjelaskan kebutuhan yang akan ditinjau.</p>{errors.has("items") && <p className="mt-2 text-xs text-destructive">Minimal satu item diperlukan untuk mengirim.</p>}</div>}
      <div className="space-y-5">{form.items.map((item, index) => {
        const key = `item-${item.client_key}`;
        return <div key={item.client_key} className="min-w-0 space-y-5 rounded-2xl border bg-muted/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><span className="rounded-full bg-[#1c211f] px-3 py-1 text-xs font-bold text-lime">Item #{index + 1}</span><span className="min-w-0 truncate text-sm font-semibold">{item.title || "Belum diberi judul"}</span></div><button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-destructive" onClick={() => removeItem(item.client_key)}><Trash2 className="size-4" /> Hapus item</button></div>
          <FormInput id={`${key}-title`} label="Judul item" required value={item.title} onChange={(value) => updateItem(item.client_key, "title", value)} error={errors.has(`${key}-title`)} />
          <div className="grid gap-5 md:grid-cols-2"><FormTextArea id={`${key}-description`} label="Deskripsi kebutuhan / masalah spesifik" required value={item.description} onChange={(value) => updateItem(item.client_key, "description", value)} error={errors.has(`${key}-description`)} /><FormTextArea id={`${key}-expected_flow`} label="Alur yang diharapkan" required value={item.expected_flow} onChange={(value) => updateItem(item.client_key, "expected_flow", value)} error={errors.has(`${key}-expected_flow`)} /><FormTextArea id={`${key}-business_rules`} label="Aturan bisnis relevan" required value={item.business_rules} onChange={(value) => updateItem(item.client_key, "business_rules", value)} error={errors.has(`${key}-business_rules`)} /><FormTextArea id={`${key}-expected_output`} label="Output yang diharapkan" required value={item.expected_output} onChange={(value) => updateItem(item.client_key, "expected_output", value)} error={errors.has(`${key}-expected_output`)} /></div>
          <FormTextArea id={`${key}-acceptance_criteria`} label="Kriteria penerimaan awal" required value={item.acceptance_criteria} onChange={(value) => updateItem(item.client_key, "acceptance_criteria", value)} error={errors.has(`${key}-acceptance_criteria`)} rows={2} />
          <div className="grid gap-5 md:grid-cols-2"><FormSelect id={`${key}-user_priority`} label="Prioritas pengguna" required value={item.user_priority} onChange={(value) => updateItem(item.client_key, "user_priority", value)} options={priorityOptions} error={errors.has(`${key}-user_priority`)} /><FormInput id={`${key}-known_dependencies`} label="Dependensi yang diketahui" value={item.known_dependencies} onChange={(value) => updateItem(item.client_key, "known_dependencies", value)} /></div>
        </div>;
      })}</div>
    </Card>

    <section id="step-review" className="min-w-0 scroll-mt-6 rounded-[20px] border border-[#1c211f] bg-[#1c211f] p-5 text-white shadow-sm sm:p-6 dark:border-border dark:bg-surface dark:text-foreground">
      <SectionHeading number={4} title="Tinjau & kirim" detail="Periksa kesiapan dan jalur persetujuan preview sebelum mengirim." accent />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl bg-white/10 p-5 dark:bg-muted"><h3 className="mb-3 text-sm font-bold text-lime">Ringkasan permintaan</h3><dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm"><dt className="text-white/65 dark:text-muted-foreground">Jenis</dt><dd>{form.type === "NEW_APPLICATION" ? "Aplikasi Baru" : form.type === "EXISTING_APPLICATION" ? "Aplikasi Existing" : "Belum dipilih"}</dd><dt className="text-white/65 dark:text-muted-foreground">Judul</dt><dd className="break-words">{form.title || "Belum diisi"}</dd><dt className="text-white/65 dark:text-muted-foreground">Aplikasi</dt><dd className="break-words">{appName || "Belum diisi"}</dd><dt className="text-white/65 dark:text-muted-foreground">Departemen</dt><dd>{catalog.departments[form.requesting_department_id] || "Belum dipilih"}</dd><dt className="text-white/65 dark:text-muted-foreground">Origin</dt><dd>{form.origin_branch_ids.map((id) => catalog.branches[id]).join(", ") || "Belum dipilih"}</dd><dt className="text-white/65 dark:text-muted-foreground">Item</dt><dd>{form.items.length} kebutuhan</dd></dl></div>
        <div id="route-preview" className="min-w-0 rounded-2xl bg-white/10 p-5 dark:bg-muted"><h3 className="mb-3 text-sm font-bold text-[#c7eae5]">Pratinjau jalur persetujuan</h3>{route ? <><p className="text-sm">Kebijakan {routingPolicy.version}: {catalog.departments[route.requesting_department_id]}</p><ol className="mt-3 list-inside list-decimal space-y-1 text-sm"><li>{route.department_approval_required ? `Persetujuan departemen — ${catalog.people[route.department_approver_id ?? ""] ?? "Approver belum tersedia"}` : "Tanpa persetujuan departemen menurut policy preview"}</li><li>IT review setelah gate departemen terpenuhi</li></ol></> : <p className="text-sm text-[#ffd4ce]">Pilih jenis, departemen, dan origin yang tercakup routing policy preview.</p>}<p className="mt-3 text-xs text-white/65 dark:text-muted-foreground">Ini pratinjau rute, bukan approval. Submit tidak otomatis membuat proyek, memulai development, atau menetapkan jadwal committed.</p></div>
      </div>
      <div className="mt-4 rounded-2xl bg-white/10 p-5 dark:bg-muted"><h3 className="mb-2 text-sm font-bold">{missing.length === 0 ? "Siap dikirim" : `${missing.length} isian perlu dilengkapi`}</h3>{missing.length ? <ul className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">{missing.map((field) => <li key={field.key}><a className="text-[#ffd4ce] underline-offset-2 hover:underline" href={`#${field.key}`}>• {field.label}</a></li>)}</ul> : <p className="flex items-center gap-2 text-sm text-[#c7eae5]"><CheckCircle2 className="size-4" /> Identitas, konsep, item, dan rute preview lengkap.</p>}</div>
      <p className="mt-4 text-xs text-white/70 dark:text-muted-foreground">Tanggal yang diharapkan dan urgensi pengguna bukan committed schedule atau prioritas IT otomatis. Lampiran preview belum diunggah.</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3"><button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/15 px-5 text-sm font-semibold hover:bg-white/25 dark:bg-muted" disabled={!!busy} onClick={() => persist(false)}><Save className="size-4" />{busy === "draft" ? "Menyimpan..." : "Simpan Draf"}</button><button type="button" className={`${primaryClass} bg-lime text-[#1c211f] hover:bg-[#c9ee3f]`} disabled={!!busy} onClick={() => persist(true)}><Send className="size-4" />{busy === "submit" ? "Mengirim..." : "Kirim Permintaan"}</button></div>
    </section>
  </div>;
}

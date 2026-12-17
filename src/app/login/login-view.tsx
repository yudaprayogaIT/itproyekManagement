"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Eye, EyeOff, Info, LoaderCircle, Moon, Sun } from "lucide-react";
import { Input } from "@/components/ui/input";
import { loginPreview } from "./actions";

function Illustration() {
  return <div aria-hidden="true" className="mx-auto flex w-full max-w-lg flex-col gap-6">
    <div className="rounded-[20px] border border-white/10 bg-[#2f3132] p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between"><span className="h-3 w-28 rounded-full bg-white/20" /><span className="flex h-6 w-16 items-center justify-center rounded-full border border-lime/30 bg-lime/15"><span className="h-2 w-8 rounded-full bg-lime" /></span></div>
      <div className="flex items-center gap-2">{["bg-lime", "bg-[#c7eae5]", "bg-[#446461]", "bg-[#434845]"].map((color, index) => <div key={color} className="flex flex-1 items-center gap-2"><div className="flex flex-1 flex-col gap-2"><span className={`h-2.5 rounded-full ${color}`} /><span className="h-2 w-1/2 rounded-full bg-white/25" /></div>{index < 3 && <span className={`size-2 shrink-0 rounded-full ${color}`} />}</div>)}</div>
    </div>
    <div className="grid grid-cols-5 gap-4">
      <div className="col-span-3 flex flex-col gap-4 rounded-[20px] border border-white/10 bg-[#2f3132] p-5"><div className="flex justify-between"><span className="h-2.5 w-20 rounded-full bg-white/25" /><span className="h-2.5 w-8 rounded-full bg-[#c7eae5]/70" /></div>{[[45,30],[25,40,15],[60,20]].map((widths,index) => <div key={index} className="flex h-3 gap-1 overflow-hidden rounded-full bg-white/10 p-0.5">{widths.map((width,i) => <span key={i} className={`h-full rounded-full ${i === 0 && index !== 1 ? "bg-lime" : i === 1 ? "bg-[#c7eae5]" : "bg-[#446461]"}`} style={{ width: `${width}%` }} />)}</div>)}</div>
      <div className="col-span-2 flex flex-col justify-between rounded-[20px] border border-white/10 bg-[#2f3132] p-5"><span className="h-2.5 w-14 rounded-full bg-white/25" /><div className="space-y-3"><span className="block h-5 rounded-full border border-lime/40 bg-lime/20" /><span className="ml-auto block h-5 w-4/5 rounded-full border border-[#c7eae5]/40 bg-[#c7eae5]/20" /><span className="block h-5 rounded-full border border-[#446461]/40 bg-[#446461]/25" /></div></div>
    </div>
  </div>;
}

export function LoginView({ destination, expired, previewAvailable }: { destination: string; expired: boolean; previewAvailable: boolean }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !previewAvailable) return;
    const nextErrors: typeof errors = {};
    if (!email.trim()) nextErrors.email = "Email wajib diisi.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = "Masukkan alamat email yang valid.";
    if (!password) nextErrors.password = "Kata sandi wajib diisi.";
    setErrors(nextErrors);
    setMessage("");
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      const result = await loginPreview(email, password);
      if (result.ok) {
        router.replace(destination);
        router.refresh();
      } else setMessage(result.message);
    } catch {
      setMessage("Login belum dapat diproses. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return <main id="main-content" className="flex min-h-dvh flex-col bg-surface md:flex-row">
    <section className="flex min-h-dvh w-full items-center justify-center px-6 py-12 sm:px-12 md:w-1/2 lg:w-[48%]">
      <div className="w-full max-w-[400px]">
        <div className="mb-10 flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span aria-hidden="true" className="flex size-10 items-center justify-center rounded-xl bg-lime shadow-sm"><svg viewBox="0 0 20 20" className="size-5" fill="none"><rect fill="#181d1b" height="7" rx="2" width="7" x="2" y="2"/><rect fill="#181d1b" height="7" rx="3.5" width="7" x="11" y="2"/><rect fill="#181d1b" height="7" rx="3.5" width="16" x="2" y="11"/></svg></span><span className="text-2xl font-extrabold tracking-tight">ITPM.</span></div><button type="button" className="rounded-full p-2 text-muted-foreground hover:bg-muted" aria-label={mounted && theme === "dark" ? "Gunakan tema terang" : "Gunakan tema gelap"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}</button></div>
        <div className="mb-7"><h1 className="mb-2.5 text-3xl font-extrabold tracking-tight">Masuk ke ITPM</h1><p className="text-sm leading-relaxed text-muted-foreground">Masuk dengan akun lokal Anda untuk mengakses ruang kerja manajemen proyek dan permintaan TI.</p></div>
        {expired && <div className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-destructive" role="alert"><Info className="mt-0.5 size-5 shrink-0" /><p className="text-xs font-medium leading-relaxed">Sesi Anda telah berakhir. Silakan masuk kembali untuk melanjutkan.</p></div>}
        {message && <div className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-destructive" role="alert"><Info className="mt-0.5 size-5 shrink-0" /><p className="text-xs font-medium leading-relaxed">{message}</p></div>}
        {!previewAvailable && <p className="mb-6 rounded-xl bg-muted p-4 text-sm text-muted-foreground">Login preview hanya tersedia di mode development. Integrasi backend belum tersedia.</p>}
        <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
          <div className="flex flex-col gap-1.5"><label htmlFor="email" className="text-sm font-semibold">Email</label><Input id="email" name="email" type="email" autoComplete="email" placeholder="nama@perusahaan.internal" className="h-12 bg-background px-4" value={email} onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined })); }} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} disabled={busy || !previewAvailable} />{errors.email && <p id="email-error" className="text-xs text-destructive">{errors.email}</p>}</div>
          <div className="flex flex-col gap-1.5"><label htmlFor="password" className="text-sm font-semibold">Kata Sandi</label><div className="relative"><Input id="password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" placeholder="••••••••••••" className="h-12 bg-background pl-4 pr-12" value={password} onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); }} aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} disabled={busy || !previewAvailable} /><button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={visible} onClick={() => setVisible((current) => !current)}>{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button></div>{errors.password && <p id="password-error" className="text-xs text-destructive">{errors.password}</p>}</div>
          <button type="submit" disabled={busy || !previewAvailable} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1c211f] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#2f3132] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-lime dark:text-[#1c211f] dark:hover:bg-[#cef147]">{busy ? <><LoaderCircle className="size-4 animate-spin" />Memproses...</> : <>Masuk<span aria-hidden="true" className="size-2 rounded-full bg-lime dark:bg-[#1c211f]" /></>}</button>
        </form>
        <p className="mt-6 text-center text-xs font-medium text-muted-foreground">Akses hanya untuk pengguna yang diberi wewenang.</p>
      </div>
    </section>
    <aside className="relative hidden min-h-dvh w-1/2 flex-col justify-between overflow-hidden bg-[#181d1b] p-12 text-[#f0f0f2] md:flex lg:w-[52%] lg:p-16"><div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#2f3132] px-3.5 py-1.5 text-xs font-semibold"><span className="size-2 rounded-full bg-lime" />ITPM Workspace</span><div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#c7eae5]/40" /><span className="size-2 rounded-full bg-[#c7eae5]/20" /><span className="h-2 w-6 rounded-full bg-lime" /></div></div><Illustration /><p className="max-w-md text-xl font-bold leading-snug">Visibilitas terpadu atas perkembangan proyek, kapasitas tim, dan triase permintaan TI.</p></aside>
  </main>;
}

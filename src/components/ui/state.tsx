import { AlertCircle, Inbox } from "lucide-react";
import { Button } from "./button";

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="surface-card flex flex-col items-center gap-3 px-6 py-12 text-center"><Inbox aria-hidden="true" className="size-8 text-teal" /><h2 className="text-lg font-bold">{title}</h2><p className="max-w-md text-sm text-muted-foreground">{detail}</p></div>;
}
export function ErrorState({ retry }: { retry?: () => void }) {
  return <div role="alert" className="surface-card flex flex-col items-center gap-3 px-6 py-12 text-center"><AlertCircle aria-hidden="true" className="size-8 text-destructive" /><h2 className="text-lg font-bold">Data belum dapat ditampilkan</h2><p className="text-sm text-muted-foreground">Periksa koneksi dan coba lagi.</p>{retry && <Button onClick={retry} className="rounded-full px-5">Coba lagi</Button>}</div>;
}
export function LoadingState() {
  return <div role="status" aria-label="Memuat dashboard" className="space-y-5 animate-pulse"><div className="h-24 rounded-[20px] bg-muted" /><div className="h-44 rounded-[20px] bg-muted" /><div className="grid gap-5 md:grid-cols-2"><div className="h-64 rounded-[20px] bg-muted" /><div className="h-64 rounded-[20px] bg-muted" /></div><span className="sr-only">Memuat dashboard</span></div>;
}

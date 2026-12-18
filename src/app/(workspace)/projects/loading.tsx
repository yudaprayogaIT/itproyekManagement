export default function Loading() {
  return <div role="status" aria-label="Memuat daftar proyek" className="animate-pulse space-y-6">
    <div className="h-20 rounded-[20px] bg-muted" />
    <div className="grid gap-3 sm:grid-cols-3"><div className="h-24 rounded-[20px] bg-muted" /><div className="h-24 rounded-[20px] bg-muted" /><div className="h-24 rounded-[20px] bg-muted" /></div>
    <div className="h-24 rounded-[20px] bg-muted" />
    <div className="h-96 rounded-[20px] bg-muted" />
    <span className="sr-only">Memuat daftar proyek</span>
  </div>;
}

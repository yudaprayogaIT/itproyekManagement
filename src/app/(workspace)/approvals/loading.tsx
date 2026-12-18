export default function Loading() {
  return <div role="status" aria-label="Memuat persetujuan" className="animate-pulse space-y-6">
    <div className="h-20 rounded-[20px] bg-muted" />
    <div className="grid gap-3 sm:grid-cols-2"><div className="h-24 rounded-[20px] bg-muted" /><div className="h-24 rounded-[20px] bg-muted" /></div>
    <div className="h-20 rounded-[20px] bg-muted" />
    <div className="h-72 rounded-[20px] bg-muted" />
    <span className="sr-only">Memuat persetujuan</span>
  </div>;
}

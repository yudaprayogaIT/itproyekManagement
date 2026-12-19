export default function Loading() {
  return <div role="status" aria-label="Memuat formulir proyek" className="animate-pulse space-y-6">
    <div className="h-24 rounded-[20px] bg-muted" />
    <div className="h-72 rounded-[20px] bg-muted" />
    <div className="h-56 rounded-[20px] bg-muted" />
    <span className="sr-only">Memuat formulir proyek</span>
  </div>;
}

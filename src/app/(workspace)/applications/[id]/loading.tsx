export default function Loading() {
  return <div role="status" aria-label="Memuat detail aplikasi" className="animate-pulse space-y-6">
    <div className="h-10 w-44 rounded-xl bg-muted" />
    <div className="h-52 rounded-[20px] bg-muted" />
    <div className="h-10 rounded-xl bg-muted" />
    <div className="h-64 rounded-[20px] bg-muted" />
    <span className="sr-only">Memuat detail aplikasi</span>
  </div>;
}

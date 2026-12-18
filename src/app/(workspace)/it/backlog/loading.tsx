export default function Loading() {
  return <div role="status" aria-label="Memuat Demand & Backlog" className="animate-pulse space-y-6"><div className="h-20 rounded-[20px] bg-muted" /><div className="h-32 rounded-[20px] bg-muted" /><div className="h-24 rounded-[20px] bg-muted" /><div className="grid gap-5 xl:grid-cols-2"><div className="h-96 rounded-[20px] bg-muted" /><div className="h-96 rounded-[20px] bg-muted" /></div><span className="sr-only">Memuat Demand & Backlog</span></div>;
}

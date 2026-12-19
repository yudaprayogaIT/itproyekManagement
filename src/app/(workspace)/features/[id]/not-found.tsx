import Link from "next/link";
import { EmptyState } from "@/components/ui/state";
export default function FeatureNotFound() {
  return <div className="space-y-4"><EmptyState title="Feature tidak ditemukan" detail="Feature tidak tersedia atau berada di luar cakupan akses Anda." /><Link href="/applications" className="inline-flex min-h-10 items-center rounded-full bg-[#1c211f] px-5 text-sm font-semibold text-white dark:bg-lime dark:text-[#1c211f]">Kembali ke Aplikasi</Link></div>;
}

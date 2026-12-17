import { cn } from "@/lib/utils";
export function Avatar({ initials, className }: { initials: string; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#dce9e2] text-xs font-extrabold text-[#1c211f] dark:bg-[#355047] dark:text-white", className)}>{initials}</span>;
}

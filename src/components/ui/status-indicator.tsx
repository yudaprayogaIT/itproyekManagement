import { cn } from "@/lib/utils";
import type { BadgeTone } from "./badge";
const dots: Record<BadgeTone, string> = { neutral: "bg-muted-foreground", success: "bg-emerald", warning: "bg-[#a4c330]", danger: "bg-warning", dark: "bg-lime" };
export function StatusIndicator({ label, tone = "neutral", className }: { label: string; tone?: BadgeTone; className?: string }) {
  return <span className={cn("inline-flex items-center gap-2 text-sm", className)}><span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", dots[tone])} />{label}</span>;
}

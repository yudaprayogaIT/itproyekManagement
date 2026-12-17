import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "dark";
const tones: Record<BadgeTone, string> = {
  neutral: "bg-muted text-foreground",
  success: "bg-[#e3f5ee] text-[#147a53] dark:bg-[#254638] dark:text-[#9be4bc]",
  warning: "bg-[#f3ead3] text-[#7a6329] dark:bg-[#493d24] dark:text-[#f2db93]",
  danger: "bg-[#fcece8] text-[#c8533b] dark:bg-[#512e29] dark:text-[#f4a48f]",
  dark: "bg-[#1c211f] text-white dark:bg-lime dark:text-[#1c211f]",
};
export function Badge({ tone = "neutral", className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-bold leading-5", tones[tone], className)} {...props} />;
}

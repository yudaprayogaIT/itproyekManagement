import type { RequestDetailContent } from "@/features/requests/detail-types";
import type { RequestHeader, RequestItem } from "@/features/requests/types";

export interface DemandEntry {
  request: RequestHeader;
  item: RequestItem;
  detail: RequestDetailContent | null;
  ageDays: number | null;
}

export interface ReadyUnit {
  id: string;
  title: string;
}

export function isDemandEligibleItem(item: RequestItem): boolean {
  return item.decision === "ACCEPTED_FOR_ANALYSIS" && item.delivery_state === "NOT_PLANNED";
}

export function calendarAgeDays(submittedAt: string | null, asOf: string): number | null {
  if (!submittedAt || !asOf) return null;
  const localDay = (value: string) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(new Date(value));
    const part = (name: string) => Number(parts.find((entry) => entry.type === name)?.value);
    return Date.UTC(part("year"), part("month") - 1, part("day"));
  };
  const start = localDay(submittedAt);
  const end = localDay(asOf);
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

export function buildDemandEntries(requests: RequestHeader[], asOf: string): DemandEntry[] {
  const entries = requests.flatMap((request) => request.current_version.items
    .filter(isDemandEligibleItem)
    .map((item) => ({
      request,
      item,
      detail: (request as RequestHeader & { detail?: RequestDetailContent }).detail ?? null,
      ageDays: calendarAgeDays(request.current_version.submitted_at, asOf),
    })));
  return entries;
}

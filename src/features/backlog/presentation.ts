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

export function calendarAgeDays(submittedAt: string | null, asOf: string): number | null {
  if (!submittedAt || !asOf) return null;
  const start = Date.parse(submittedAt.slice(0, 10) + "T00:00:00Z");
  const end = Date.parse(asOf.slice(0, 10) + "T00:00:00Z");
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

export function buildDemandEntries(requests: RequestHeader[]): { entries: DemandEntry[]; asOf: string } {
  const asOf = requests.reduce((latest, request) => request.current_version.updated_at > latest ? request.current_version.updated_at : latest, "");
  const entries = requests.flatMap((request) => request.current_version.items
    .filter((item) => item.decision === "ACCEPTED_FOR_ANALYSIS")
    .map((item) => ({
      request,
      item,
      detail: (request as RequestHeader & { detail?: RequestDetailContent }).detail ?? null,
      ageDays: calendarAgeDays(request.current_version.submitted_at, asOf),
    })));
  return { entries, asOf };
}

import type { AdministrativeState, AggregateItemDecision, DeliverySummary, ItemDecision, RequestItem } from "./types";
import type { BadgeTone } from "@/components/ui/badge";

export const administrativeLabels: Record<AdministrativeState, string> = {
  DRAFT: "Draf",
  DEPT_APPROVAL: "Menunggu Persetujuan Departemen",
  SUBMITTED: "Diajukan",
  REVIEW: "Dalam Review IT",
  NEED_REVISION: "Perlu Revisi",
  REVIEWED: "Selesai Direview",
  REJECTED: "Ditolak",
  CANCELLED: "Ditarik",
};

export const aggregateLabels: Record<AggregateItemDecision, string> = {
  PENDING_REVIEW: "Belum Ada Keputusan",
  ACCEPTED_FOR_ANALYSIS: "Diterima untuk Analisis",
  REJECTED: "Ditolak",
  DEFERRED: "Ditunda",
  NEED_REVISION: "Perlu Revisi",
  PARTIALLY_ACCEPTED: "Diterima Sebagian untuk Analisis",
  MIXED_REVIEW: "Keputusan Beragam",
};

export function aggregateItemDecision(items: RequestItem[]): AggregateItemDecision {
  const decisions = items.map((item) => item.decision);
  if (decisions.length === 0 || decisions.every((decision) => decision === "PENDING" || decision === "UNDER_REVIEW")) return "PENDING_REVIEW";
  if (decisions.every((decision) => decision === "ACCEPTED_FOR_ANALYSIS" || decision === "LINKED_EXISTING")) return "ACCEPTED_FOR_ANALYSIS";
  if (decisions.every((decision) => decision === "REJECTED")) return "REJECTED";
  if (decisions.every((decision) => decision === "DEFERRED")) return "DEFERRED";
  if (decisions.every((decision) => decision === "NEED_REVISION")) return "NEED_REVISION";
  if (decisions.some((decision) => decision === "ACCEPTED_FOR_ANALYSIS" || decision === "LINKED_EXISTING")) return "PARTIALLY_ACCEPTED";
  return "MIXED_REVIEW";
}

export function itemDecisionDetail(items: RequestItem[]) {
  const accepted = items.filter((item) => ["ACCEPTED_FOR_ANALYSIS", "LINKED_EXISTING"].includes(item.decision)).length;
  const pending = items.filter((item) => ["PENDING", "UNDER_REVIEW"].includes(item.decision)).length;
  if (accepted && pending) return `${accepted} dari ${items.length} diterima untuk analisis · ${pending} pending`;
  return aggregateLabels[aggregateItemDecision(items)];
}

export function deliveryLabel(delivery: DeliverySummary) {
  if (delivery.state === "NOT_PLANNED") return "Belum ada jadwal pengembangan yang dikomitmenkan";
  const labels: Record<DeliverySummary["state"], string> = {
    NOT_PLANNED: "Belum ada jadwal pengembangan yang dikomitmenkan", PLANNED: "Pengembangan Direncanakan", ACTIVE: "Sedang Dikerjakan",
    DELIVERED_ACCEPTED: "Diterima", DELIVERED_WITHOUT_ACCEPTANCE: "Selesai tanpa acceptance",
    DEFERRED: "Ditunda", CANCELLED: "Dibatalkan", MIXED: "Hasil Pengembangan Beragam",
  };
  return labels[delivery.state];
}

export function formatRequestDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(value));
}

export function statusTone(state: AdministrativeState): BadgeTone {
  if (state === "NEED_REVISION" || state === "REJECTED") return "danger";
  if (state === "DEPT_APPROVAL" || state === "SUBMITTED") return "warning";
  if (state === "REVIEW" || state === "REVIEWED") return "success";
  return "neutral";
}

export function decisionTone(decision: ItemDecision | AggregateItemDecision): BadgeTone {
  if (decision === "REJECTED" || decision === "NEED_REVISION") return "danger";
  if (decision === "DEFERRED" || decision === "MIXED_REVIEW") return "warning";
  if (decision === "ACCEPTED_FOR_ANALYSIS" || decision === "PARTIALLY_ACCEPTED" || decision === "LINKED_EXISTING") return "success";
  return "neutral";
}

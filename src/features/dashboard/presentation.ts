import type { DashboardSnapshot } from "./types";

export function formatDate(value: string, withWeekday = false): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC", day: "numeric", month: "short", year: "numeric",
    ...(withWeekday ? { weekday: "long" as const } : {}),
  }).format(new Date(`${value.slice(0, 10)}T12:00:00Z`));
}

export function formatAsOf(value: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(new Date(value));
}

export function trialProgress(trial: DashboardSnapshot["trial"], asOf: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(asOf));
  const part = (name: string) => parts.find((entry) => entry.type === name)?.value ?? "00";
  const localDate = `${part("year")}-${part("month")}-${part("day")}`;
  const elapsed = trial.workingDates.filter((date) => date <= localDate).length;
  return { elapsed, remaining: Math.max(0, trial.workingDates.length - elapsed), total: trial.workingDates.length };
}

export function safePercentage(numerator: number, denominator: number): number | null {
  return denominator > 0 ? Math.round(numerator / denominator * 100) : null;
}

export function workloadTotals(person: DashboardSnapshot["workload"][number]) {
  const planned = person.developmentHours + person.testingHours + person.maintenanceHours;
  const allocated = planned + person.emergencyHours;
  return { planned, allocated, free: Math.max(0, person.availableHours - allocated), overload: Math.max(0, allocated - person.availableHours), utilization: safePercentage(allocated, person.availableHours) };
}

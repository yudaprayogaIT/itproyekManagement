export type Tone = "danger" | "warning" | "success" | "neutral";
import type { ProjectRegistryRow } from "@/features/projects/types";

export interface DashboardSnapshot {
  asOf: string;
  period: string;
  team: string;
  projects: ProjectRegistryRow[];
  summary: { activeUnits: number; requestCount: number; inboxCount: number; needsTriage: number; readyBacklog: number; urgentIncidents: number; pendingApprovals: number };
  trial: {
    startDate: string; deadline: string; workingDates: string[]; calendarNote: string;
    requiredCases: number; executedCases: number; passedCases: number; openFeedback: number;
    acceptance: string; release: string; closure: string;
  };
  activeDelivery: {
    illustrative: true;
    id: string; name: string; phase: string; health: string; build: string; developmentPercent: number;
    internalTesting: { passed: number; required: number };
    baselineDate: string; committedDate: string; forecastDate: string; actualDate: string | null;
    resourceLock: { active: boolean; scope: string; note: string };
    nextAction: { title: string; owner: string; note: string };
    lifecycle: { label: string; state: "complete" | "current" | "future"; detail: string }[];
  };
  workload: {
    name: string; initials: string; role: "Frontend" | "Backend"; standardHours: number; reserveHours: number;
    absenceHours: number; availableHours: number; developmentHours: number; testingHours: number;
    maintenanceHours: number; emergencyHours: number; actualLoggedHours: number;
  }[];
  timeline: { id: string; label: string; start: string; end: string; kind: "active" | "demand" | "ready"; note: string; illustrative: true }[];
  attention: { id: string; title: string; detail: string; kind: Tone }[];
  upcoming: { id: string; title: string; status: string; dateLabel: string; detail: string }[];
  inbox: { id: string; title: string; status: string; age: string }[];
  backlog: { id: string; title: string; status: string; detail: string }[];
  operations: { id: string; title: string; status: string; detail: string }[];
  activity: { actor: string; initials: string; action: string; at: string; illustrative?: true }[];
}

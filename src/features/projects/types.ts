export type ProjectSourceType = "BUSINESS_REQUEST" | "INTERNAL_IT";
export type PreviewProjectStatus = "DRAFT" | "DISCOVERY";
import type { RequestHeader, RequestItem } from "@/features/requests/types";
import type { FeatureSummary } from "@/features/features/types";

// Project, request, application and unit remain separate entities. Relationships
// use IDs; progress and schedules require their own evidence records.
export interface ProjectRecord {
  id: string;
  code: string;
  name: string;
  source_type: ProjectSourceType;
  source_request_ids: string[];
  source_request_item_ids: string[];
  sponsor_id: string;
  primary_application_id: string | null;
  application_ids: string[];
  business_owner_id: string | null;
  it_owner_id: string;
  status: PreviewProjectStatus;
  delivery_unit_ids: string[];
  created_at: string;
}

export interface DeliveryUnitPreviewRecord {
  id: string;
  code: string;
  project_id: string;
  mandatory: boolean;
  state: PreviewProjectStatus;
  scope_version_id: string | null;
  plan_version_id: string | null;
  schedule_version_id: string | null;
  closure_id: string | null;
  progress_evidence_id: string | null;
}

export interface UnitEvidence {
  scope?: { versionId: string; status: "DRAFT" | "APPROVED"; businessApprovedVersionId: string | null; itApprovedVersionId: string | null; requirementsComplete: boolean; acceptanceCriteriaComplete: boolean };
  plan?: { versionId: string; scopeVersionId: string; technicalComplete: boolean; wbsComplete: boolean; feHours: number | null; beHours: number | null; picAssigned: boolean; dependenciesFeasible: boolean };
  schedule?: { versionId: string; forecast: string | null; committed: string | null; calendarReady: boolean; phasesReady: boolean; approvalValid: boolean; capacityChecked?: boolean | null; dependencyChecked?: boolean | null; conflictChecked?: boolean | null };
  resource?: { assignees: string[]; lockClaimId: string | null; lockState: "HELD" | "PARTIAL_OVERRIDE" | "RELEASED" | null; conflictCleared: boolean | null; blockerFree?: boolean | null; datePolicyValid?: boolean | null };
  acceptance?: { outcome: string; id: string };
  release?: { state: string; id: string };
  closure?: { outcome: string; id: string };
}

export interface UnitGate { label: string; result: "TERPENUHI" | "BELUM_TERPENUHI" | "BELUM_TERVERIFIKASI"; detail: string }

export interface UnitGateProjection {
  schedulingGates: UnitGate[];
  commitmentGates: UnitGate[];
  startGates: UnitGate[];
  readyForScheduling: boolean;
  scheduleCommitted: boolean;
  readyToStart: boolean;
  lockHeld: boolean;
}

export interface DeliveryUnitDetailData {
  unit: DeliveryUnitPreviewRecord;
  project: ProjectRegistryRow;
  linkedRequests: { request: RequestHeader; items: RequestItem[] }[];
  visibleApplicationIds: string[];
  objective: string | null;
  evidence: UnitEvidence;
  gateProjection: UnitGateProjection;
  features: FeatureSummary[];
}

export interface ProjectRegistryRow {
  id: string;
  code: string;
  name: string;
  applicationIds: string[];
  sourceType: ProjectSourceType;
  sourceRequestCodes: string[];
  primaryApplicationName: string | null;
  applicationNames: string[];
  businessOwnerName: string | null;
  itOwnerName: string;
  status: PreviewProjectStatus;
  unitCount: number | null;
  units: { code: string; state: PreviewProjectStatus }[];
  progressPercent: number | null;
  committedDate: string | null;
  outcome: string | null;
  createdAt: string;
}

export interface ProjectDetailData {
  project: ProjectRegistryRow;
  sponsorName: string | null;
  background: string | null;
  objective: string | null;
  priority: string | null;
  units: DeliveryUnitPreviewRecord[];
  linkedRequests: { request: RequestHeader; items: RequestItem[] }[];
  featureIds: string[] | null;
  features: FeatureSummary[];
  visibleApplicationIds: string[];
}

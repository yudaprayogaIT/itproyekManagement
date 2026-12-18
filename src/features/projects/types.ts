export type ProjectSourceType = "BUSINESS_REQUEST" | "INTERNAL_IT";
export type PreviewProjectStatus = "DRAFT" | "DISCOVERY";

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

export interface ProjectRegistryRow {
  id: string;
  code: string;
  name: string;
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

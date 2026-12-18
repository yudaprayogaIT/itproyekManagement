// Read projection for GET /requests and future GET /requests/:id.
// Workflow codes follow Phase 1 section 05; request type remains open until its API enum is finalized.
export type AdministrativeState = "DRAFT" | "DEPT_APPROVAL" | "SUBMITTED" | "REVIEW" | "NEED_REVISION" | "REVIEWED" | "REJECTED" | "CANCELLED";
export type ItemDecision = "PENDING" | "UNDER_REVIEW" | "ACCEPTED_FOR_ANALYSIS" | "NEED_REVISION" | "REJECTED" | "DEFERRED" | "LINKED_EXISTING";
export type AggregateItemDecision = "PENDING_REVIEW" | "ACCEPTED_FOR_ANALYSIS" | "REJECTED" | "DEFERRED" | "NEED_REVISION" | "PARTIALLY_ACCEPTED" | "MIXED_REVIEW";

export interface RequestOrigin {
  branch_id: string;
  department_id: string;
}

export interface RequestItem {
  id: string;
  item_version_id: string;
  title: string;
  decision: ItemDecision;
  delivery_state?: DeliverySummary["state"];
  analysis_preview?: {
    status: "DRAFT";
    requirement_ids: string[];
    business_rule: string;
    scope_in: string;
    scope_out: string;
    feature_reference: string;
    dependency: string;
    estimate_fe_hours: [number, number];
    estimate_be_hours: [number, number];
  };
}

export interface RequestApproval {
  target_type: string;
  target_version_id: string;
  state: string;
  decided_at: string | null;
}

export interface RequestVersion {
  id: string;
  version_no: number;
  submitted_at: string | null;
  updated_at: string;
  items: RequestItem[];
  approvals: RequestApproval[];
}

export interface DeliverySummary {
  state: "NOT_PLANNED" | "PLANNED" | "ACTIVE" | "DELIVERED_ACCEPTED" | "DELIVERED_WITHOUT_ACCEPTANCE" | "DEFERRED" | "CANCELLED" | "MIXED";
  committed_date: string | null;
}

export interface RequestHeader {
  id: string;
  code: string;
  type: string;
  title: string;
  application_id: string | null;
  proposed_application_name: string | null;
  submitted_by: string;
  requesting_department_id: string;
  origins: RequestOrigin[];
  state: AdministrativeState;
  row_version: number;
  current_version_id: string;
  current_version: RequestVersion;
  delivery_summary: DeliverySummary;
  preview_editable?: boolean;
}

export interface RequestCatalog {
  people: Record<string, string>;
  departments: Record<string, string>;
  branches: Record<string, string>;
  applications: Record<string, string>;
}

export interface RequestPreviewAccess {
  user_id: string;
  department_ids: string[];
  can_view_department: boolean;
  can_create_draft: boolean;
  can_view_it_inbox: boolean;
  it_inbox_department_ids: string[];
  can_view_it_backlog: boolean;
  it_backlog_department_ids: string[];
  can_view_application_registry: boolean;
  application_ids: string[];
  can_view_my_approvals: boolean;
  can_view_project_registry: boolean;
  project_ids: string[];
}

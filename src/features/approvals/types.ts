import type { RequestDetailContent } from "@/features/requests/detail-types";
import type { RequestHeader } from "@/features/requests/types";

export type ApprovalType =
  | "REQUEST_DEPARTMENT" | "SCOPE" | "SCHEDULE" | "CHANGE_REQUEST"
  | "TRIAL_SIGN_OFF" | "CLOSURE" | "POLICY";
export type ApprovalStatus = "PENDING" | "APPROVED" | "RETURNED" | "REJECTED";

// Subject and target are references only. The subject's content remains in its
// canonical data source and must be read under the same object-level scope.
export interface ApprovalRecord {
  id: string;
  type: ApprovalType;
  subject_type: "REQUEST" | "SCOPE_VERSION" | "UNIT" | "CHANGE_REQUEST" | "TRIAL" | "POLICY";
  subject_id: string;
  target_version_id: string;
  target_hash: string | null;
  step: string;
  assigned_approver_id: string;
  delegation_id: string | null;
  routing_policy_version?: string;
  status: ApprovalStatus;
  reason: string | null;
  decided_at: string | null;
}

export interface RequestApprovalEntry {
  approval: ApprovalRecord;
  request: RequestHeader;
  detail: RequestDetailContent | null;
  currentVersion: boolean;
}

import type { PreviewRoutingPolicy } from "@/features/requests/create-types";
import type { RequestHeader } from "@/features/requests/types";
import type { ApprovalRecord, RequestApprovalEntry } from "./types";

export const approvalTypeLabels = {
  REQUEST_DEPARTMENT: "Persetujuan Departemen",
  SCOPE: "Persetujuan Scope",
  SCHEDULE: "Persetujuan Jadwal",
  CHANGE_REQUEST: "Persetujuan Change Request",
  TRIAL_SIGN_OFF: "Persetujuan User Trial",
  CLOSURE: "Persetujuan Penutupan",
  POLICY: "Persetujuan Kebijakan",
} as const;

export const approvalStatusLabels = {
  PENDING: "Menunggu Keputusan",
  APPROVED: "Disetujui",
  RETURNED: "Dikembalikan",
  REJECTED: "Ditolak",
} as const;

export function approvalMatchesCurrentVersion(approval: ApprovalRecord, request: RequestHeader): boolean {
  return approval.subject_type === "REQUEST" && approval.subject_id === request.id
    && approval.target_version_id === request.current_version_id;
}

export function approvalMatchesPreviewRoute(approval: ApprovalRecord, request: RequestHeader, policy: PreviewRoutingPolicy): boolean {
  if (approval.type !== "REQUEST_DEPARTMENT" || approval.step !== "DEPARTMENT"
    || approval.routing_policy_version !== policy.version) return false;
  return policy.routes.some((route) =>
    route.department_approval_required && route.department_approver_id === approval.assigned_approver_id
    && route.request_type === request.type && route.requesting_department_id === request.requesting_department_id
    && request.origins.length > 0 && request.origins.every((origin) =>
      origin.department_id === route.origin_department_id && route.branch_ids.includes(origin.branch_id)));
}

// The caller supplies already scoped requests. A pending record is only shown as
// an assigned task if its target version and routing snapshot match.
export function projectRequestApprovals(
  approvals: ApprovalRecord[], scopedRequests: RequestHeader[], actorId: string, policy: PreviewRoutingPolicy,
): { pending: RequestApprovalEntry[]; history: RequestApprovalEntry[] } {
  const requestsById = new Map(scopedRequests.map((request) => [request.id, request]));
  const entries = approvals
    .filter((approval) => approval.subject_type === "REQUEST" && approval.assigned_approver_id === actorId)
    .flatMap((approval) => {
      const request = requestsById.get(approval.subject_id);
      return request ? [{ approval, request, detail: null, currentVersion: approvalMatchesCurrentVersion(approval, request) }] : [];
    });
  return {
    pending: entries.filter(({ approval, request, currentVersion }) =>
      approval.status === "PENDING" && currentVersion && request.state === "DEPT_APPROVAL"
      && approvalMatchesPreviewRoute(approval, request, policy)),
    history: entries.filter(({ approval }) => approval.status !== "PENDING"),
  };
}

export function hasPendingDepartmentApproval(request: RequestHeader): boolean {
  return request.current_version.approvals.some((approval) =>
    approval.target_type === "REQUEST_VERSION" && approval.target_version_id === request.current_version_id
    && approval.state === "PENDING");
}

export function hasCurrentDepartmentApproval(request: RequestHeader): boolean {
  return request.current_version.approvals.some((approval) =>
    approval.target_type === "REQUEST_VERSION" && approval.target_version_id === request.current_version_id
    && approval.state === "APPROVED");
}

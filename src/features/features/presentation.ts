import type { DeliveryUnitPreviewRecord } from "@/features/projects/types";
import type { ScopeVersionRecord } from "./types";

export function isApprovedActiveScope(scope: ScopeVersionRecord, unit: DeliveryUnitPreviewRecord) {
  return scope.unit_id === unit.id && scope.id === unit.scope_version_id && scope.status === "APPROVED"
    && scope.business_approval_version_id === scope.id && scope.it_approval_version_id === scope.id;
}

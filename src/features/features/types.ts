import type { ProjectRegistryRow, DeliveryUnitPreviewRecord } from "@/features/projects/types";
import type { RequestHeader, RequestItem } from "@/features/requests/types";

export interface FeatureRecord { id: string; application_id: string; module_id: string | null; code: string; title: string; description: string | null; business_objective: string | null; lifecycle: string | null }
export interface ModuleRecord { id: string; application_id: string; code: string; name: string; active: boolean }
export interface ScopeVersionRecord { id: string; unit_id: string; version_no: number; status: "DRAFT" | "IN_REVIEW" | "REVISION_REQUIRED" | "APPROVED"; business_approval_version_id: string | null; it_approval_version_id: string | null }
export interface ScopeFeatureRecord { id: string; scope_version_id: string; feature_id: string; title_snapshot: string; mandatory: boolean; acceptance_summary: string | null }
export interface RequirementVersionRecord { id: string; scope_feature_id: string; requirement_key: string; version_no: number; description: string; acceptance_criteria: string; mandatory: boolean }
export interface RequestItemFeatureLink { item_id: string; feature_id: string; source_review_id: string }
export interface FeatureScopeContext { scope: ScopeVersionRecord; scopeFeature: ScopeFeatureRecord; unit: DeliveryUnitPreviewRecord; project: ProjectRegistryRow; approvedActive: boolean }
export interface FeatureSummary { id: string; code: string; title: string; applicationId: string; moduleName: string | null; lifecycle: string | null }
export interface FeatureDetailData {
  feature: FeatureRecord;
  application: { id: string; name: string };
  module: ModuleRecord | null;
  scopes: FeatureScopeContext[];
  requirements: RequirementVersionRecord[];
  mappedItems: { request: RequestHeader; item: RequestItem }[];
  projectSourceItems: { request: RequestHeader; item: RequestItem }[];
}

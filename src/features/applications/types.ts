export type ApplicationLifecycle = "PROPOSED" | "PLANNED" | "DEVELOPMENT" | "ACTIVE" | "MAINTENANCE" | "RETIRED";
export type ApplicationCriticality = "HIGH" | "MEDIUM" | "LOW";

import type { RequestHeader } from "@/features/requests/types";
import type { PreviewUser } from "@/types/workspace";
import type { ProjectRegistryRow } from "@/features/projects/types";
import type { FeatureSummary, ModuleRecord } from "@/features/features/types";

// IDs only: the canonical module, feature, project, release and operation entities
// belong to their own registries when backend data becomes available.
export interface ApplicationRegistryReferences {
  module_ids: string[] | null;
  feature_ids: string[] | null;
  project_ids: string[] | null;
  release_ids: string[] | null;
  operation_ids: string[] | null;
}

export interface ApplicationRegistryMetadata {
  lifecycle: ApplicationLifecycle | null;
  criticality: ApplicationCriticality | null;
  business_owner_id: string | null;
  technical_owner_id: string | null;
  references?: ApplicationRegistryReferences;
}

export interface ApplicationRegistryRow extends ApplicationRegistryMetadata {
  id: string;
  name: string;
  related_request_count: number;
}

export interface ApplicationDetailData {
  application: ApplicationRegistryRow;
  references: ApplicationRegistryReferences;
  relatedRequests: RequestHeader[];
  relatedProjects: ProjectRegistryRow[];
  relatedFeatures: FeatureSummary[];
  modules: ModuleRecord[];
  people: Record<string, string>;
  user: PreviewUser;
}

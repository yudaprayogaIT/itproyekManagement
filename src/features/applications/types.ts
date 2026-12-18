export type ApplicationLifecycle = "PROPOSED" | "PLANNED" | "DEVELOPMENT" | "ACTIVE" | "MAINTENANCE" | "RETIRED";
export type ApplicationCriticality = "HIGH" | "MEDIUM" | "LOW";

export interface ApplicationRegistryMetadata {
  lifecycle: ApplicationLifecycle | null;
  criticality: ApplicationCriticality | null;
  business_owner_id: string | null;
  technical_owner_id: string | null;
}

export interface ApplicationRegistryRow extends ApplicationRegistryMetadata {
  id: string;
  name: string;
  related_request_count: number;
}

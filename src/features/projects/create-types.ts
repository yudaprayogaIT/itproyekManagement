import type { ProjectSourceType } from "./types";

// Candidate input only. A backend command must authorize and create the parent.
export interface CreateProjectDraft {
  name: string;
  sourceType: ProjectSourceType | "";
  applicationId: string;
  background: string;
  objective: string;
  businessOwnerId: string;
  itOwnerId: string;
  sponsorId: string;
  demandItemIds: string[];
  priorityNote: string;
}

export interface ProjectDemandOption {
  requestId: string;
  requestCode: string;
  itemId: string;
  itemVersionId: string;
  itemTitle: string;
  applicationId: string | null;
}

export interface CreateProjectContext {
  applications: Record<string, string>;
  people: Record<string, string>;
  itOwnerId: string;
  demandOptions: ProjectDemandOption[];
}

export function emptyProjectDraft(itOwnerId = ""): CreateProjectDraft {
  return {
    name: "", sourceType: "", applicationId: "", background: "", objective: "",
    businessOwnerId: "", itOwnerId, sponsorId: "", demandItemIds: [], priorityNote: "",
  };
}

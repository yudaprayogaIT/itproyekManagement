import type { PreviewProjectStatus, ProjectSourceType } from "./types";

export const projectSourceLabels: Record<ProjectSourceType, string> = {
  BUSINESS_REQUEST: "Kebutuhan bisnis",
  INTERNAL_IT: "Inisiatif internal IT",
};

export const projectStatusLabels: Record<PreviewProjectStatus, string> = {
  DRAFT: "Draf",
  DISCOVERY: "Penjajakan",
};

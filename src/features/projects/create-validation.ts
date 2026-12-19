import type { CreateProjectContext, CreateProjectDraft } from "./create-types";

export interface ProjectFormIssue { field: keyof CreateProjectDraft; message: string }

export function validateProjectDraft(form: CreateProjectDraft, context: CreateProjectContext): ProjectFormIssue[] {
  const issues: ProjectFormIssue[] = [];
  const add = (field: keyof CreateProjectDraft, message: string) => issues.push({ field, message });
  if (!form.name.trim()) add("name", "Nama proyek wajib diisi.");
  if (form.sourceType !== "BUSINESS_REQUEST" && form.sourceType !== "INTERNAL_IT") add("sourceType", "Pilih sumber proyek yang tersedia.");
  if (form.applicationId && !context.applications[form.applicationId]) add("applicationId", "Aplikasi berada di luar cakupan preview.");
  if (!form.background.trim()) add("background", "Latar belakang wajib diisi.");
  if (!form.objective.trim()) add("objective", "Tujuan wajib diisi.");
  if (form.businessOwnerId && !context.people[form.businessOwnerId]) add("businessOwnerId", "Business Owner tidak tersedia dalam cakupan preview.");
  if (form.sourceType === "BUSINESS_REQUEST" && !form.businessOwnerId) add("businessOwnerId", "Business Owner wajib untuk sumber kebutuhan bisnis.");
  if (form.itOwnerId !== context.itOwnerId) add("itOwnerId", "Penanggung jawab IT harus akun preview yang berwenang.");
  if (!form.sponsorId || !context.people[form.sponsorId] && form.sponsorId !== context.itOwnerId) add("sponsorId", "Pilih calon sponsor yang tersedia.");

  if (form.sourceType === "BUSINESS_REQUEST") {
    if (!form.demandItemIds.length) add("demandItemIds", "Pilih sedikitnya satu item Demand eligible.");
    if (new Set(form.demandItemIds).size !== form.demandItemIds.length) add("demandItemIds", "Item Demand tidak boleh dipilih dua kali.");
    for (const id of form.demandItemIds) {
      const option = context.demandOptions.find((entry) => entry.itemId === id);
      if (!option || (option.applicationId ?? "") !== form.applicationId) {
        add("demandItemIds", "Item Demand harus eligible dan terkait dengan aplikasi yang dipilih.");
        break;
      }
    }
  } else if (form.demandItemIds.length) {
    add("demandItemIds", "Inisiatif internal IT tidak memakai referensi request user.");
  }
  return issues;
}

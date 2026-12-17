import { z } from "zod";
import type { RequestCatalog, RequestPreviewAccess } from "./types";
import type { PreviewRoutingPolicy, PreviewRoutingRule, RequestFormDraft } from "./create-types";

const priority = z.union([z.literal(""), z.literal("LOW"), z.literal("MEDIUM"), z.literal("HIGH")]);
const itemSchema = z.object({
  client_key: z.string(), title: z.string(), description: z.string(), expected_flow: z.string(),
  business_rules: z.string(), expected_output: z.string(), acceptance_criteria: z.string(),
  user_priority: priority, known_dependencies: z.string(),
});

export const requestFormSchema = z.object({
  type: z.union([z.literal(""), z.literal("EXISTING_APPLICATION"), z.literal("NEW_APPLICATION")]),
  title: z.string(), application_id: z.string(), proposed_application_name: z.string(), target_users: z.string(),
  requesting_department_id: z.string(), origin_branch_ids: z.array(z.string()),
  business_owner_id: z.string(), business_pic_id: z.string(), desired_date: z.string(),
  urgency: priority, urgency_reason: z.string(), problem: z.string(), current_process: z.string(),
  objective: z.string(), concept_flow: z.string(), business_rules: z.string(), expected_outcome: z.string(),
  attachment_names: z.array(z.string()), items: z.array(itemSchema),
});

export interface MissingField { key: string; label: string }

function validIndonesianDate(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function resolvePreviewRoute(form: RequestFormDraft, policy: PreviewRoutingPolicy): PreviewRoutingRule | null {
  if (!form.type || !form.requesting_department_id || form.origin_branch_ids.length === 0) return null;
  return policy.routes.find((route) =>
    route.request_type === form.type &&
    route.origin_department_id === form.requesting_department_id &&
    route.requesting_department_id === form.requesting_department_id &&
    form.origin_branch_ids.every((branch) => route.branch_ids.includes(branch))
  ) ?? null;
}

export function getMissingFields(form: RequestFormDraft, catalog: RequestCatalog, access: RequestPreviewAccess, policy: PreviewRoutingPolicy): MissingField[] {
  const missing: MissingField[] = [];
  const add = (key: string, label: string, valid: boolean) => { if (!valid) missing.push({ key, label }); };
  const text = (value: string) => value.trim().length > 0;
  add("type", "Jenis permintaan", !!form.type);
  add("title", "Judul permintaan", text(form.title));
  if (form.type === "EXISTING_APPLICATION") add("application_id", "Aplikasi existing", !!catalog.applications[form.application_id]);
  if (form.type === "NEW_APPLICATION") {
    add("proposed_application_name", "Nama aplikasi usulan", text(form.proposed_application_name));
    add("target_users", "Pengguna sasaran", text(form.target_users));
  }
  add("requesting_department_id", "Departemen pemohon", access.department_ids.includes(form.requesting_department_id) && !!catalog.departments[form.requesting_department_id]);
  add("origin_branch_ids", "Cabang/origin", form.origin_branch_ids.length > 0 && form.origin_branch_ids.every((id) => !!catalog.branches[id]));
  add("business_owner_id", "Business Owner", !!catalog.people[form.business_owner_id]);
  add("business_pic_id", "Business PIC", !!catalog.people[form.business_pic_id]);
  add("desired_date", "Tanggal yang diharapkan (DD/MM/YYYY)", !form.desired_date || validIndonesianDate(form.desired_date));
  add("urgency", "Urgensi pengguna", !!form.urgency);
  add("urgency_reason", "Alasan urgensi", text(form.urgency_reason));
  add("problem", "Masalah bisnis", text(form.problem));
  add("objective", "Tujuan/manfaat", text(form.objective));
  add("concept_flow", "Konsep dan alur bisnis", text(form.concept_flow));
  add("business_rules", "Aturan bisnis", text(form.business_rules));
  add("items", "Minimal satu item kebutuhan", form.items.length > 0);
  form.items.forEach((item, index) => {
    const prefix = `item-${item.client_key}`;
    const label = `Item ${index + 1}`;
    add(`${prefix}-title`, `${label}: judul`, text(item.title));
    add(`${prefix}-description`, `${label}: deskripsi kebutuhan`, text(item.description));
    add(`${prefix}-expected_flow`, `${label}: alur yang diharapkan`, text(item.expected_flow));
    add(`${prefix}-business_rules`, `${label}: aturan bisnis`, text(item.business_rules));
    add(`${prefix}-expected_output`, `${label}: output yang diharapkan`, text(item.expected_output));
    add(`${prefix}-acceptance_criteria`, `${label}: kriteria penerimaan awal`, text(item.acceptance_criteria));
    add(`${prefix}-user_priority`, `${label}: prioritas pengguna`, !!item.user_priority);
  });
  add("route-preview", "Jalur persetujuan sesuai routing policy", !!resolvePreviewRoute(form, policy));
  return missing;
}

import { cache } from "react";
import { randomUUID } from "node:crypto";
import dashboardFixture from "../../data_dummy/dashboard.json";
import navigationFixture from "../../data_dummy/navigation.json";
import userFixture from "../../data_dummy/user.json";
import authFixture from "../../data_dummy/auth.json";
import requestsFixture from "../../data_dummy/requests.json";
import requestAccessFixture from "../../data_dummy/request-access.json";
import type { DashboardSnapshot } from "@/features/dashboard/types";
import type { RequestCatalog, RequestHeader, RequestPreviewAccess } from "@/features/requests/types";
import type { NavigationGroup, PreviewUser } from "@/types/workspace";
import type { PreviewRoutingPolicy, RequestFormDraft } from "@/features/requests/create-types";
import type { RequestDetailContent } from "@/features/requests/detail-types";
import { resolvePreviewRoute } from "@/features/requests/create-validation";
import { buildDemandEntries, type ReadyUnit } from "@/features/backlog/presentation";
import type { ApplicationRegistryMetadata, ApplicationRegistryRow } from "@/features/applications/types";

interface SavedPreviewRequest {
  header: RequestHeader;
  form: RequestFormDraft;
  itemIds: Record<string, string>;
}

interface RequestPreviewStore {
  nextCode: number;
  records: Map<string, SavedPreviewRequest>;
}

const globalRequestStore = globalThis as typeof globalThis & { __itpmRequestPreviewStore?: RequestPreviewStore };

function getRequestStore(): RequestPreviewStore {
  if (process.env.NODE_ENV !== "development") throw new Error("Request preview storage is available only in development");
  return globalRequestStore.__itpmRequestPreviewStore ??= {
    nextCode: Math.max(...(requestsFixture.requests as RequestHeader[]).map((request) => Number(request.code.replace("REQ-", "")))) + 1,
    records: new Map(),
  };
}

// Single read boundary for workspace and dashboard data. Replace fixture reads
// with REST requests here when backend integration is authorized.
const getPreviewData = cache(async () => {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Preview data is available only in development");
  }
  return {
    dashboard: dashboardFixture as DashboardSnapshot,
    navigation: navigationFixture as NavigationGroup[],
    user: userFixture as PreviewUser,
  };
});

export async function getWorkspaceData() {
  const { navigation, user } = await getPreviewData();
  return { navigation, user };
}

export async function getDashboardData() {
  const { dashboard, user } = await getPreviewData();
  const backlog = await getITBacklogData();
  const demand = backlog ? buildDemandEntries(backlog.requests).entries : [];
  const readyUnits = backlog?.readyUnits ?? [];
  return {
    dashboard: {
      ...dashboard,
      summary: { ...dashboard.summary, readyBacklog: readyUnits.length },
      backlog: [
        ...readyUnits.map((unit) => ({ id: unit.id, title: unit.title, status: "Ready Backlog", detail: "Kesiapan terverifikasi; penjadwalan dan start tetap memerlukan gate." })),
        ...demand.slice(0, 3).map(({ request, item }) => ({ id: request.code, title: item.title, status: "Demand · belum Ready", detail: "Diterima untuk analisis; bukti readiness belum lengkap." })),
      ],
    },
    user,
  };
}

export async function verifyPreviewCredentials(email: string, password: string) {
  if (process.env.NODE_ENV !== "development") return null;
  const { user } = await getPreviewData();
  return email.trim().toLowerCase() === authFixture.email && password === authFixture.password && user.id === authFixture.userId ? user : null;
}

export async function getPreviewUserById(id: string) {
  if (process.env.NODE_ENV !== "development") return null;
  const { user } = await getPreviewData();
  return user.id === id ? user : null;
}

export async function getRequestsData() {
  if (process.env.NODE_ENV !== "development") throw new Error("Request fixtures are available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id) throw new Error("Request preview scope does not match the current user");
  const catalog = requestsFixture.catalog as RequestCatalog;
  const requests = [...getRequestStore().records.values()].map((entry) => entry.header).concat(requestsFixture.requests as RequestHeader[]).filter((request) =>
    request.submitted_by === user.id || access.can_view_department && access.department_ids.includes(request.requesting_department_id)
  );
  return { requests, catalog, access, user };
}

export async function getITRequestInboxData() {
  if (process.env.NODE_ENV !== "development") throw new Error("IT inbox preview is available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id || !access.can_view_it_inbox) return null;
  const requests = [...getRequestStore().records.values()].map((entry) => entry.header)
    .concat(requestsFixture.requests as RequestHeader[])
    .filter((request) => access.it_inbox_department_ids.includes(request.requesting_department_id)
      && ["SUBMITTED", "REVIEW", "NEED_REVISION", "REVIEWED"].includes(request.state));
  return { requests, catalog: requestsFixture.catalog as RequestCatalog, user };
}

export async function getITBacklogData() {
  if (process.env.NODE_ENV !== "development") throw new Error("IT backlog preview is available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id || !access.can_view_it_backlog) return null;
  const requests = [...getRequestStore().records.values()].map((entry) => entry.header)
    .concat(requestsFixture.requests as RequestHeader[])
    .filter((request) => access.it_backlog_department_ids.includes(request.requesting_department_id)
      && request.delivery_summary.state === "NOT_PLANNED"
      && request.current_version.items.some((item) => item.decision === "ACCEPTED_FOR_ANALYSIS"));
  // No unit-level scope approval, WBS, and readiness evidence exists in the preview fixture.
  // A request item accepted for analysis cannot be promoted to Ready from its decision alone.
  const readyUnits: ReadyUnit[] = [];
  return { requests, readyUnits, catalog: requestsFixture.catalog as RequestCatalog, user };
}

export async function getApplicationsData() {
  if (process.env.NODE_ENV !== "development") throw new Error("Application registry preview is available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id || !access.can_view_application_registry) return null;
  const catalog = requestsFixture.catalog as RequestCatalog & { application_registry?: Record<string, ApplicationRegistryMetadata> };
  const visibleRequests = [...getRequestStore().records.values()].map((entry) => entry.header)
    .concat(requestsFixture.requests as RequestHeader[])
    .filter((request) => request.state !== "DRAFT"
      && (request.submitted_by === user.id || access.can_view_department && access.department_ids.includes(request.requesting_department_id)));
  const applications: ApplicationRegistryRow[] = access.application_ids
    .filter((id) => Boolean(catalog.applications[id]))
    .map((id) => ({
      id,
      name: catalog.applications[id],
      lifecycle: catalog.application_registry?.[id]?.lifecycle ?? null,
      criticality: catalog.application_registry?.[id]?.criticality ?? null,
      business_owner_id: catalog.application_registry?.[id]?.business_owner_id ?? null,
      technical_owner_id: catalog.application_registry?.[id]?.technical_owner_id ?? null,
      related_request_count: visibleRequests.filter((request) => request.application_id === id).length,
    }));
  return { applications, people: catalog.people, user };
}

export async function getCreateRequestData(draftId?: string) {
  const { catalog, access, user } = await getRequestsData();
  const routingPolicy = requestsFixture.routing_policy as PreviewRoutingPolicy;
  const saved = draftId ? getRequestStore().records.get(draftId) : undefined;
  const draft = saved?.header.submitted_by === user.id && saved.header.state === "DRAFT" ? { id: saved.header.id, code: saved.header.code, form: saved.form } : null;
  return { catalog, access, user, routingPolicy, draft };
}

export async function getRequestDetailData(id: string) {
  const { requests, catalog, user } = await getRequestsData();
  const request = requests.find((entry) => entry.id === id);
  if (!request) return null;
  const saved = getRequestStore().records.get(id);
  const fixtureDetail = (request as RequestHeader & { detail?: RequestDetailContent }).detail;
  const detail: RequestDetailContent | null = saved ? {
    ...saved.form,
    items: Object.fromEntries(saved.form.items.map((item) => [saved.itemIds[item.client_key], item])),
  } : fixtureDetail ?? null;
  return { request, detail, catalog, user, attachmentPreviewOnly: Boolean(saved) };
}

export async function savePreviewRequestData(form: RequestFormDraft, draftId: string | null, submit: boolean) {
  const store = getRequestStore();
  const { user, access, catalog } = await getRequestsData();
  if (!access.can_create_draft) throw new Error("Akun preview tidak memiliki akses membuat permintaan");
  if (form.requesting_department_id && !access.department_ids.includes(form.requesting_department_id)) throw new Error("Departemen pemohon berada di luar cakupan preview");
  const existing = draftId ? store.records.get(draftId) : undefined;
  if (draftId && (!existing || existing.header.submitted_by !== user.id || existing.header.state !== "DRAFT")) throw new Error("Draf preview tidak tersedia untuk diubah");
  const id = existing?.header.id ?? randomUUID();
  const code = existing?.header.code ?? `REQ-${store.nextCode++}`;
  const itemIds = { ...existing?.itemIds };
  const now = new Date().toISOString();
  const versionId = randomUUID();
  const route = resolvePreviewRoute(form, requestsFixture.routing_policy as PreviewRoutingPolicy);
  if (submit && !route) throw new Error("Jalur persetujuan preview belum tersedia untuk asal permintaan ini");
  const header: RequestHeader = {
    id, code, type: form.type, title: form.title.trim() || "Draf tanpa judul",
    application_id: form.type === "EXISTING_APPLICATION" && catalog.applications[form.application_id] ? form.application_id : null,
    proposed_application_name: form.type === "NEW_APPLICATION" ? form.proposed_application_name.trim() || null : null,
    submitted_by: user.id, requesting_department_id: form.requesting_department_id,
    origins: form.origin_branch_ids.map((branch_id) => ({ branch_id, department_id: form.requesting_department_id })),
    state: submit ? route?.department_approval_required ? "DEPT_APPROVAL" : "SUBMITTED" : "DRAFT",
    row_version: (existing?.header.row_version ?? 0) + 1, current_version_id: versionId,
    current_version: {
      id: versionId, version_no: (existing?.header.current_version.version_no ?? 0) + 1,
      submitted_at: submit ? now : null, updated_at: now,
      items: form.items.map((item) => {
        const itemId = itemIds[item.client_key] ??= randomUUID();
        return { id: itemId, item_version_id: randomUUID(), title: item.title.trim() || "Item tanpa judul", decision: "PENDING" as const };
      }),
      approvals: [],
    },
    delivery_summary: { state: "NOT_PLANNED", committed_date: null },
    preview_editable: !submit,
  };
  store.records.set(id, { header, form, itemIds });
  return { id, code, state: header.state };
}

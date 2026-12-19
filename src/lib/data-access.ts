import { cache } from "react";
import { randomUUID } from "node:crypto";
import dashboardFixture from "../../data_dummy/dashboard.json";
import navigationFixture from "../../data_dummy/navigation.json";
import userFixture from "../../data_dummy/user.json";
import authFixture from "../../data_dummy/auth.json";
import requestsFixture from "../../data_dummy/requests.json";
import requestAccessFixture from "../../data_dummy/request-access.json";
import approvalsFixture from "../../data_dummy/approvals.json";
import projectsFixture from "../../data_dummy/projects.json";
import featuresFixture from "../../data_dummy/features.json";
import type { DashboardSnapshot } from "@/features/dashboard/types";
import type { RequestCatalog, RequestHeader, RequestPreviewAccess } from "@/features/requests/types";
import type { NavigationGroup, PreviewUser } from "@/types/workspace";
import type { PreviewRoutingPolicy, RequestFormDraft } from "@/features/requests/create-types";
import type { RequestDetailContent } from "@/features/requests/detail-types";
import { resolvePreviewRoute } from "@/features/requests/create-validation";
import { buildDemandEntries, calendarAgeDays, isDemandEligibleItem, type ReadyUnit } from "@/features/backlog/presentation";
import type { ApplicationRegistryMetadata, ApplicationRegistryReferences, ApplicationRegistryRow } from "@/features/applications/types";
import { administrativeLabels, isITInboxRequest, needsITReview } from "@/features/requests/presentation";
import { projectRequestApprovals } from "@/features/approvals/presentation";
import type { ApprovalRecord, RequestApprovalEntry } from "@/features/approvals/types";
import type { DeliveryUnitDetailData, DeliveryUnitPreviewRecord, ProjectDetailData, ProjectRecord, ProjectRegistryRow, UnitEvidence } from "@/features/projects/types";
import { projectUnitGates } from "@/features/projects/unit-projection";
import { isApprovedActiveScope } from "@/features/features/presentation";
import type { FeatureDetailData, FeatureRecord, FeatureScopeContext, FeatureSummary, ModuleRecord, RequirementVersionRecord, RequestItemFeatureLink, ScopeFeatureRecord, ScopeVersionRecord } from "@/features/features/types";
import type { CreateProjectContext } from "@/features/projects/create-types";

type DashboardFixture = Omit<DashboardSnapshot, "summary" | "inbox" | "backlog" | "projects">;

interface SavedPreviewRequest {
  header: RequestHeader;
  form: RequestFormDraft;
  itemIds: Record<string, string>;
}

interface RequestPreviewStore {
  nextCode: number;
  records: Map<string, SavedPreviewRequest>;
  approvals: Map<string, ApprovalRecord>;
}

const globalRequestStore = globalThis as typeof globalThis & { __itpmRequestPreviewStore?: RequestPreviewStore };

function getRequestStore(): RequestPreviewStore {
  if (process.env.NODE_ENV !== "development") throw new Error("Request preview storage is available only in development");
  const store = globalRequestStore.__itpmRequestPreviewStore ??= {
    nextCode: Math.max(...(requestsFixture.requests as RequestHeader[]).map((request) => Number(request.code.replace("REQ-", "")))) + 1,
    records: new Map(),
    approvals: new Map(),
  };
  store.approvals ??= new Map();
  return store;
}

function getAllPreviewApprovals(): ApprovalRecord[] {
  return (approvalsFixture.approvals as ApprovalRecord[]).concat([...getRequestStore().approvals.values()]);
}

function getAllPreviewRequests(): RequestHeader[] {
  const approvals = getAllPreviewApprovals();
  return [...getRequestStore().records.values()].map((entry) => entry.header)
    .concat(requestsFixture.requests as RequestHeader[])
    .map((request) => ({
      ...request,
      current_version: {
        ...request.current_version,
        approvals: approvals
          .filter((approval) => approval.subject_type === "REQUEST" && approval.subject_id === request.id
            && approval.target_version_id === request.current_version_id)
          .map((approval) => ({
            target_type: "REQUEST_VERSION",
            target_version_id: approval.target_version_id,
            state: approval.status,
            decided_at: approval.decided_at,
          })),
      },
    }));
}

async function getPreviewAsOf(): Promise<string> {
  const { requests } = await getRequestsData();
  const timestamps = [dashboardFixture.asOf, ...requests.map((request) => request.current_version.updated_at)];
  return new Date(Math.max(...timestamps.map((value) => Date.parse(value)))).toISOString();
}

// Single read boundary for workspace and dashboard data. Replace fixture reads
// with REST requests here when backend integration is authorized.
const getPreviewData = cache(async () => {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Preview data is available only in development");
  }
  return {
    dashboard: dashboardFixture as DashboardFixture,
    navigation: navigationFixture as NavigationGroup[],
    user: userFixture as PreviewUser,
  };
});

export async function getWorkspaceData() {
  const { navigation, user } = await getPreviewData();
  return { navigation, user };
}

export async function getDashboardData(): Promise<{ dashboard: DashboardSnapshot; user: PreviewUser }> {
  const { dashboard, user } = await getPreviewData();
  const requests = await getRequestsData();
  const inbox = await getITRequestInboxData();
  const backlog = await getITBacklogData();
  const approvals = await getMyApprovalsData();
  const projects = (await getProjectsData())?.projects ?? [];
  const asOf = await getPreviewAsOf();
  const inboxRequests = inbox?.requests ?? [];
  const readyUnits = backlog?.readyUnits ?? [];
  const routingPolicy = requestsFixture.routing_policy as PreviewRoutingPolicy;
  const demand = backlog ? buildDemandEntries(backlog.requests, asOf) : [];
  const dashboardInbox = [...inboxRequests].sort((a, b) =>
    Number(needsITReview(b, routingPolicy)) - Number(needsITReview(a, routingPolicy))
    || Date.parse(a.current_version.submitted_at ?? a.current_version.updated_at)
      - Date.parse(b.current_version.submitted_at ?? b.current_version.updated_at)
  ).slice(0, 3).map((request) => {
    const age = calendarAgeDays(request.current_version.submitted_at, asOf);
    return { id: request.code, title: request.title, status: administrativeLabels[request.state], age: age === null ? "Belum tersedia" : age + " hari kalender" };
  });
  const dashboardDemand = [...demand].sort((a, b) =>
    Date.parse(a.request.current_version.submitted_at ?? a.request.current_version.updated_at)
    - Date.parse(b.request.current_version.submitted_at ?? b.request.current_version.updated_at)
  ).slice(0, 3);
  return {
    dashboard: {
      ...dashboard,
      projects,
      asOf,
      summary: {
        activeUnits: projects.flatMap((project) => project.units).filter((unit) => String(unit.state) === "ACTIVE").length,
        requestCount: requests.requests.length,
        inboxCount: inboxRequests.length,
        needsTriage: inboxRequests.filter((request) => needsITReview(request, routingPolicy)).length,
        readyBacklog: readyUnits.length,
        urgentIncidents: dashboard.operations.filter((entry) => entry.status === "Darurat").length,
        pendingApprovals: approvals?.pending.length ?? 0,
      },
      inbox: dashboardInbox,
      backlog: [
        ...readyUnits.map((unit) => ({ id: unit.id, title: unit.title, status: "Ready Backlog", detail: "Kesiapan terverifikasi; penjadwalan dan start tetap memerlukan gate." })),
        ...dashboardDemand.map(({ request, item }) => ({
          id: request.code + " · Item " + (request.current_version.items.indexOf(item) + 1),
          title: item.title, status: "Demand · belum Ready", detail: "Diterima untuk analisis; bukti readiness belum lengkap.",
        })),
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
  const requests = getAllPreviewRequests().filter((request) =>
    request.submitted_by === user.id || access.can_view_department && access.department_ids.includes(request.requesting_department_id)
  );
  return { requests, catalog, access, user };
}

export async function getMyApprovalsData() {
  if (process.env.NODE_ENV !== "development") throw new Error("Approval preview is available only in development");
  const { requests, catalog, access, user } = await getRequestsData();
  if (!access.can_view_my_approvals) return null;
  const projection = projectRequestApprovals(
    getAllPreviewApprovals(), requests, user.id,
    requestsFixture.routing_policy as PreviewRoutingPolicy,
  );
  const withDetail = async (entry: RequestApprovalEntry) => ({
    ...entry, detail: (await getRequestDetailData(entry.request.id))?.detail ?? null,
  });
  const [pending, history] = await Promise.all([
    Promise.all(projection.pending.map(withDetail)),
    Promise.all(projection.history.map(withDetail)),
  ]);
  return { pending, history, catalog, user, asOf: await getPreviewAsOf() };
}

export async function getITRequestInboxData() {
  if (process.env.NODE_ENV !== "development") throw new Error("IT inbox preview is available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id || !access.can_view_it_inbox) return null;
  const routingPolicy = requestsFixture.routing_policy as PreviewRoutingPolicy;
  const requests = getAllPreviewRequests()
    .filter((request) => access.it_inbox_department_ids.includes(request.requesting_department_id)
      && isITInboxRequest(request, routingPolicy));
  return { requests, catalog: requestsFixture.catalog as RequestCatalog, routingPolicy, user, asOf: await getPreviewAsOf() };
}

export async function getITBacklogData() {
  if (process.env.NODE_ENV !== "development") throw new Error("IT backlog preview is available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id || !access.can_view_it_backlog) return null;
  const requests = getAllPreviewRequests()
    .filter((request) => access.it_backlog_department_ids.includes(request.requesting_department_id)
      && request.current_version.items.some(isDemandEligibleItem));
  // No unit-level scope approval, WBS, and readiness evidence exists in the preview fixture.
  // A request item accepted for analysis cannot be promoted to Ready from its decision alone.
  const readyUnits: ReadyUnit[] = [];
  return { requests, readyUnits, catalog: requestsFixture.catalog as RequestCatalog, user, asOf: await getPreviewAsOf() };
}

async function getFeatureRegistryData() {
  if (process.env.NODE_ENV !== "development") throw new Error("Feature preview is available only in development");
  const { access, catalog } = await getRequestsData();
  if (!access.can_view_application_registry) return null;
  const modules = (featuresFixture.modules as ModuleRecord[]).filter((entry) => access.application_ids.includes(entry.application_id));
  const features = (featuresFixture.features as FeatureRecord[]).filter((entry) =>
    access.application_ids.includes(entry.application_id) && Boolean(catalog.applications[entry.application_id])
    && (entry.module_id === null || modules.some((module) => module.id === entry.module_id && module.application_id === entry.application_id)));
  return { features, modules, catalog };
}

async function getScopedFeatureContexts(): Promise<FeatureScopeContext[]> {
  const registry = await getFeatureRegistryData();
  const scoped = await getProjectsData();
  if (!registry || !scoped) return [];
  const units = projectsFixture.delivery_units as DeliveryUnitPreviewRecord[];
  const scopeVersions = featuresFixture.scope_versions as ScopeVersionRecord[];
  const scopeFeatures = featuresFixture.scope_features as ScopeFeatureRecord[];
  return scopeFeatures.flatMap((scopeFeature) => {
    const scope = scopeVersions.find((entry) => entry.id === scopeFeature.scope_version_id);
    const unit = units.find((entry) => entry.id === scope?.unit_id);
    const project = scoped.projects.find((entry) => entry.id === unit?.project_id);
    const feature = registry.features.find((entry) => entry.id === scopeFeature.feature_id);
    if (!scope || !unit || !project || !feature || !project.applicationIds.includes(feature.application_id)) return [];
    const record = (projectsFixture.projects as ProjectRecord[]).find((entry) => entry.id === project.id);
    if (!record?.delivery_unit_ids.includes(unit.id)) return [];
    return [{ scope, scopeFeature, unit, project, approvedActive: isApprovedActiveScope(scope, unit) }];
  });
}

export async function getFeaturesData(): Promise<{ features: FeatureSummary[]; modules: ModuleRecord[] } | null> {
  const registry = await getFeatureRegistryData();
  if (!registry) return null;
  return { features: registry.features.map((feature) => ({
    id: feature.id, code: feature.code, title: feature.title, applicationId: feature.application_id,
    moduleName: registry.modules.find((module) => module.id === feature.module_id)?.name ?? null,
    lifecycle: feature.lifecycle,
  })), modules: registry.modules };
}

export async function getFeatureDetailData(id: string): Promise<FeatureDetailData | null> {
  if (process.env.NODE_ENV !== "development") return null;
  const registry = await getFeatureRegistryData();
  const feature = registry?.features.find((entry) => entry.id === id);
  if (!registry || !feature) return null;
  const scopes = (await getScopedFeatureContexts()).filter((entry) => entry.scopeFeature.feature_id === id);
  const { requests } = await getRequestsData();
  const itemReviews = (requestsFixture as unknown as { item_reviews?: { id: string; item_version_id: string; decision: string }[] }).item_reviews ?? [];
  const mappedItems = (featuresFixture.request_item_features as RequestItemFeatureLink[])
    .filter((link) => link.feature_id === id)
    .flatMap((link) => requests.flatMap((request) => request.current_version.items
      .filter((item) => item.id === link.item_id && itemReviews.some((review) => review.id === link.source_review_id
        && review.item_version_id === item.item_version_id && review.decision === item.decision
        && ["ACCEPTED_FOR_ANALYSIS", "LINKED_EXISTING"].includes(review.decision)))
      .map((item) => ({ request, item }))));
  const projectSourceItems = scopes.flatMap(({ project }) => (projectsFixture.projects as ProjectRecord[])
    .filter((record) => record.id === project.id)
    .flatMap((record) => requests.filter((request) => record.source_request_ids.includes(request.id))
      .flatMap((request) => request.current_version.items.filter((item) => record.source_request_item_ids.includes(item.id))
        .map((item) => ({ request, item })))));
  const requirements = (featuresFixture.requirement_versions as RequirementVersionRecord[])
    .filter((entry) => scopes.some(({ scopeFeature }) => scopeFeature.id === entry.scope_feature_id));
  return {
    feature, application: { id: feature.application_id, name: registry.catalog.applications[feature.application_id] },
    module: registry.modules.find((entry) => entry.id === feature.module_id) ?? null,
    scopes, requirements, mappedItems, projectSourceItems,
  };
}

export async function getApplicationsData() {
  if (process.env.NODE_ENV !== "development") throw new Error("Application registry preview is available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id || !access.can_view_application_registry) return null;
  const catalog = requestsFixture.catalog as RequestCatalog & { application_registry?: Record<string, ApplicationRegistryMetadata> };
  const visibleRequests = (await getRequestsData()).requests.filter((request) => request.state !== "DRAFT");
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

export async function getApplicationDetailData(id: string) {
  const registry = await getApplicationsData();
  if (!registry) return null;
  const application = registry.applications.find((entry) => entry.id === id);
  if (!application) return null;
  const catalog = requestsFixture.catalog as RequestCatalog & { application_registry?: Record<string, ApplicationRegistryMetadata> };
  const baseReferences: ApplicationRegistryReferences = catalog.application_registry?.[id]?.references ?? {
    module_ids: null, feature_ids: null, project_ids: null, release_ids: null, operation_ids: null,
  };
  const featureRegistry = await getFeaturesData();
  const relatedFeatures = featureRegistry?.features.filter((entry) => entry.applicationId === id) ?? [];
  const modules = featureRegistry?.modules.filter((entry) => entry.application_id === id) ?? [];
  const scopedProjects = await getProjectsData();
  const references: ApplicationRegistryReferences = {
    ...baseReferences,
    module_ids: modules.map((entry) => entry.id),
    feature_ids: relatedFeatures.map((entry) => entry.id),
    project_ids: scopedProjects ? scopedProjects.projects
      .filter((project) => project.applicationIds.includes(id))
      .map((project) => project.id) : null,
  };
  const relatedProjects = scopedProjects?.projects.filter((project) => project.applicationIds.includes(id)) ?? [];
  const relatedRequests = (await getRequestsData()).requests
    .filter((request) => request.state !== "DRAFT" && request.application_id === id);
  return { application, references, relatedProjects, relatedRequests, relatedFeatures, modules, people: registry.people, user: registry.user };
}

export async function getProjectsData(): Promise<{ projects: ProjectRegistryRow[] } | null> {
  if (process.env.NODE_ENV !== "development") throw new Error("Project preview is available only in development");
  const { access, catalog, user, requests } = await getRequestsData();
  if (!access.can_view_project_registry) return null;
  const scopedIds = new Set(access.project_ids);
  const units = projectsFixture.delivery_units as DeliveryUnitPreviewRecord[];
  const visibleRequests = new Map(requests.map((request) => [request.id, request]));
  const projects = (projectsFixture.projects as ProjectRecord[])
    .filter((project) => scopedIds.has(project.id))
    .map((project): ProjectRegistryRow => {
      const projectUnits = units.filter((unit) => project.delivery_unit_ids.includes(unit.id) && unit.project_id === project.id);
      return {
        id: project.id, code: project.code, name: project.name, applicationIds: project.application_ids,
        sourceType: project.source_type,
        sourceRequestCodes: project.source_request_ids.map((id) => visibleRequests.get(id)?.code).filter((code): code is string => Boolean(code)),
        primaryApplicationName: project.primary_application_id ? catalog.applications[project.primary_application_id] ?? null : null,
        applicationNames: project.application_ids.map((id) => catalog.applications[id]).filter((name): name is string => Boolean(name)),
        businessOwnerName: project.business_owner_id ? catalog.people[project.business_owner_id] ?? null : null,
        itOwnerName: project.it_owner_id === user.id ? user.name : catalog.people[project.it_owner_id] ?? "Belum tercatat",
        status: project.status,
        unitCount: projectUnits.length === project.delivery_unit_ids.length ? projectUnits.length : null,
        units: projectUnits.map((unit) => ({ code: unit.code, state: unit.state })),
        // No scope, WBS, schedule or progress evidence is available in this fixture.
        progressPercent: null, committedDate: null, outcome: null,
        createdAt: project.created_at,
      };
    });
  return { projects };
}

export async function getProjectDetailData(id: string): Promise<ProjectDetailData | null> {
  if (process.env.NODE_ENV !== "development") return null;
  const scoped = await getProjectsData();
  const project = scoped?.projects.find((entry) => entry.id === id);
  if (!project) return null;
  const record = (projectsFixture.projects as ProjectRecord[]).find((entry) => entry.id === project.id);
  if (!record) return null;
  const { requests, catalog, user, access } = await getRequestsData();
  const units = record.delivery_unit_ids.map((unitId) =>
    (projectsFixture.delivery_units as DeliveryUnitPreviewRecord[]).find((unit) => unit.id === unitId && unit.project_id === record.id)
  ).filter((unit): unit is DeliveryUnitPreviewRecord => Boolean(unit));
  const linkedRequests = requests.filter((request) => record.source_request_ids.includes(request.id))
    .map((request) => ({ request, items: request.current_version.items.filter((item) => record.source_request_item_ids.includes(item.id)) }));
  const contexts = (await getScopedFeatureContexts()).filter((entry) => entry.project.id === id);
  const registry = await getFeaturesData();
  const features = registry?.features.filter((entry) => contexts.some((context) => context.scopeFeature.feature_id === entry.id)) ?? [];
  return {
    project,
    sponsorName: record.sponsor_id === user.id ? user.name : catalog.people[record.sponsor_id] ?? null,
    background: null, objective: null, priority: null,
    units, linkedRequests, featureIds: features.map((entry) => entry.id), features,
    visibleApplicationIds: access.can_view_application_registry ? access.application_ids : [],
  };
}

export async function getDeliveryUnitDetailData(projectId: string, unitId: string): Promise<DeliveryUnitDetailData | null> {
  if (process.env.NODE_ENV !== "development") return null;
  const parent = await getProjectDetailData(projectId);
  if (!parent) return null;
  const unit = parent.units.find((entry) => entry.id === unitId && entry.project_id === projectId);
  if (!unit) return null;
  // All unit records remain in projects.json. Optional evidence will be joined here when a
  // canonical versioned fixture exists; absence is never interpreted as a passed gate.
  const evidence: UnitEvidence = {};
  const contexts = (await getScopedFeatureContexts()).filter((entry) => entry.unit.id === unitId);
  const features = parent.features.filter((entry) => contexts.some((context) => context.scopeFeature.feature_id === entry.id));
  return {
    unit, project: parent.project, linkedRequests: parent.linkedRequests,
    visibleApplicationIds: parent.visibleApplicationIds, objective: parent.objective,
    evidence, gateProjection: projectUnitGates(unit, evidence), features,
  };
}

export async function getCreateProjectData(): Promise<CreateProjectContext | null> {
  if (process.env.NODE_ENV !== "development") return null;
  const { access, catalog, user } = await getRequestsData();
  if (!access.can_view_project_registry || !access.can_view_application_registry) return null;
  const backlog = await getITBacklogData();
  const applications = Object.fromEntries(access.application_ids
    .filter((id) => Boolean(catalog.applications[id]))
    .map((id) => [id, catalog.applications[id]]));
  const demandOptions = backlog ? buildDemandEntries(backlog.requests, backlog.asOf).map(({ request, item }) => ({
    requestId: request.id, requestCode: request.code,
    itemId: item.id, itemVersionId: item.item_version_id, itemTitle: item.title,
    applicationId: request.application_id,
  })) : [];
  return { applications, people: catalog.people, itOwnerId: user.id, demandOptions };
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
  if (submit && route?.department_approval_required && route.department_approver_id) {
    const approval: ApprovalRecord = {
      id: randomUUID(), type: "REQUEST_DEPARTMENT", subject_type: "REQUEST", subject_id: id,
      target_version_id: versionId, target_hash: null, step: "DEPARTMENT",
      assigned_approver_id: route.department_approver_id, delegation_id: null,
      routing_policy_version: (requestsFixture.routing_policy as PreviewRoutingPolicy).version,
      status: "PENDING", reason: null, decided_at: null,
    };
    store.approvals.set(approval.id, approval);
  }
  return { id, code, state: header.state };
}

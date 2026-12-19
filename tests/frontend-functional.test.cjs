/* eslint-disable @typescript-eslint/no-require-imports -- Node test harness transpiles existing TypeScript modules. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");

process.env.NODE_ENV = "development";
const root = path.resolve(__dirname, "..");
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(this, request.startsWith("@/") ? path.join(root, "src", request.slice(2)) : request, parent, ...rest);
};
const loadTypeScript = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } });
  module._compile(output.outputText, filename);
};
require.extensions[".ts"] = loadTypeScript;
require.extensions[".tsx"] = loadTypeScript;

const fixture = require("../data_dummy/requests.json");
const approvalsFixture = require("../data_dummy/approvals.json");
const projectsFixture = require("../data_dummy/projects.json");
const featuresFixture = require("../data_dummy/features.json");
const dashboardFixture = require("../data_dummy/dashboard.json");
const access = require("../data_dummy/request-access.json");
const { emptyRequestForm } = require("../src/features/requests/create-types.ts");
const { getMissingFields, resolvePreviewRoute } = require("../src/features/requests/create-validation.ts");
const { aggregateItemDecision, isITInboxRequest, needsITReview } = require("../src/features/requests/presentation.ts");
const { projectRequestApprovals, hasCurrentDepartmentApproval } = require("../src/features/approvals/presentation.ts");
const { buildDemandEntries, calendarAgeDays } = require("../src/features/backlog/presentation.ts");
const { safePercentage, workloadTotals } = require("../src/features/dashboard/presentation.ts");
const { getDashboardData, getRequestsData, getITRequestInboxData, getITBacklogData, getApplicationsData, getApplicationDetailData, getFeaturesData, getFeatureDetailData, getMyApprovalsData, getProjectsData, getProjectDetailData, getDeliveryUnitDetailData, savePreviewRequestData } = require("../src/lib/data-access.ts");
const { getBreadcrumbs } = require("../src/config/workspace-routes.ts");
const { safeWorkspaceRedirect } = require("../src/lib/preview-auth.ts");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { ApprovalInboxView } = require("../src/features/approvals/approval-inbox-view.tsx");
const { ProjectRegistryView } = require("../src/features/projects/project-registry-view.tsx");
const { ProjectDetailView } = require("../src/features/projects/project-detail-view.tsx");
const { DeliveryUnitDetailView } = require("../src/features/projects/delivery-unit-detail-view.tsx");
const { FeatureDetailView } = require("../src/features/features/feature-detail-view.tsx");
const { isApprovedActiveScope } = require("../src/features/features/presentation.ts");
const { projectUnitGates } = require("../src/features/projects/unit-projection.ts");
const { emptyProjectDraft } = require("../src/features/projects/create-types.ts");
const { validateProjectDraft } = require("../src/features/projects/create-validation.ts");
const { getCreateProjectData } = require("../src/lib/data-access.ts");

test("validasi submit membedakan draf lengkap, field item, tanggal dan routing", () => {
  const form = {
    ...emptyRequestForm(),
    type: "EXISTING_APPLICATION", title: "Perbaikan kasir", application_id: "app-pos",
    requesting_department_id: "dept-ops", origin_branch_ids: ["branch-jkt"],
    business_owner_id: "p-rina", business_pic_id: "p-siti", desired_date: "15/01/2027",
    urgency: "MEDIUM", urgency_reason: "Operasional", problem: "Proses lama",
    objective: "Kurangi waktu", concept_flow: "Alur kasir", business_rules: "Validasi transaksi",
    items: [{ client_key: "item-test", title: "Rekonsiliasi", description: "Selisih kasir",
      expected_flow: "Kasir mengirim data", business_rules: "Satu kali per hari",
      expected_output: "Laporan", acceptance_criteria: "Laporan sesuai transaksi",
      user_priority: "MEDIUM", known_dependencies: "" }],
  };
  assert.equal(getMissingFields(form, fixture.catalog, access, fixture.routing_policy).length, 0);
  assert.ok(resolvePreviewRoute(form, fixture.routing_policy));
  const invalid = structuredClone(form);
  invalid.desired_date = "31/02/2027";
  invalid.items[0].acceptance_criteria = "";
  invalid.origin_branch_ids = ["unknown"];
  const keys = getMissingFields(invalid, fixture.catalog, access, fixture.routing_policy).map((field) => field.key);
  assert.ok(keys.includes("desired_date"));
  assert.ok(keys.includes("item-item-test-acceptance_criteria"));
  assert.ok(keys.includes("origin_branch_ids"));
  assert.ok(keys.includes("route-preview"));
});

test("agregasi keputusan mempertahankan penerimaan sebagian", () => {
  const items = [{ decision: "ACCEPTED_FOR_ANALYSIS" }, { decision: "PENDING" }];
  assert.equal(aggregateItemDecision(items), "PARTIALLY_ACCEPTED");
  assert.equal(aggregateItemDecision([{ decision: "REJECTED" }, { decision: "REJECTED" }]), "REJECTED");
  assert.equal(aggregateItemDecision([{ decision: "PENDING" }]), "PENDING_REVIEW");
});

test("scope preview dan proyeksi inbox memakai grant serta state resmi", async () => {
  const requests = await getRequestsData();
  const inbox = await getITRequestInboxData();
  assert.equal(requests.requests.length, 12);
  assert.ok(inbox.requests.every((request) => ["SUBMITTED", "REVIEW", "NEED_REVISION", "REVIEWED"].includes(request.state)));
  assert.ok(inbox.requests.every((request) => access.it_inbox_department_ids.includes(request.requesting_department_id)));
  assert.ok(inbox.requests.every((request) => request.state !== "DRAFT" && request.state !== "DEPT_APPROVAL"));
  const hidden = structuredClone(inbox.requests[0]);
  hidden.code = "REQ-9999";
  hidden.id = "hidden-test";
  hidden.submitted_by = "outside-user";
  hidden.requesting_department_id = "outside-department";
  hidden.current_version.updated_at = "2030-01-01T00:00:00Z";
  globalThis.__itpmRequestPreviewStore.records.set(hidden.id, { header: hidden, form: emptyRequestForm(), itemIds: {} });
  const saved = access.can_view_it_inbox;
  const savedDepartment = access.can_view_department;
  const savedBacklog = access.can_view_it_backlog;
  try {
    assert.ok(!(await getRequestsData()).requests.some((request) => request.id === hidden.id));
    assert.ok(!(await getITRequestInboxData()).requests.some((request) => request.id === hidden.id));
    assert.ok(!(await getITBacklogData()).requests.some((request) => request.id === hidden.id));
    assert.ok(!(await getDashboardData()).dashboard.asOf.startsWith("2030"));
    access.can_view_it_inbox = false;
    assert.equal(await getITRequestInboxData(), null);
    access.can_view_it_backlog = false;
    assert.equal(await getITBacklogData(), null);
    access.can_view_department = false;
    assert.ok((await getRequestsData()).requests.every((request) => request.submitted_by === access.user_id));
  } finally {
    access.can_view_it_inbox = saved;
    access.can_view_it_backlog = savedBacklog;
    access.can_view_department = savedDepartment;
    globalThis.__itpmRequestPreviewStore.records.delete(hidden.id);
  }
});

test("Demand dinilai per item walau parent memiliki delivery campuran", async () => {
  const original = fixture.requests.find((request) => request.code === "REQ-1038");
  const mixed = structuredClone(original);
  mixed.delivery_summary.state = "MIXED";
  mixed.current_version.items[1].delivery_state = "ACTIVE";
  const entries = buildDemandEntries([mixed], "2026-12-22T14:30:00+07:00");
  assert.equal(entries.length, 1);
  assert.equal(entries[0].item.id, mixed.current_version.items[0].id);
  assert.equal(calendarAgeDays("2026-12-21T23:50:00+07:00", "2026-12-22T00:10:00+07:00"), 1);
  const backlog = await getITBacklogData();
  assert.equal(buildDemandEntries(backlog.requests, backlog.asOf).length, 3);
  assert.equal(backlog.readyUnits.length, 0);
});

test("Dashboard, daftar, inbox dan backlog memakai identitas, hitungan dan as-of yang sama", async () => {
  const { dashboard } = await getDashboardData();
  const requests = await getRequestsData();
  const inbox = await getITRequestInboxData();
  const backlog = await getITBacklogData();
  assert.equal(dashboard.summary.requestCount, requests.requests.length);
  assert.equal(dashboard.summary.inboxCount, inbox.requests.length);
  assert.equal(dashboard.summary.needsTriage, inbox.requests.filter((request) => needsITReview(request, fixture.routing_policy)).length);
  assert.equal(dashboard.summary.readyBacklog, backlog.readyUnits.length);
  assert.equal(dashboard.asOf, inbox.asOf);
  assert.equal(dashboard.asOf, backlog.asOf);
  for (const row of dashboard.inbox) {
    const request = inbox.requests.find((item) => item.code === row.id);
    assert.equal(row.title, request?.title);
  }
  const demand = buildDemandEntries(backlog.requests, backlog.asOf);
  for (const row of dashboard.backlog) {
    assert.ok(demand.some((entry) => row.id.startsWith(entry.request.code) && row.title === entry.item.title));
  }
  assert.ok(!dashboard.inbox.some((row) => row.id === "REQ-1045"));
});

test("KPI tanpa denominator tidak menghasilkan persentase palsu", () => {
  assert.equal(safePercentage(0, 0), null);
  assert.equal(safePercentage(4, 0), null);
  assert.equal(safePercentage(2, 4), 50);
  assert.equal(workloadTotals({ developmentHours: 1, testingHours: 0, maintenanceHours: 0,
    emergencyHours: 0, availableHours: 0 }).utilization, null);
});

test("S10 memakai registry S09, request berizin, dan referensi entitas tanpa data fiktif", async () => {
  const registry = await getApplicationsData();
  const detail = await getApplicationDetailData("app-pos");
  const row = registry.applications.find((entry) => entry.id === "app-pos");
  assert.equal(detail.application.name, row.name);
  assert.equal(detail.application.related_request_count, detail.relatedRequests.length);
  assert.ok(detail.relatedRequests.every((request) => request.application_id === "app-pos" && request.state !== "DRAFT"));
  assert.deepEqual(Object.keys(detail.references).sort(), [
    "feature_ids", "module_ids", "operation_ids", "project_ids", "release_ids",
  ]);
  assert.deepEqual(detail.references.project_ids, ["50000000-0000-4000-8000-000000000026"]);
  assert.deepEqual(detail.references.feature_ids, [featuresFixture.features[0].id]);
  assert.deepEqual(detail.references.module_ids, [featuresFixture.modules[0].id]);
  assert.equal(detail.references.release_ids, null);
  assert.equal(detail.references.operation_ids, null);
  assert.equal(await getApplicationDetailData("app-unknown"), null);
  assert.equal(getBreadcrumbs("/applications/app-pos").at(-1).label, "Detail Aplikasi");
  assert.equal(safeWorkspaceRedirect("/applications/app-pos?tab=release"), "/applications/app-pos?tab=release");
  assert.equal(safeWorkspaceRedirect("//outside.example/applications/app-pos"), "/dashboard");

  const saved = access.can_view_application_registry;
  const savedIds = [...access.application_ids];
  try {
    access.application_ids = ["app-fin"];
    assert.equal(await getApplicationDetailData("app-pos"), null);
    access.can_view_application_registry = false;
    assert.equal(await getApplicationDetailData("app-fin"), null);
  } finally {
    access.can_view_application_registry = saved;
    access.application_ids = savedIds;
  }
});

test("approval pending hanya untuk approver berwenang dan request dalam cakupan", async () => {
  const { requests } = await getRequestsData();
  const approvals = approvalsFixture.approvals;
  const rina = projectRequestApprovals(approvals, requests, "p-rina", fixture.routing_policy);
  const doni = projectRequestApprovals(approvals, requests, "p-doni", fixture.routing_policy);
  assert.deepEqual(rina.pending.map((entry) => entry.request.code), ["REQ-1051"]);
  assert.deepEqual(doni.pending.map((entry) => entry.request.code), ["REQ-1034"]);
  assert.ok(rina.pending.every((entry) => entry.approval.target_version_id === entry.request.current_version_id));
  assert.ok(doni.pending.every((entry) => entry.approval.target_version_id === entry.request.current_version_id));
  assert.equal(projectRequestApprovals(approvals, requests, "demo-it-manager", fixture.routing_policy).pending.length, 0);
  assert.equal(projectRequestApprovals(approvals, requests.filter((request) => request.code !== "REQ-1051"), "p-rina", fixture.routing_policy).pending.length, 0);
  const my = await getMyApprovalsData();
  assert.equal(my.pending.length, 0);
  assert.equal(my.history.length, 0);
  assert.equal((await getDashboardData()).dashboard.summary.pendingApprovals, my.pending.length);
  const saved = access.can_view_my_approvals;
  try {
    access.can_view_my_approvals = false;
    assert.equal(await getMyApprovalsData(), null);
  } finally {
    access.can_view_my_approvals = saved;
  }
});

test("approval pending dan approval versi lama tidak membuktikan kesiapan review IT", async () => {
  const { requests } = await getRequestsData();
  const request = requests.find((entry) => entry.code === "REQ-1051");
  assert.equal(request.state, "DEPT_APPROVAL");
  assert.equal(isITInboxRequest(request, fixture.routing_policy), false);
  const spoofed = structuredClone(request);
  spoofed.state = "SUBMITTED";
  assert.equal(isITInboxRequest(spoofed, fixture.routing_policy), false);
  assert.equal(needsITReview(spoofed, fixture.routing_policy), false);
  const old = structuredClone(spoofed);
  old.current_version.approvals = [{
    target_type: "REQUEST_VERSION", target_version_id: "older-version",
    state: "APPROVED", decided_at: "2026-12-20T00:00:00Z",
  }];
  assert.equal(hasCurrentDepartmentApproval(old), false);
  assert.equal(isITInboxRequest(old, fixture.routing_policy), false);
  const oldDecision = { ...approvalsFixture.approvals[0], status: "APPROVED", target_version_id: "older-version" };
  const history = projectRequestApprovals([oldDecision], [request], "p-rina", fixture.routing_policy);
  assert.equal(history.pending.length, 0);
  assert.equal(history.history.length, 1);
  assert.equal(history.history[0].currentVersion, false);
  assert.equal((await getITRequestInboxData()).requests.some((entry) => entry.id === request.id), false);
  assert.equal((await getRequestsData()).requests.find((entry) => entry.id === request.id).state, "DEPT_APPROVAL");
});

test("panel persetujuan hanya menampilkan tindakan yang nonaktif", async () => {
  const data = await getRequestsData();
  const { pending } = projectRequestApprovals(approvalsFixture.approvals, data.requests, "p-rina", fixture.routing_policy);
  const html = renderToStaticMarkup(React.createElement(ApprovalInboxView, {
    pending, history: [], catalog: data.catalog,
    user: { ...data.user, id: "p-rina", name: data.catalog.people["p-rina"] },
    asOf: "2026-12-22T14:30:00+07:00",
  }));
  for (const label of ["Setujui", "Kembalikan", "Tolak"]) {
    assert.match(html, new RegExp(`<button[^>]*disabled[^>]*>${label}<\\/button>`));
  }
  assert.equal((await getRequestsData()).requests.find((entry) => entry.code === "REQ-1051").state, "DEPT_APPROVAL");
});

test("Submit preview membuat referensi antrean versi aktif tanpa keputusan", async () => {
  const form = {
    ...emptyRequestForm(),
    type: "EXISTING_APPLICATION", title: "Uji antrean persetujuan",
    application_id: "app-pos", requesting_department_id: "dept-ops",
    origin_branch_ids: ["branch-jkt"], business_owner_id: "p-rina",
    business_pic_id: "p-siti", urgency: "MEDIUM", urgency_reason: "Operasional",
    problem: "Selisih transaksi", objective: "Audit harian",
    concept_flow: "Kasir mengirim laporan", business_rules: "Satu laporan per hari",
    items: [{ client_key: "approval-test-item", title: "Laporan harian", description: "Ringkasan transaksi",
      expected_flow: "Kasir mengirim laporan", business_rules: "Satu laporan per hari",
      expected_output: "Laporan", acceptance_criteria: "Laporan sesuai transaksi",
      user_priority: "MEDIUM", known_dependencies: "" }],
  };
  const result = await savePreviewRequestData(form, null, true);
  const store = globalThis.__itpmRequestPreviewStore;
  try {
    const request = (await getRequestsData()).requests.find((entry) => entry.id === result.id);
    const approval = [...store.approvals.values()].find((entry) => entry.subject_id === result.id);
    assert.equal(result.state, "DEPT_APPROVAL");
    assert.equal(approval.assigned_approver_id, "p-rina");
    assert.equal(approval.target_version_id, request.current_version_id);
    assert.equal(approval.status, "PENDING");
    assert.equal(request.current_version.approvals[0].state, "PENDING");
    assert.equal((await getITRequestInboxData()).requests.some((entry) => entry.id === result.id), false);
    assert.equal(projectRequestApprovals([approval], [request], "p-rina", fixture.routing_policy).pending.length, 1);
    assert.equal((await getRequestsData()).requests.find((entry) => entry.id === result.id).state, "DEPT_APPROVAL");
  } finally {
    store.records.delete(result.id);
    for (const [id, approval] of store.approvals) {
      if (approval.subject_id === result.id) store.approvals.delete(id);
    }
  }
});

test("S11 membatasi proyek sesuai grant tanpa membocorkan hitungan proyek lain", async () => {
  const data = await getProjectsData();
  assert.deepEqual(data.projects.map((project) => project.code), ["PRJ-026", "PRJ-027"]);
  assert.equal(safeWorkspaceRedirect("/projects"), "/projects");
  assert.equal(getBreadcrumbs("/projects").at(-1).label, "Proyek");
  const saved = access.can_view_project_registry;
  const savedIds = [...access.project_ids];
  try {
    access.project_ids = [savedIds[0]];
    assert.deepEqual((await getProjectsData()).projects.map((project) => project.code), ["PRJ-026"]);
    access.can_view_project_registry = false;
    assert.equal(await getProjectsData(), null);
  } finally {
    access.can_view_project_registry = saved;
    access.project_ids = savedIds;
  }
});

test("S11 menjaga referensi dan identitas Request, Demand, Project, serta Unit Pengembangan", async () => {
  const catalog = fixture.catalog;
  const requests = new Map(fixture.requests.map((request) => [request.id, request]));
  const units = new Map(projectsFixture.delivery_units.map((unit) => [unit.id, unit]));
  assert.equal(new Set(projectsFixture.projects.map((project) => project.id)).size, projectsFixture.projects.length);
  assert.equal(new Set(projectsFixture.delivery_units.map((unit) => unit.id)).size, projectsFixture.delivery_units.length);
  for (const project of projectsFixture.projects) {
    assert.ok(project.application_ids.every((id) => Boolean(catalog.applications[id])));
    assert.ok(!project.primary_application_id || project.application_ids.includes(project.primary_application_id));
    assert.ok(project.delivery_unit_ids.every((id) => units.get(id)?.project_id === project.id));
    assert.ok(project.source_request_ids.every((id) => requests.has(id)));
    assert.ok(project.source_request_item_ids.every((id) => project.source_request_ids.some((requestId) =>
      requests.get(requestId).current_version.items.some((item) => item.id === id && item.decision === "ACCEPTED_FOR_ANALYSIS"))));
    assert.ok(!requests.has(project.id));
  }
  const business = projectsFixture.projects.find((project) => project.source_type === "BUSINESS_REQUEST");
  const internal = projectsFixture.projects.find((project) => project.source_type === "INTERNAL_IT");
  assert.equal(business.source_request_ids.length, 1);
  assert.equal(business.source_request_item_ids.length, 1);
  assert.deepEqual(internal.source_request_ids, []);
  assert.deepEqual(internal.source_request_item_ids, []);
  assert.notEqual((await getRequestsData()).requests.length, projectsFixture.projects.length);
  const backlog = await getITBacklogData();
  assert.notEqual(buildDemandEntries(backlog.requests, backlog.asOf).length, projectsFixture.projects.length);
});

test("S11 tidak menyimpulkan progress, jadwal, Ready, atau outcome dari request", async () => {
  const { projects } = await getProjectsData();
  assert.ok(projects.every((project) => ["DRAFT", "DISCOVERY"].includes(project.status)));
  assert.ok(projects.every((project) => project.progressPercent === null && project.committedDate === null && project.outcome === null));
  assert.ok(projects.every((project) => project.units.every((unit) => ["DRAFT", "DISCOVERY"].includes(unit.state))));
  const html = renderToStaticMarkup(React.createElement(ProjectRegistryView, { projects }));
  assert.match(html, /PRJ-026/);
  assert.match(html, /Inisiatif internal IT/);
  assert.match(html, /Progress: N\/A/);
  assert.match(html, /<button[^>]*disabled[^>]*>Buat Proyek<\/button>/);
  assert.match(html, /href="\/projects\/50000000-0000-4000-8000-000000000026"[^>]*>Buka Detail/);
  assert.ok(!html.includes("/projects/new"));
  assert.ok(!html.includes("/projects/50000000-0000-4000-8000-000000000999"));
});

test("identitas proyek dan unit kanonis unik, lengkap, dan tidak yatim", () => {
  const projects = projectsFixture.projects;
  const units = projectsFixture.delivery_units;
  for (const key of ["id", "code"]) {
    assert.equal(new Set(projects.map((item) => item[key])).size, projects.length);
    assert.equal(new Set(units.map((item) => item[key])).size, units.length);
  }
  assert.equal(new Set(projects.flatMap((project) => project.delivery_unit_ids)).size, units.length);
  for (const unit of units) {
    const project = projects.find((entry) => entry.id === unit.project_id);
    assert.ok(project?.delivery_unit_ids.includes(unit.id));
    assert.ok(unit.code.startsWith(project.code + "/"));
    assert.equal(unit.scope_version_id, null);
    assert.equal(unit.plan_version_id, null);
    assert.equal(unit.schedule_version_id, null);
    assert.equal(unit.progress_evidence_id, null);
  }
  for (const project of projects) {
    assert.ok(projectsFixture.delivery_units.some((unit) => unit.project_id === project.id));
    assert.ok(fixture.catalog.people[project.sponsor_id] || project.sponsor_id === access.user_id);
    assert.equal(project.source_type === "INTERNAL_IT", project.source_request_ids.length === 0);
  }
});

test("contoh PRJ-024/R1 di Dashboard terpisah dari proyek operasional", async () => {
  const { dashboard } = await getDashboardData();
  const { projects } = await getProjectsData();
  const canonicalCodes = new Set(projects.flatMap((project) => [project.code, ...project.units.map((unit) => unit.code)]));
  assert.equal(dashboard.activeDelivery.illustrative, true);
  assert.ok(dashboard.timeline.every((entry) => entry.illustrative === true));
  assert.ok(dashboard.activity.filter((entry) => entry.action.includes("PRJ-")).every((entry) => entry.illustrative === true));
  assert.ok(!canonicalCodes.has(dashboard.activeDelivery.id));
  assert.ok(dashboard.timeline.every((entry) => canonicalCodes.has(entry.id) || entry.illustrative));
  assert.deepEqual(dashboard.projects, projects);
  assert.equal(dashboard.summary.activeUnits, 0);
  assert.ok(!projects.some((project) => project.code === "PRJ-024"));
  assert.equal(dashboardFixture.activeDelivery.id, "PRJ-024/R1");
});

test("S02, S10, S11 memproyeksikan relasi aplikasi dan status dari scope proyek yang sama", async () => {
  const { dashboard } = await getDashboardData();
  const registry = await getProjectsData();
  for (const applicationId of access.application_ids) {
    const detail = await getApplicationDetailData(applicationId);
    const expected = registry.projects.filter((project) => project.applicationIds.includes(applicationId));
    assert.deepEqual(detail.relatedProjects, expected);
    assert.deepEqual(detail.references.project_ids, expected.map((project) => project.id));
    assert.ok(detail.relatedProjects.every((project) => dashboard.projects.some((row) => row.id === project.id && row.status === project.status &&
      JSON.stringify(row.units) === JSON.stringify(project.units))));
    assert.ok(detail.relatedProjects.every((project) => project.progressPercent === null && project.committedDate === null));
  }
  const savedIds = [...access.project_ids];
  try {
    access.project_ids = [savedIds[0]];
    assert.deepEqual((await getApplicationDetailData("app-portal")).relatedProjects, []);
    assert.deepEqual((await getApplicationDetailData("app-portal")).references.project_ids, []);
    assert.deepEqual((await getDashboardData()).dashboard.projects.map((project) => project.code), ["PRJ-026"]);
  } finally {
    access.project_ids = savedIds;
  }
});

test("S12 memakai item Demand eligible per item dan membatasi aplikasi menurut grant", async () => {
  const context = await getCreateProjectData();
  const backlog = await getITBacklogData();
  const eligible = buildDemandEntries(backlog.requests, backlog.asOf);
  assert.deepEqual(context.demandOptions.map((item) => item.itemId), eligible.map((entry) => entry.item.id));
  assert.ok(context.demandOptions.every((item) => item.itemVersionId && item.requestId));
  assert.deepEqual(Object.keys(context.applications), access.application_ids);
  const savedApps = [...access.application_ids];
  const savedProjectGrant = access.can_view_project_registry;
  try {
    access.application_ids = ["app-pos"];
    assert.deepEqual(Object.keys((await getCreateProjectData()).applications), ["app-pos"]);
    access.can_view_project_registry = false;
    assert.equal(await getCreateProjectData(), null);
  } finally {
    access.application_ids = savedApps;
    access.can_view_project_registry = savedProjectGrant;
  }
});

test("S12 memvalidasi sumber bisnis per item dan inisiatif internal tanpa request ID", async () => {
  const context = await getCreateProjectData();
  const item = context.demandOptions.find((entry) => entry.applicationId === "app-pos");
  const form = { ...emptyProjectDraft(context.itOwnerId), name: "Peningkatan POS", sourceType: "BUSINESS_REQUEST",
    applicationId: "app-pos", background: "Perbaikan operasi", objective: "Mengurangi selisih",
    businessOwnerId: "p-rina", sponsorId: "p-rina", demandItemIds: [item.itemId] };
  assert.deepEqual(validateProjectDraft(form, context), []);
  const invalidItem = { ...form, demandItemIds: [fixture.requests.find((request) => request.code === "REQ-1051").current_version.items[0].id] };
  assert.ok(validateProjectDraft(invalidItem, context).some((issue) => issue.field === "demandItemIds"));
  assert.ok(validateProjectDraft({ ...form, demandItemIds: [item.itemId, item.itemId] }, context).some((issue) => issue.field === "demandItemIds"));
  assert.ok(validateProjectDraft({ ...form, applicationId: "app-fin" }, context).some((issue) => issue.field === "demandItemIds"));
  const internal = { ...form, sourceType: "INTERNAL_IT", businessOwnerId: "", demandItemIds: [] };
  assert.deepEqual(validateProjectDraft(internal, context), []);
  assert.deepEqual(validateProjectDraft({ ...internal, applicationId: "" }, context), []);
  assert.ok(validateProjectDraft({ ...internal, demandItemIds: [item.itemId] }, context).some((issue) => issue.field === "demandItemIds"));
});

test("S12 menolak referensi di luar scope dan peninjauan tidak mengubah fixture atau gate", async () => {
  const context = await getCreateProjectData();
  const beforeProjects = structuredClone(projectsFixture);
  const beforeRequests = structuredClone(fixture.requests);
  const beforeDemand = (await getCreateProjectData()).demandOptions.map((item) => item.itemId);
  const form = { ...emptyProjectDraft(context.itOwnerId), sourceType: "INTERNAL_IT", name: "Audit",
    applicationId: "outside", background: "Latar", objective: "Tujuan", itOwnerId: "outside", sponsorId: "outside", businessOwnerId: "outside" };
  const fields = validateProjectDraft(form, context).map((issue) => issue.field);
  for (const key of ["applicationId", "businessOwnerId", "itOwnerId", "sponsorId"]) assert.ok(fields.includes(key));
  assert.deepEqual(projectsFixture, beforeProjects);
  assert.deepEqual(fixture.requests, beforeRequests);
  assert.deepEqual((await getCreateProjectData()).demandOptions.map((item) => item.itemId), beforeDemand);
  assert.ok((await getProjectsData()).projects.every((project) => project.progressPercent === null && project.committedDate === null));
  assert.equal((await getITBacklogData()).readyUnits.length, 0);
  assert.deepEqual(getBreadcrumbs("/projects/new").map((entry) => entry.label), ["Workspace", "Proyek", "Buat Proyek"]);
  assert.equal(safeWorkspaceRedirect("/projects/new"), "/projects/new");
  const html = renderToStaticMarkup(React.createElement(ProjectRegistryView, { projects: (await getProjectsData()).projects, canOpenCreate: true }));
  assert.match(html, /href="\/projects\/new"[^>]*>Buat Proyek/);
});

test("S13 detail proyek hanya tersedia untuk ID kanonis dalam grant", async () => {
  const id = projectsFixture.projects[0].id;
  const detail = await getProjectDetailData(id);
  assert.equal(detail.project.id, id);
  assert.equal(await getProjectDetailData("not-a-project"), null);
  assert.equal(await getProjectDetailData("50000000-0000-4000-8000-000000000999"), null);
  assert.deepEqual(getBreadcrumbs(`/projects/${id}`).map((entry) => entry.label), ["Workspace", "Proyek", "Detail Proyek"]);
  assert.equal(safeWorkspaceRedirect(`/projects/${id}`), `/projects/${id}`);
  const savedIds = [...access.project_ids];
  const savedGrant = access.can_view_project_registry;
  try {
    access.project_ids = [projectsFixture.projects[1].id];
    assert.equal(await getProjectDetailData(id), null);
    access.can_view_project_registry = false;
    assert.equal(await getProjectDetailData(projectsFixture.projects[1].id), null);
  } finally {
    access.project_ids = savedIds;
    access.can_view_project_registry = savedGrant;
  }
});

test("S13 memakai proyek, unit, aplikasi, dan item request yang sama dengan S02/S10/S11", async () => {
  const { projects } = await getProjectsData();
  const { dashboard } = await getDashboardData();
  for (const row of projects) {
    const detail = await getProjectDetailData(row.id);
    const record = projectsFixture.projects.find((entry) => entry.id === row.id);
    assert.deepEqual(detail.project, row);
    assert.deepEqual(dashboard.projects.find((entry) => entry.id === row.id), row);
    assert.deepEqual(detail.units.map((unit) => unit.id), record.delivery_unit_ids);
    assert.ok(detail.units.every((unit) => unit.project_id === row.id));
    for (const appId of row.applicationIds) {
      assert.ok((await getApplicationDetailData(appId)).relatedProjects.some((entry) => entry.id === row.id));
    }
    assert.deepEqual(detail.linkedRequests.map(({ request }) => request.id), record.source_request_ids);
    assert.deepEqual(detail.linkedRequests.flatMap(({ items }) => items.map((item) => item.id)), record.source_request_item_ids);
    assert.ok(detail.linkedRequests.every(({ request, items }) => items.every((item) => request.current_version.items.some((entry) => entry.id === item.id))));
  }
});

test("S13 memisahkan status parent dan unit serta tidak mengarang bukti pengembangan", async () => {
  for (const record of projectsFixture.projects) {
    const detail = await getProjectDetailData(record.id);
    assert.equal(detail.project.status, record.status);
    assert.deepEqual(detail.units.map((unit) => unit.state), projectsFixture.delivery_units.filter((unit) => unit.project_id === record.id).map((unit) => unit.state));
    assert.equal(detail.project.progressPercent, null);
    assert.equal(detail.project.committedDate, null);
    assert.equal(detail.project.outcome, null);
    assert.equal(detail.background, null);
    assert.equal(detail.objective, null);
    assert.equal(detail.priority, null);
    assert.deepEqual(detail.featureIds, featuresFixture.scope_features
      .filter((link) => featuresFixture.scope_versions.some((scope) => scope.id === link.scope_version_id && detail.units.some((unit) => unit.id === scope.unit_id)))
      .map((link) => link.feature_id));
    assert.ok(detail.units.every((unit) => unit.scope_version_id === null && unit.plan_version_id === null &&
      unit.schedule_version_id === null && unit.progress_evidence_id === null && unit.closure_id === null));
    const summary = renderToStaticMarkup(React.createElement(ProjectDetailView, detail));
    const units = renderToStaticMarkup(React.createElement(ProjectDetailView, { ...detail, initialTab: "unit" }));
    const delivery = renderToStaticMarkup(React.createElement(ProjectDetailView, { ...detail, initialTab: "pengembangan" }));
    assert.match(summary, /Prioritas/);
    assert.match(summary, /Belum tersedia/);
    assert.match(units, /Buka Unit<\/a>/);
    assert.match(units, /href="\/projects\//);
    assert.match(delivery, /Progress proyek/);
    assert.match(delivery, /N\/A/);
    assert.ok(units.includes("href=\"/projects/" + record.id + "/units/"));
    assert.ok(!delivery.includes("href=\"/tasks"));
  }
  const unit = projectsFixture.delivery_units[0];
  const savedState = unit.state;
  try {
    unit.state = "COMPLETED";
    const detail = await getProjectDetailData(projectsFixture.projects[0].id);
    assert.equal(detail.project.status, "DISCOVERY");
    assert.equal(detail.project.progressPercent, null);
    assert.equal(detail.project.outcome, null);
  } finally {
    unit.state = savedState;
  }
});

test("S14 hanya membuka unit kanonis dalam scope dan mempertahankan identitas lintas layar", async () => {
  const { projects } = await getProjectsData();
  const { dashboard } = await getDashboardData();
  for (const record of projectsFixture.projects) {
    const parent = await getProjectDetailData(record.id);
    for (const unit of parent.units) {
      const detail = await getDeliveryUnitDetailData(record.id, unit.id);
      assert.deepEqual(detail.unit, unit);
      assert.deepEqual(detail.project, projects.find((project) => project.id === record.id));
      assert.deepEqual(detail.project, dashboard.projects.find((project) => project.id === record.id));
      assert.ok((await getApplicationDetailData(record.primary_application_id)).relatedProjects.some((project) => project.id === record.id));
      assert.equal(detail.gateProjection.readyForScheduling, false);
      assert.equal(detail.gateProjection.scheduleCommitted, false);
      assert.equal(detail.gateProjection.readyToStart, false);
      assert.equal(detail.gateProjection.lockHeld, false);
      assert.ok(detail.gateProjection.schedulingGates.every((gate) => gate.result === "BELUM_TERVERIFIKASI"));
      assert.ok(detail.gateProjection.commitmentGates.every((gate) => gate.result === "BELUM_TERVERIFIKASI"));
      assert.ok(detail.gateProjection.startGates.every((gate) => gate.result === "BELUM_TERVERIFIKASI"));
      assert.equal(detail.project.status, record.status);
      assert.equal(detail.unit.state, unit.state);
      const html = renderToStaticMarkup(React.createElement(DeliveryUnitDetailView, detail));
      const scopeHtml = renderToStaticMarkup(React.createElement(DeliveryUnitDetailView, { ...detail, initialTab: "Scope" }));
      const featuresHtml = renderToStaticMarkup(React.createElement(DeliveryUnitDetailView, { ...detail, initialTab: "Features" }));
      assert.match(html, /Detail Unit Pengembangan/);
      assert.match(html, /Belum ada bukti/);
      assert.match(html, /N\/A/);
      assert.match(scopeHtml, /Ready for Scheduling/);
      assert.match(scopeHtml, /Schedule Commitment/);
      assert.match(scopeHtml, /Ready to Start Development/);
      assert.match(scopeHtml, /Klaim lock: Belum terverifikasi/);
      for (const feature of detail.features) assert.ok(featuresHtml.includes(`href="/features/${feature.id}"`));
      assert.doesNotMatch(html, /href="\/features\//);
      assert.match(renderToStaticMarkup(React.createElement(ProjectDetailView, { ...parent, initialTab: "unit" })), new RegExp(`/projects/${record.id}/units/${unit.id}`));
    }
  }
  assert.equal(await getDeliveryUnitDetailData(projectsFixture.projects[0].id, "missing"), null);
  assert.equal(await getDeliveryUnitDetailData(projectsFixture.projects[0].id, projectsFixture.delivery_units[1].id), null);
  assert.equal(await getDeliveryUnitDetailData("missing", projectsFixture.delivery_units[0].id), null);
  const previous = access.project_ids;
  try {
    access.project_ids = [projectsFixture.projects[1].id];
    assert.equal(await getDeliveryUnitDetailData(projectsFixture.projects[0].id, projectsFixture.delivery_units[0].id), null);
  } finally { access.project_ids = previous; }
});

test("4D.10.1A memisahkan Ready for Scheduling, komitmen jadwal, start, dan klaim lock", () => {
  const unit = { ...projectsFixture.delivery_units[0], scope_version_id: "scope-v2", plan_version_id: "plan-v2", schedule_version_id: "schedule-v2" };
  const evidence = {
    scope: { versionId: "scope-v2", status: "DRAFT", businessApprovedVersionId: "scope-v1", itApprovedVersionId: "scope-v2", requirementsComplete: true, acceptanceCriteriaComplete: true },
    plan: { versionId: "plan-v2", scopeVersionId: "scope-v2", technicalComplete: true, wbsComplete: true, feHours: 24, beHours: 32, picAssigned: true, dependenciesFeasible: true },
    schedule: { versionId: "schedule-v2", forecast: "2027-02-01", committed: null, calendarReady: true, phasesReady: true, approvalValid: false, capacityChecked: true, dependencyChecked: true, conflictChecked: true },
    resource: { assignees: ["FE", "BE"], lockClaimId: null, lockState: null, conflictCleared: null, blockerFree: true, datePolicyValid: true },
    acceptance: { id: "a1", outcome: "ACCEPTED" }, release: { id: "r1", state: "STAGING" }, closure: { id: "c1", outcome: "WITHOUT_USER_ACCEPTANCE" },
  };
  let projection = projectUnitGates(unit, evidence);
  assert.equal(projection.readyForScheduling, false);
  assert.equal(projection.schedulingGates[0].result, "BELUM_TERPENUHI");
  assert.equal(projection.startGates.at(-1).result, "BELUM_TERVERIFIKASI");
  assert.equal(evidence.schedule.committed, null);
  assert.equal(evidence.resource.lockClaimId, null);
  assert.notEqual(evidence.acceptance.outcome, evidence.release.state);
  assert.notEqual(evidence.acceptance.outcome, evidence.closure.outcome);
  evidence.scope.status = "APPROVED";
  projection = projectUnitGates(unit, evidence);
  assert.equal(projection.schedulingGates[0].result, "BELUM_TERPENUHI");
  evidence.scope.businessApprovedVersionId = "scope-v2";
  projection = projectUnitGates(unit, evidence);
  assert.equal(projection.readyForScheduling, true);
  assert.equal(projectUnitGates(unit, { scope: evidence.scope, plan: evidence.plan }).readyForScheduling, true);
  assert.equal(projection.scheduleCommitted, false);
  assert.equal(projection.readyToStart, false);
  assert.equal(projection.lockHeld, false);
  evidence.schedule.approvalValid = true;
  evidence.resource.conflictCleared = true;
  assert.equal(projectUnitGates(unit, evidence).readyForScheduling, true);
  assert.equal(projectUnitGates(unit, evidence).readyToStart, false);
  evidence.schedule.committed = "2027-02-02";
  projection = projectUnitGates(unit, evidence);
  assert.equal(projection.scheduleCommitted, true);
  assert.equal(projection.readyToStart, true);
  assert.equal(projection.lockHeld, false);
  evidence.resource.lockClaimId = "claim-1";
  evidence.resource.lockState = "HELD";
  assert.equal(projectUnitGates(unit, evidence).lockHeld, true);
  assert.equal(projectUnitGates({ ...unit, scope_version_id: "scope-v3" }, evidence).readyForScheduling, false);
  assert.equal(projectUnitGates({ ...unit, scope_version_id: "scope-v3" }, evidence).readyToStart, false);
  assert.equal(projectUnitGates({ ...unit, schedule_version_id: "schedule-v3" }, evidence).scheduleCommitted, false);
});

test("S15 menjaga identitas dan relasi Feature kanonis tanpa referensi yatim", async () => {
  const ids = (rows) => rows.map((row) => row.id);
  assert.equal(new Set(ids(featuresFixture.features)).size, featuresFixture.features.length);
  assert.equal(new Set(featuresFixture.features.map((feature) => `${feature.application_id}:${feature.code}`)).size, featuresFixture.features.length);
  assert.equal(new Set(ids(featuresFixture.modules)).size, featuresFixture.modules.length);
  assert.equal(new Set(ids(featuresFixture.scope_versions)).size, featuresFixture.scope_versions.length);
  for (const scope of featuresFixture.scope_versions) assert.ok(projectsFixture.delivery_units.some((unit) => unit.id === scope.unit_id));
  const { features } = await getFeaturesData();
  assert.deepEqual(ids(features), ids(featuresFixture.features));
  for (const feature of featuresFixture.features) {
    assert.ok(fixture.catalog.applications[feature.application_id]);
    if (feature.module_id) assert.ok(featuresFixture.modules.some((module) => module.id === feature.module_id && module.application_id === feature.application_id));
    const detail = await getFeatureDetailData(feature.id);
    assert.deepEqual(detail.feature, feature);
    assert.equal(detail.application.id, feature.application_id);
    assert.deepEqual((await getApplicationDetailData(feature.application_id)).relatedFeatures.find((entry) => entry.id === feature.id), features.find((entry) => entry.id === feature.id));
    for (const { scope, unit, project, scopeFeature } of detail.scopes) {
      assert.equal(scopeFeature.feature_id, feature.id);
      assert.equal(scope.unit_id, unit.id);
      assert.equal(unit.project_id, project.id);
      assert.ok(project.applicationIds.includes(feature.application_id));
      assert.ok((await getProjectDetailData(project.id)).features.some((entry) => entry.id === feature.id));
      assert.ok((await getDeliveryUnitDetailData(project.id, unit.id)).features.some((entry) => entry.id === feature.id));
    }
  }
  for (const link of featuresFixture.scope_features) {
    assert.ok(featuresFixture.scope_versions.some((scope) => scope.id === link.scope_version_id));
    assert.ok(featuresFixture.features.some((feature) => feature.id === link.feature_id));
  }
  assert.equal(new Set(ids(featuresFixture.scope_features)).size, featuresFixture.scope_features.length);
  assert.equal(new Set(featuresFixture.scope_features.map((link) => `${link.scope_version_id}:${link.feature_id}`)).size, featuresFixture.scope_features.length);
  assert.equal(await getFeatureDetailData("missing"), null);
  assert.equal(getBreadcrumbs(`/features/${features[0].id}`).at(-1).label, "Detail Feature");
  assert.equal(safeWorkspaceRedirect(`/features/${features[0].id}`), `/features/${features[0].id}`);
  const saved = access.application_ids;
  try {
    access.application_ids = ["app-fin"];
    assert.equal(await getFeatureDetailData(features[0].id), null);
  } finally { access.application_ids = saved; }
});

test("S15 membedakan scope draf, requirement, item, task dan bukti acceptance", async () => {
  for (const feature of featuresFixture.features) {
    const detail = await getFeatureDetailData(feature.id);
    assert.ok(detail.scopes.every((entry) => entry.scope.status === "DRAFT" && !entry.approvedActive));
    assert.deepEqual(detail.requirements, []);
    assert.deepEqual(detail.mappedItems, []);
    assert.ok(detail.projectSourceItems.every(({ item }) => item.id !== feature.id && item.item_version_id !== feature.id));
    const overview = renderToStaticMarkup(React.createElement(FeatureDetailView, detail));
    const scope = renderToStaticMarkup(React.createElement(FeatureDetailView, { ...detail, initialTab: "Scope & Requirement" }));
    const trace = renderToStaticMarkup(React.createElement(FeatureDetailView, { ...detail, initialTab: "Traceability" }));
    const work = renderToStaticMarkup(React.createElement(FeatureDetailView, { ...detail, initialTab: "Work & Quality" }));
    assert.match(overview, /Scope approved aktif/);
    assert.match(overview, /Belum ada bukti/);
    assert.match(scope, /Requirement versi dan acceptance criteria belum tersedia/);
    assert.match(trace, /Pemetaan langsung belum tersedia/);
    assert.match(work, /Task Done tidak berarti Feature accepted atau released/);
    assert.doesNotMatch(work, /href="\/(tasks|timeline|changes|quality|trials)\b/);
    assert.match(work, /disabled=""/);
  }
  const scope = featuresFixture.scope_versions[0];
  const unit = projectsFixture.delivery_units[0];
  assert.equal(isApprovedActiveScope(scope, unit), false);
  const oldApproval = { ...scope, status: "APPROVED", business_approval_version_id: "old", it_approval_version_id: scope.id };
  assert.equal(isApprovedActiveScope(oldApproval, { ...unit, scope_version_id: scope.id }), false);
  const fullyApproved = { ...oldApproval, business_approval_version_id: scope.id };
  assert.equal(isApprovedActiveScope(fullyApproved, { ...unit, scope_version_id: scope.id }), true);
  assert.equal(isApprovedActiveScope(fullyApproved, unit), false);
  assert.equal(unit.state, "DISCOVERY");
  assert.equal(unit.closure_id, null);
  const unverifiedLink = { item_id: projectsFixture.projects[0].source_request_item_ids[0], feature_id: featuresFixture.features[0].id, source_review_id: "missing-review" };
  try {
    featuresFixture.request_item_features.push(unverifiedLink);
    assert.deepEqual((await getFeatureDetailData(featuresFixture.features[0].id)).mappedItems, []);
  } finally { featuresFixture.request_item_features.pop(); }
});

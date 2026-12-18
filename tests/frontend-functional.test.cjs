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
const access = require("../data_dummy/request-access.json");
const { emptyRequestForm } = require("../src/features/requests/create-types.ts");
const { getMissingFields, resolvePreviewRoute } = require("../src/features/requests/create-validation.ts");
const { aggregateItemDecision, isITInboxRequest, needsITReview } = require("../src/features/requests/presentation.ts");
const { projectRequestApprovals, hasCurrentDepartmentApproval } = require("../src/features/approvals/presentation.ts");
const { buildDemandEntries, calendarAgeDays } = require("../src/features/backlog/presentation.ts");
const { safePercentage, workloadTotals } = require("../src/features/dashboard/presentation.ts");
const { getDashboardData, getRequestsData, getITRequestInboxData, getITBacklogData, getApplicationsData, getApplicationDetailData, getMyApprovalsData, getProjectsData, savePreviewRequestData } = require("../src/lib/data-access.ts");
const { getBreadcrumbs } = require("../src/config/workspace-routes.ts");
const { safeWorkspaceRedirect } = require("../src/lib/preview-auth.ts");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { ApprovalInboxView } = require("../src/features/approvals/approval-inbox-view.tsx");
const { ProjectRegistryView } = require("../src/features/projects/project-registry-view.tsx");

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
  assert.ok(Object.entries(detail.references).filter(([key]) => key !== "project_ids").every(([, ids]) => ids === null));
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
  assert.match(html, /<button[^>]*disabled[^>]*>Buka Detail<\/button>/);
  assert.ok(!html.includes("/projects/new"));
  assert.ok(!html.includes("/projects/50000000"));
});

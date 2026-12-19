# 17 — Traceability and Build Gates

Mapping from Tahap 1 v1.1 FR to Stage 2 screen IDs (10), data design (12–13), architecture (14), API groups (15) and security (16). Acceptance criteria remain in Stage 1 09; this map is coverage review, not executed tests. P1/P2 marked deferred to later detailed contracts.

| FR | Title | Priority | Screen | API/domain | Verification focus |
|---|---|---|---|---|---|
| FR-01 | Authentication & scoped authorization | P0 | S01,S30,S31 | Identity/organization | Session, scoped grants, delegation |
| FR-02 | Organization and delegation | P0 | S01,S30,S31 | Identity/organization | Session, scoped grants, delegation |
| FR-03 | Application lifecycle | P0 | S09,S10 | Applications | Lifecycle, owners |
| FR-04 | Multi-item submission | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-05 | New application request | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-06 | Department routing and approval | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-07 | Review and triage | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-08 | Approval version and revision | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-09 | Partial item decisions | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-10 | Consolidation and linked requests | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-11 | Withdrawal and internal project | P0 | S04–S08,S28 | Requests and scope | Multi-item, routing, exact version, partial review |
| FR-12 | Concept readiness assessment | P0 | S06,S14,S15,S28 | Requests and scope | Readiness, scope snapshot, requirement mapping |
| FR-13 | Module and feature mapping | P0 | S06,S14,S15,S28 | Requests and scope | Readiness, scope snapshot, requirement mapping |
| FR-14 | Structured requirements and scope | P0 | S06,S14,S15,S28 | Requests and scope | Readiness, scope snapshot, requirement mapping |
| FR-15 | Scope sign-off | P0 | S06,S14,S15,S28 | Requests and scope | Readiness, scope snapshot, requirement mapping |
| FR-16 | Technical specification | P0 | S14,S15,S17 | Technical planning | Template, per-skill effort, shared tasks |
| FR-17 | Work breakdown templates | P0 | S14,S15,S17 | Technical planning | Template, per-skill effort, shared tasks |
| FR-18 | Effort estimation | P0 | S14,S15,S17 | Technical planning | Template, per-skill effort, shared tasks |
| FR-19 | Projects and delivery units | P0 | S08,S11–S14,S18,S19 | Planning | Delivery units, backlog, calendar, baseline, capacity |
| FR-20 | Demand and ready backlog | P0 | S08,S11–S14,S18,S19 | Planning | Delivery units, backlog, calendar, baseline, capacity |

| FR-21 | Priority and queue | P0 | S08,S11–S14,S18,S19 | Planning | Delivery units, backlog, calendar, baseline, capacity |
| FR-22 | Work calendar | P0 | S08,S11–S14,S18,S19 | Planning | Delivery units, backlog, calendar, baseline, capacity |
| FR-23 | Baseline schedule and forecast | P0 | S08,S11–S14,S18,S19 | Planning | Delivery units, backlog, calendar, baseline, capacity |
| FR-24 | Capacity and conflict checks | P0 | S08,S11–S14,S18,S19 | Planning | Delivery units, backlog, calendar, baseline, capacity |
| FR-25 | Atomic active-unit lock | P0 | S14,S18,S19 | Start/override | Concurrent start, authorized overlap only |
| FR-26 | Parallel and interruption exceptions | P0 | S14,S18,S19 | Start/override | Concurrent start, authorized overlap only |
| FR-27 | Task lifecycle and checklist | P0 | S03,S16,S17 | Tasks/work logs | Task gate, dependency, weighted progress, corrections |
| FR-28 | Dependencies and blocked work | P0 | S03,S16,S17 | Tasks/work logs | Task gate, dependency, weighted progress, corrections |
| FR-29 | Weighted development progress | P0 | S03,S16,S17 | Tasks/work logs | Task gate, dependency, weighted progress, corrections |
| FR-30 | Simple work log | P0 | S03,S16,S17 | Tasks/work logs | Task gate, dependency, weighted progress, corrections |
| FR-31 | Decision and risk log | P0 | S14,S20 | Decision/risk/CR | Immutable decision and approval |
| FR-32 | Change request and impact | P0 | S14,S20 | Decision/risk/CR | Immutable decision and approval |
| FR-33 | Internal test plan and execution | P0 | S14,S21 | Quality | Build, internal QA, invalidation |
| FR-34 | Trial readiness gate | P0 | S14,S21 | Quality | Build, internal QA, invalidation |
| FR-35 | Build version and regression | P0 | S14,S21 | Quality | Build, internal QA, invalidation |
| FR-36 | Trial creation and policy snapshot | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-37 | User test cases and acceptance evidence | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-38 | Feedback submission and classification | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-39 | Convert new scope to request | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-40 | Timely defect and retest | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-41 | Strict nonresponse expiry | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-42 | Flexible extension | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-43 | IT-caused trial impairment | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-44 | Reminder and escalation | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-45 | Expiry concurrency and pending triage | P0 | S21–S23 | Trial | Working-day deadline, strict/flexible, feedback and race |
| FR-46 | Release readiness and verification | P0 | S14,S22,S25 | Release/closure | Acceptance != deployment, atomic unlock, late ticket |
| FR-47 | Acceptance and known issues | P0 | S14,S22,S25 | Release/closure | Acceptance != deployment, atomic unlock, late ticket |
| FR-48 | Closure, suspension and unlock | P0 | S14,S22,S25 | Release/closure | Acceptance != deployment, atomic unlock, late ticket |
| FR-49 | Post-closure new tickets and parent status | P0 | S14,S22,S25 | Release/closure | Acceptance != deployment, atomic unlock, late ticket |
| FR-50 | Maintenance and incident queue | P0 | S24,S25 | Operations | Severity, interruption, forecast |
| FR-51 | Interruption tracking | P0 | S24,S25 | Operations | Severity, interruption, forecast |
| FR-52 | Visibility and negative access | P0 | All scoped detail | Authorization/collaboration | No cross-scope or attachment leak |
| FR-53 | Discussion and attachment | P0 | All scoped detail | Authorization/collaboration | No cross-scope or attachment leak |
| FR-54 | User portal and roadmap | P0 | S02,S26,S27 | Reports/roadmap | Sanitized summary, history, metrics |
| FR-55 | IT operational dashboard | P0 | S02,S26,S27 | Reports/roadmap | Sanitized summary, history, metrics |
| FR-56 | Management reporting and historical as-of | P0 | S02,S26,S27 | Reports/roadmap | Sanitized summary, history, metrics |
| FR-57 | Application maintenance summary | P0 | S02,S26,S27 | Reports/roadmap | Sanitized summary, history, metrics |
| FR-58 | Policy configuration and versioning | P0 | S29,S33,S35 | Policies/audit/notifications | Versioned config, audit, dedupe |
| FR-59 | Audit trail and activity history | P0 | S29,S33,S35 | Policies/audit/notifications | Versioned config, audit, dedupe |
| FR-60 | Notification center | P0 | S29,S33,S35 | Policies/audit/notifications | Versioned config, audit, dedupe |
| FR-61 | Advanced scoring and scheduling | P1 | S18,S20,S27,S33 | P1 extension | Advanced contracts deferred |
| FR-62 | Advanced traceability and risk | P1 | S18,S20,S27,S33 | P1 extension | Advanced contracts deferred |
| FR-63 | Formal exports and snapshots | P1 | S18,S20,S27,S33 | P1 extension | Advanced contracts deferred |
| FR-64 | Business benefit and maintenance analytics | P1 | S18,S20,S27,S33 | P1 extension | Advanced contracts deferred |
| FR-65 | Advanced workflow and notifications | P1 | S18,S20,S27,S33 | P1 extension | Advanced contracts deferred |
| FR-66 | External integration and AI assistance | P2 | Future rollout | P2 extension | External integration and extra teams deferred |
| FR-67 | Additional IT teams | P2 | Future rollout | P2 extension | External integration and extra teams deferred |
| FR-68 | Change classification and versioned proposal | P0 | S14,S20,S27 | CR and rework | Versioned impact, atomic apply, hold, redesign, forecast/report |
| FR-69 | Detailed impact and task disposition | P0 | S14,S20,S27 | CR and rework | Versioned impact, atomic apply, hold, redesign, forecast/report |
| FR-70 | Atomic CR apply and rework-aware progress | P0 | S14,S20,S27 | CR and rework | Versioned impact, atomic apply, hold, redesign, forecast/report |
| FR-71 | Waiting for revised concept and suspension | P0 | S14,S20,S27 | CR and rework | Versioned impact, atomic apply, hold, redesign, forecast/report |
| FR-72 | Total redesign decision and successor link | P0 | S14,S20,S27 | CR and rework | Versioned impact, atomic apply, hold, redesign, forecast/report |
| FR-73 | Portfolio schedule impact and trial change handling | P0 | S14,S20,S27 | CR and rework | Versioned impact, atomic apply, hold, redesign, forecast/report |
| FR-74 | Scope change and rework reporting | P0 | S14,S20,S27 | CR and rework | Versioned impact, atomic apply, hold, redesign, forecast/report |

**Readiness alignment (4D.10.1A).** BR-SC-06 dan BR-PL-01 kini membedakan tiga gate tanpa menambah state: Ready for Scheduling (`TECH_PLANNING → READY_BACKLOG`, FR-14–20/AC-15/20), Schedule Commitment (`READY_BACKLOG → SCHEDULED`, FR-22–24/AC-23/24), dan Ready to Start Development (`SCHEDULED → DEVELOPMENT`, FR-25–26/AC-25/26). S08 menghitung Ready hanya dari gate pertama; S13 menampilkan status parent/unit terpisah; S14 menampilkan ketiga kelompok bukti; S18 memisahkan forecast/committed/actual; S19 menampilkan kapasitas, availability dan lock claim aktual. API `mark-ready`, `commit-schedule`, `start`, `GET /units/:id`, `GET /backlog` harus mengekspos hasil gate dan versi input yang diperiksa. ERD tetap memakai scope, plan, schedule version dan lock claim terpisah; lock baru diperoleh atomik saat start. Alasan: mencegah syarat committed schedule pada Ready Backlog yang akan membuat transisi `READY_BACKLOG → SCHEDULED` circular.

## Build sequence (not a committed timeline)

A: Identity, org, registry, intake, approvals. Gate: authorized user can submit multi-item request; partial review preserves history.
B: Scope, technical breakdown, parent/unit, calendar, schedule, task/lock. Gate: baseline and effort traceable; concurrent start fails safely.
C: Internal testing, trial, feedback, release, closure, worker. Gate: 14 working days, strict nonresponse, timely last-day defect, unavailability, early signoff, late ticket.
D: Change/rework, maintenance/emergency, historical reports. Gate: CR approval/apply atomic, suspension releases resource safely, progress revised, no double-count, interruption and portfolio forecast.
E: Pilot hardening, migration, negative access, restore, load, UAT of this system. Gate: all P0 FR acceptance cases + E2E from Tahap 1 pass. Do not go live before gate.

## Critical cross-domain test cases

| Case | Expected |
|---|---|
| Two unit start commands, same team | one normal lock owner, no orphan claim |
| Parallel approval expired | new start denied, ongoing review escalated |
| Day 14 deadline exact timestamp | timely event accepted at equality, expiry after equality |
| Worker down then recovered | catch-up, same persisted deadline, no late backdate |
| Strict user silence | no acceptance/pass, safe closure/unlock or suspension review |
| Valid blocker on final day | retained feedback, no normal closure until safe fix/retest |
| CR stale base after another apply | reject atomic write, reanalysis |
| Scope change invalidates completed tasks | old progress/history retained, current recomputed |
| Hold waiting for concept | lock remains until approved safe suspend |
| Source closure during override | claims/usage rechecked atomically, no unlocked conflicting resource |
| Restricted request via dashboard/export | no leaked title/count or downloadable file |
| Job retry after commit | no duplicate closure/notification record |

## Outstanding decision register

Accepted: dual Next.js folders, 14 working days, strict default configurable, one active delivery per team, authorized routing and scope change governance (Stage 1). Proposed: PostgreSQL/Prisma, worker PostgreSQL queue, private S3 storage, single public origin, local session or company SSO, UI colors, npm, exact calendar and policy configuration. Review actual infrastructure, auth provider, versions, storage/scanner, limits, backup, retention and SLO before implementation/go-live. No code, database migrations, executable OpenAPI or test results included in this stage.

## Catatan implementasi frontend Tahap 4D.6A

| Acuan | Implementasi pratinjau | Gap integrasi backend |
|---|---|---|
| FR-04–09, S02/S04/S06/S07 | Identitas request dan scope baca berasal dari satu fixture; agregasi keputusan item dan antrean IT memakai state item/request yang sama. | Izin objek, riwayat versi, keputusan, dan approval harus divalidasi server. |
| FR-14–18, S08 | Demand dinilai per item; parent dengan delivery campuran tidak menyingkirkan item yang masih eligible. Ready tetap kosong tanpa bukti approval scope, WBS, dan gate. | Approval scope versi tepat, readiness, dan resource lock menunggu domain backend. |
| FR-13–17, AC-13–15, S10/S13–S15 | Feature registry memiliki ID aplikasi dan module opsional; `scope_features` menghubungkan Feature ke versi scope draf unit dalam grant. S15 menampilkan konteks proyek, requirement/AC kosong, serta pemetaan Request Item langsung terpisah dari item sumber proyek. | Lifecycle/versi registry dan `source_review_id` mapping, approval scope aktif, requirement versions, task/test links, CR, release dan hasil acceptance memerlukan API berizin; draf tidak boleh dipromosikan menjadi baseline. |
| FR-55–56, S02 | Jumlah request/inbox/Ready diproyeksikan dari cakupan yang sama, as-of bersama; pembagi nol menghasilkan N/A. | Laporan historis berizin membutuhkan metric version, numerator/denominator, cohort, dan snapshot server. |
| API Specification §1 dan contoh request §184–186 | `requesting_department_id` dan `row_version` ada pada model baca; form memvalidasi tanggal lokal DD/MM/YYYY. | Origins perlu pasangan branch/department per origin; acceptance criteria perlu array; tanggal dikonversi ke YYYY-MM-DD + zona; instant UTC. Mutasi memerlukan If-Match/ETag, idempotency, dan approval target version/hash. |

Tes frontend dasar mencakup validasi form, agregasi item, scope preview, inbox/backlog, konsistensi Dashboard, dan denominator nol. Tes ini tidak menggantikan contract test REST, grant negatif server, atau transaksi atomik Phase 2.

## Catatan implementasi frontend Tahap 4D.8

| Acuan | Implementasi pratinjau | Gap integrasi backend |
|---|---|---|
| FR-06/08, AC-06/08, BR-REQ-03, S28 | Approval departemen merujuk request dan versi tepat; antrean hanya menampilkan assignee dalam cakupan. Pending atau approval versi lama tidak membuka review IT. | Server wajib memeriksa routing snapshot, effective grant/delegasi, separation of duties, hash/versi, dan histori immutable. |
| API `GET /approvals`, `POST /approvals/:id/actions/decide` | Daftar, filter, detail, dan tombol disabled tersedia; Submit preview hanya membuat referensi pending development. | REST terotorisasi, If-Match, idempotency, audit, alasan keputusan, dan transaksi approve/return/reject belum ada. |

Fixture belum memuat keputusan historis; tab riwayat menampilkan empty state. Akun demo IT Manager tidak ditugaskan sebagai approver departemen dan tidak diberi hak fiktif.

## Catatan implementasi frontend Tahap 4D.9.1

| Acuan | Implementasi pratinjau | Gap integrasi backend |
|---|---|---|
| FR-19, AC-19/49, BR-PL-03/BR-CL-07, S11 | Registry proyek dan unit kanonis terpisah dalam fixture; sumber bisnis menunjuk request/item, proyek internal tidak memerlukan request palsu. Status hanya Draf/Penjajakan; progress, jadwal, dan outcome N/A. | S12/S13, approval proposal internal, scope/plan/schedule/closure, serta agregasi parent dari unit mandatory memerlukan backend. |
| BR-ORG-01, AC-01, API `GET /projects` | Daftar dan hitungan dibatasi `project_ids` preview; aplikasi dan request terkait dirujuk berdasarkan ID tanpa menyalin entitas. | Grant objek, pagination/cursor, filter, dan izin join harus ditegakkan server. |

Blocker Foundation & Intake: `PRJ-024/R1` pada Dashboard masih contoh presentasi tanpa record project/unit kanonis; tidak dihitung sebagai proyek S11. Rekonsiliasi memerlukan sumber delivery otoritatif pada tahap berikutnya, tanpa memalsukan status Active atau progress.

# 15 — REST API Specification

API served by fullstack Next.js Node Route Handlers in `src/app/api/v1/`. Frontend consumes REST only. This is design-level contract (not generated executable OpenAPI); implement OpenAPI 3.1 and schema validation before coding integrations. Paths below relative to `/api/v1`. `:id` denotes UUID path parameter (Next folder `[id]`). FR references numeric to Tahap 1 v1.1. All endpoints default deny; role and scope according to 06, security 16. No public anonymous business data. Read DTO different per permission. Mutations use explicit commands, not `PATCH status`.

## 1. Conventions

- JSON UTF-8, UTC ISO 8601 instants; local dates `YYYY-MM-DD` and explicit IANA timezone. Integer minutes for estimates/logs, UUID references, human-readable code display. Empty arrays not null; nullable fields explicit. No raw internal model serialization.
- `GET` lists use `limit` default 25 max 100, cursor opaque with stable `(sort,id)`, `q`, whitelisted filters/sort. Time range `[from,to)` with timezone. `next_cursor` null at end. Cursor bound to filter/scope; never count unauthorized objects.
- `POST` create or domain action; `PATCH` only editable draft/allowed metadata; `DELETE` only disposable unsubmitted draft data when no history, prefer archive. `If-Match: "<row_version>"` for mutable existing aggregate commands; response ETag. Missing precondition 428, stale 409 (or 412 consistently; choose 409 with STALE_VERSION). All create/command retries use `Idempotency-Key` actor+route+body hash. Repeat same key/body returns prior result (recheck read authorization); different body 409. No sensitive response retained in key store beyond necessary reference.
- Session cookie Secure HttpOnly SameSite=Lax, CSRF token for unsafe methods and Origin check, no permissive CORS. `Cache-Control: private, no-store` for sensitive responses. Request ID returned, server logs correlation. HTTP errors sanitized.

Success example:
```json
{"data":{"id":"uuid","code":"REQ-2027-001","state":"REVIEW","row_version":4},"meta":{"request_id":"uuid"}}
```
List example:
```json
{"data":[],"meta":{"next_cursor":null,"request_id":"uuid"}}
```
Error example:
```json
{"error":{"code":"LOCK_CONFLICT","message":"Tim masih memiliki unit aktif.","field_errors":{},"details":{"action":"START_UNIT","reason":"ACTIVE_UNIT_LOCK"},"request_id":"uuid"}}
```

| HTTP | Codes/examples |
|---|---|
| 400 | MALFORMED_JSON, INVALID_CURSOR |
| 401 | SESSION_REQUIRED, SESSION_EXPIRED |
| 403 | ACTION_DENIED, CSRF_INVALID (object existence already authorized) |
| 404 | NOT_FOUND (also hidden object) |
| 409 | STALE_VERSION, INVALID_TRANSITION, LOCK_CONFLICT, BASELINE_CHANGED, IDEMPOTENCY_CONFLICT, BLOCKING_ISSUES, APPROVAL_STALE, TRIAL_EXPIRED |
| 422 | VALIDATION_FAILED, CONCEPT_INCOMPLETE, DEPENDENCY_CYCLE, INVALID_CALENDAR |
| 428 | VERSION_REQUIRED |
| 429 | RATE_LIMITED + Retry-After |
| 500/503 | INTERNAL_ERROR, TEMPORARILY_UNAVAILABLE; no stack trace |

## 2. Endpoint inventory

Notation: methods separated by `/`; actions after `/actions/{verb}` are separate POST routes or allowlisted dispatcher with action-specific validation. R read; W write; A approval. Role details in Stage 1 matrix. Every mutating endpoint audit + domain event where applicable.

### Identity, registry and settings

| Method/path | Input / behavior | FR |
|---|---|---|
| POST `/auth/login` | email/password or configured provider; rate limit, rotate session | 01 |
| GET `/auth/me` | user, effective grants, workspace, CSRF token; no secrets | 01,52 |
| POST `/auth/logout` | revoke session, clear cookie | 01 |
| GET/POST `/users`, PATCH `/users/:id` | SA; activate/disable and revoke sessions | 01,02 |
| GET/POST `/branches`, `/departments`, `/teams`, `/skills` | scoped list and admin create; PATCH by id, archive actions | 02 |
| GET/POST `/memberships`, `/role-grants`, `/delegations`, `/routing-rules` | authority/scope interval; revoke actions; no self elevation | 02,52 |
| GET/POST `/applications` | app lifecycle, owners, criticality | 03,57 |
| GET/PATCH `/applications/:id` | authorized DTO, metadata only | 03 |
| GET/POST `/applications/:id/modules`, `/applications/:id/features` | registry; approved scope unaffected | 13 |
| GET `/features/:id` | permitted requirement/history/unit links | 13,14 |
| GET/POST `/calendars` | working calendar definitions | 22 |
| POST `/calendars/:id/versions` | weekday pattern/exceptions; immutable on publish | 22,36 |
| POST `/calendar-preview` | version + handover + duration; dates/deadline | 22,36 |
| GET/POST `/policies`, POST `/policies/:id/versions` | typed draft config, effective date | 58 |
| POST `/policy-versions/:id/actions/publish` | IM approval, snapshot for new unit only | 58 |
| GET/POST `/templates`, `/task-categories` | reusable WBS/test templates; archive | 17,33 |

### Requests and scope

| Method/path | Input / behavior | FR |
|---|---|---|
| GET/POST `/requests` | scope filter; create draft header/origins/items | 04–06 |
| GET/PATCH `/requests/:id` | authorized detail; editable draft/version only | 04–11 |
| POST `/requests/:id/actions/submit` | validate concept, freeze version, route approval | 04–08,12 |
| POST `/requests/:id/actions/claim` | reviewer assignment | 07 |
| POST `/requests/:id/actions/return` | reason and item/field gaps | 08,12 |
| POST `/requests/:id/actions/resubmit` | freeze new version and invalidate stale approvals | 08 |
| POST `/requests/:id/item-decisions` | per item_version_id decisions/reasons/links | 09,10 |
| POST `/requests/:id/actions/withdraw` | eligible items only; committed needs governance | 11 |
| POST `/requests/:id/actions/reconsider` | deferred items review | 09,20 |
| POST `/requests/:id/actions/link` | canonical feature/unit/request, mapping | 10,13 |
| POST `/concept-assessments` | target version, checklist, gaps, score | 12 |
| GET/POST `/projects` | parent, authorized source or internal proposal | 11,19 |
| GET `/projects/:id` | aggregate outcomes and units | 19,49 |
| GET/POST `/projects/:id/units` | delivery unit/release, scope source | 19 |
| GET `/units/:id` | status lifecycle terpisah dari hasil gate Ready for Scheduling, Schedule Commitment, Ready to Start Development; bukti scope/plan/jadwal/lock dan tanggal terpisah | 19–49 |
| GET/POST `/units/:id/scope-versions` | draft version and requirements | 14–15 |
| PATCH `/scope-versions/:id` | draft only; content hash rederived | 14 |
| POST `/scope-versions/:id/actions/submit` | readiness check, approvals created | 15 |
| GET `/approvals` | assigned inbox, exact revision and action | 06,08,15 |
| POST `/approvals/:id/actions/decide` | step, version/hash, approve/return/reject, reason | 06,08,15,23,32,47,58 |

### Technical planning and execution

| Method/path | Input / behavior | FR |
|---|---|---|
| GET/POST `/units/:id/plans` | plan tied scope version, WBS and estimate | 16–18 |
| PATCH `/plans/:id` | draft plan only | 16–18 |
| POST `/plans/:id/actions/apply-template` | template version; copies explicit items | 17 |
| POST `/units/:id/actions/mark-ready` | validasi Ready for Scheduling pada scope/plan versi aktif, commit plan dan transisi READY_BACKLOG; committed schedule/lock claim belum wajib | 18–20 |
| GET `/backlog` | demand/ready menurut gate Ready for Scheduling, missing evidence, aging, reasons, rank; readiness tidak berarti SCHEDULED | 20–21 |
| POST `/units/:id/actions/propose-priority` | rationale, score/urgency | 21 |
| POST `/units/:id/actions/commit-priority` | IM approved priority | 21 |
| POST `/units/:id/schedule-preview` | draft phase dates, capacity warnings, downstream | 22–24 |
| POST `/units/:id/actions/commit-schedule` | Schedule Commitment: IM, preview version, kalender/fase, kapasitas/dependency/konflik, baseline/revision reason; forecast bukan committed | 23–24 |
| GET `/timeline` | period, committed/original/forecast/actual | 23,54 |
| GET `/workload` | per user, skill, reserve/absence, locks | 24,55 |
| POST `/resource-availability` | working dates/absence/reserve | 24 |
| POST `/units/:id/actions/start` | Ready to Start Development: recheck scope/plan aktif, committed schedule, blocker/date policy/availability; atomic lock claim acquisition, never infer lock from status | 25 |
| POST `/units/:id/lock-overrides` | source/target/resource/window/impact; IM approval | 26 |
| GET/POST `/tasks` | scoped list/create draft version linked unit/operation | 27–28 |
| GET/PATCH `/tasks/:id` | current version + history; metadata/assignment guard | 27 |
| POST `/tasks/:id/actions/{start,block,unblock,submit-review,approve,return,reopen,cancel}` | reason, evidence, prerequisites, lock/state | 27–29 |
| POST `/tasks/:id/checklist-results` | checklist id, done flag, actor | 27 |
| POST `/tasks/:id/dependencies` | prerequisite/relationship, cycle check | 28 |
| GET/POST `/work-logs` | actor/task/category/date/minutes; own logs | 30 |
| POST `/work-logs/:id/actions/correct` | immutable correction and reason | 30 |
| GET/POST `/units/:id/decisions`, `/units/:id/risks` | scoped decision/risk log | 31 |

### Quality, trial and closure

| Method/path | Input / behavior | FR |
|---|---|---|
| POST `/units/:id/builds` | build code, environment, scope, commit ref | 35 |
| GET/POST `/units/:id/test-cases` | versioned QA/UAT cases, requirements | 33,37 |
| POST `/units/:id/actions/submit-build` | eligible build, development gate | 33–35 |
| POST `/test-cases/:id/runs` | build, result/evidence; assigned UAT only through trial | 33,35 |
| GET `/units/:id/trial-readiness` | missing cases, access, build, policy/calendar | 34 |
| POST `/units/:id/trials` | snapshot, handover, participants, assigned cases | 36 |
| GET `/trials/:id` | deadline, working days, progress, state, allowed actions | 36–45 |
| POST `/trials/:id/cases/:caseId/results` | assigned case, build/window, result, evidence | 37 |
| GET/POST `/trials/:id/feedback` | current window gate, timely timestamp; late routing | 38–40,45 |
| POST `/feedback/:id/actions/triage` | classification, severity, reason, case/req | 38–40 |
| POST `/feedback/:id/actions/convert` | new linked request/operation, idempotent | 39,49 |
| POST `/feedback/:id/actions/{assign-fix,need-info,respond-info,ready-retest,verify,defer-known-issue}` | evidence/actor/build; scope/approval gate | 40,47 |
| POST `/trials/:id/extensions` | flexible proposal or IT impairment cause; approvals | 42–43 |
| POST `/trials/:id/impairments` | downtime interval, scope, evidence | 43 |
| POST `/trials/:id/retest-windows` | affected cases, deadline, build, authorization | 40 |
| POST `/trials/:id/actions/sign-off` | exact scope/build/result, owner grant | 37,47 |
| GET `/units/:id/closure-readiness` | outcome-specific required gates | 41,45–48 |
| POST `/units/:id/releases` | target environment/build, approval, rollback plan | 46 |
| POST `/releases/:id/actions/{verify,rollback}` | proof and outcome | 46 |
| POST `/units/:id/actions/close` | accepted/without acceptance/known issue, handoff | 48–49 |
| POST `/units/:id/actions/{hold,resume,suspend,replan,cancel}` | reason, authority, handoff, state guards | 48,71–72 |

Trial expiry/reminders are worker commands (no public arbitrary expiry endpoint). Deadline enforcement synchronous for user feedback/results as well; UI countdown not authoritative.

### Change Requests

| Method/path | Input / behavior | FR |
|---|---|---|
| GET/POST `/units/:id/changes` | draft CR classification and proposal | 32,68 |
| GET `/changes/:id` | versioned diff, impact, approvals, disposition | 68–74 |
| POST `/changes/:id/versions` | new proposal revision, base pointers | 68 |
| POST `/changes/:id/actions/submit` | valid material request, trial exception policy | 68,73 |
| POST `/changes/:id/actions/need-revision` | questions, waiting PIC, review date | 71 |
| POST `/changes/:id/impact` | versioned component/task/effort/rework/schedule analysis | 69 |
| POST `/changes/:id/actions/submit-approval` | exact impact/proposal digest and base | 32,69 |
| POST `/changes/:id/actions/apply` | dual approvals, atomic baseline and task changes | 70,73 |
| POST `/changes/:id/actions/{defer,reject,withdraw}` | reason, canonical link, no baseline change | 68 |
| POST `/changes/:id/actions/redesign-decision` | approved cancel+successor/split/revised unit | 72 |
| GET `/changes/:id/schedule-impact` | authorized preview downstream estimates | 73 |

### Operations, reporting and collaboration

| Method/path | Input / behavior | FR |
|---|---|---|
| GET/POST `/operations` | report bug/support/incident, link original release | 49–50 |
| GET `/operations/:id` | severity, work, interruption history | 50 |
| POST `/operations/:id/actions/{triage,queue,start,verify,resolve,close}` | IT severity/authority, reason/evidence | 50 |
| POST `/operations/:id/interruptions` | affected unit/task/person, severity/approval | 51 |
| POST `/interruptions/:id/actions/end` | end, actual logs, forecast impact | 51 |
| GET `/objects/:id/comments`, POST same | visibility + sanitized content | 53 |
| POST `/objects/:id/attachments` | multipart upload or init; quarantine; metadata | 53 |
| GET `/attachments/:id/download` | authorized clean file; short URL or stream | 52–53 |
| GET `/objects/:id/history` | authorized event projection | 59 |
| GET `/notifications`, POST `/notifications/:id/actions/read` | own only | 60 |
| GET `/roadmap` | sanitized published records | 54 |
| POST `/units/:id/actions/publish-roadmap` | explicit allowed summary; withdraw action | 54 |
| GET `/dashboard` | actor workspace and permission-limited KPIs | 54–56 |
| GET `/reports/{demand,delivery,capacity,quality,operations,applications,rework}` | date range, as-of, filters, metric definitions | 55–57,74 |
| GET `/audit` | restricted admin/manager audit projection | 59 |

Advanced P1/P2 contracts to elaborate later: advanced scheduling/scoring FR61, traceability/risk FR62, report export/snapshot FR63, benefits FR64, configurable workflows FR65, integrations FR66, additional team rollout FR67. Core multi-team schema now; no advanced optimizer or external AI dependency.

## 3. Critical payloads and response examples

### Create request draft
```json
{"type":"NEW_APPLICATION","title":"HRIS","application_id":null,"proposed_application_name":"HRIS","requesting_department_id":"uuid","origins":[{"branch_id":"uuid","department_id":"uuid"}],"business_owner_id":"uuid","business_pic_id":"uuid","problem":"Proses manual","objective":"Sentralisasi","desired_date":"2027-02-01","items":[{"client_key":"item-1","title":"Pengajuan cuti","expected_flow":"Karyawan mengajukan, atasan menyetujui","business_rules":"Saldo cukup","expected_output":"Riwayat cuti","acceptance_criteria":["Saldo berubah sesuai approval"],"user_priority":"HIGH"}]}
```
Draft returns IDs, row_version, missing_fields, route preview. Submit accepts expected version and confirmation; freeze both header/items. Per item decision body `decisions:[{item_version_id,decision,reason,canonical_feature_id?,defer_until?}]`; server returns aggregate decision and eligible mappings, not fake global Approved.

### Commit schedule and start
`GET /units/:id` dan `GET /backlog` mengembalikan hasil gate terpisah (`ready_for_scheduling`, `schedule_commitment`, `ready_to_start`) dengan status terpenuhi/belum terpenuhi/belum dapat diverifikasi, missing evidence, dan ID versi scope/plan/schedule yang diperiksa. Nilai hasil gate bukan status lifecycle baru. Readiness backlog tidak memerlukan `schedule_version_id` committed. Preview payload `{plan_version_id, calendar_version_id, proposed_start, allocations:[{user_id,skill_id,local_date,minutes,phase}], phase_overrides:[]}` → dates, overload warnings, predecessor conflicts, downstream forecast, `preview_id`/hash and expiration. Commit `{preview_id,reason,acknowledged_warnings:[]}` checks current inputs, capacity/dependency/conflict decisions and Manager authority; hanya respons commit yang sah menghasilkan versi jadwal committed. Start `{schedule_version_id,plan_version_id}` with If-Match + idempotency rechecks scope/plan, blocker/date policy and availability. Returns lock claims summary and next action; on conflict no partial state. `lock_held` dibaca dari klaim aktif, bukan state unit atau schedule reservation.

### Trial preview and open
```json
{"calendar_version_id":"uuid","handover_at":"2027-01-08T09:00:00+07:00","duration_workdays":14,"approved_start_date":null}
```
For illustrative Mon–Fri 08:00–17:00 without holidays, result `start_date=2027-01-11`, `end_date=2027-01-28`, `deadline_at=2027-01-28T10:00:00Z`, timezone Asia/Jakarta. Open payload includes build_id, scope_version_id, policy_version_id, calendar_version_id, business_pic_id, participant_ids, case assignments, handover evidence, approved override if duration differs. Server recalculates from snapshot, not browser. Closure outcome separate from acceptance and release.

### Feedback
```json
{"feature_id":"uuid","requirement_version_id":"uuid","case_version_id":"uuid","build_id":"uuid","title":"Saldo salah","expected":"Saldo berkurang satu hari","actual":"Saldo tidak berubah","steps":"Ajukan lalu approve","attachment_ids":[]}
```
Server sets received_at, window and actor; client timestamp never controls eligibility. Late ordinary feedback returns 409 TRIAL_EXPIRED plus allowed route `NEW_REQUEST` or `NEW_OPERATION`, context reference usable to prefill with authorization. Do not silently lose submitted text. UI can call conversion/new ticket with same context and idempotency. Timely accepted returns 201 even if expiry job subsequently moves state; expiry review includes it. Retest requires exact case/window/build.

### CR impact and apply
```json
{"cr_version_id":"uuid","base_scope_id":"uuid","base_plan_id":"uuid","components":[{"category":"DATABASE","action":"MODIFY","description":"Ubah skema rule"}],"dispositions":[{"old_task_version_id":"uuid","disposition":"REPLACED","retest_required":true,"invalidated_weight_minutes":2880,"reason":"Konsep lama diganti"}],"estimates":[{"skill":"BE","phase":"DEVELOPMENT","additional_minutes":3360},{"skill":"FE_WEB","phase":"DEVELOPMENT","additional_minutes":1920},{"skill":"BE","phase":"TESTING","additional_minutes":960}],"actual_loss":[{"work_log_id":"uuid","minutes":240,"reason":"Implementasi tidak digunakan"}],"schedule_assumptions":"Kapasitas dan dependency terlampir"}
```
Server validates totals, generates immutable impact revision/digest and proposed scope/plan/schedule. Approval actions include `{step_id,target_version_id,content_hash,decision,reason}`. Apply `{cr_version_id,impact_hash,base_scope_id,base_plan_id}`; transaction creates approved revisions and task mappings, returns new pointers, progress before/after, affected forecast summary. Historical weight != actual lost work. Reject stale base, expired approval, unsafe trial exception; no partial updates.

### Reports contract
`GET /reports/delivery?from=2027-01-01&to=2027-02-01&timezone=Asia/Jakarta&as_of=2027-02-01T00:00:00%2B07:00&team_id=...` returns metrics with `metric_version`, `numerator`, `denominator`, `value` (null if N/A), `unit`, `cohort_definition`, authorized drilldown filters. Separate as-of snapshots from period event counts. Rework returns actual lost minutes, invalidated baseline weights, added estimates, causes, affected units, waiting durations. No count leakage. Large query paginated or job P1.

## 4. Contract validation and rollout

Generate OpenAPI from reviewed runtime schemas or contract-first; validate required fields, formats, enum state and errors, examples. Contract tests for each route, positive/negative grants, same-origin session, concurrent lock/CR/expiry, retry/no duplicates. Consumer tests FE use generated fixtures (not arbitrary dummy JSON). No breaking field rename without version/deprecation. Uploads use multipart or staged private storage token with finalization/scan. External integration service accounts and webhook signing P2; not enable anonymous endpoints. Implement all P0 endpoint operations through acceptance tests, not just CRUD.

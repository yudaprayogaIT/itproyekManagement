# 07 — Functional Requirements

Versi 1.1-draft | 16 Desember 2026

Setiap requirement memiliki ID, prioritas, domain, perilaku dan referensi business rule. Acceptance criteria dengan nomor sama tersedia di dokumen 09. P0 wajib untuk MVP; P1/P2 tidak menjadi launch blocker. Requirement menjelaskan perilaku produk, bukan desain endpoint atau tabel final.


## Access

### FR-01 — Authentication & scoped authorization [P0]

Sistem wajib autentikasi user aktif dan validasi role/action, organisasi, membership, assignment, visibility dan state pada seluruh operasi. Logout/revocation membatalkan akses sesuai session policy. Data private tidak dikirim ke UI.

**Business rules:** BR-ORG-01, BR-RP-02. **Acceptance:** AC-01.

### FR-02 — Organization and delegation [P0]

Kelola cabang, departemen, team, user, skill dan membership; grant role dan delegation dengan scope serta periode. Routing request dapat berbeda menurut asal/jenis. Disabled user tetap tercatat di history.

**Business rules:** BR-ORG-01, BR-ORG-02. **Acceptance:** AC-02.


## Registry

### FR-03 — Application lifecycle [P0]

CRUD aplikasi sesuai permission, nama, owner bisnis/teknis, criticality, lifecycle Proposed/Planned/Development/Active/Maintenance/Retired, scope visibility dan linked project/ticket/release. Retire tidak menghapus histori.

**Business rules:** BR-REQ-01, BR-REQ-08. **Acceptance:** AC-03.


## Request

### FR-04 — Multi-item submission [P0]

Draft request dapat memiliki banyak item, origin cabang lebih dari satu, masalah/tujuan, business PIC/owner, desired date, urgency, concept, attachment. Item berisi title, flow, rules, expected output dan acceptance criteria awal. Validasi saat submit sesuai jenis.

**Business rules:** BR-REQ-01, BR-REQ-02. **Acceptance:** AC-04.

### FR-05 — New application request [P0]

New Application menerima proposed name dan target users tanpa application ID. Existing development memerlukan master valid. IT dapat membuat registry Proposed/Planned sesuai keputusan tanpa duplikasi tak perlu.

**Business rules:** BR-REQ-01. **Acceptance:** AC-05.

### FR-06 — Department routing and approval [P0]

Request resmi mengikuti routing aktif dan chain approval sesuai jenis/asal. Approver melihat versi persis; IT inbox hanya menerima request yang lolos gate bila approval wajib.

**Business rules:** BR-ORG-02, BR-REQ-03. **Acceptance:** AC-06.

### FR-07 — Review and triage [P0]

IT inbox mendukung filters, aging, assignment reviewer, klasifikasi development/quick/maintenance/emergency, urgency user terpisah dari keputusan IT; reject/revision/defer alasan wajib.

**Business rules:** BR-REQ-04, BR-REQ-05. **Acceptance:** AC-07.

### FR-08 — Approval version and revision [P0]

Simpan versi draft/submitted, reviewer feedback, resubmit, diff yang dapat diperiksa. Perubahan material pada approved version menandai approval terdampak obsolete; stale approval ditolak.

**Business rules:** BR-REQ-03, BR-RP-03. **Acceptance:** AC-08.

### FR-09 — Partial item decisions [P0]

Reviewer dapat accept for analysis, reject, revision, defer, link existing per item; aggregate status derived, item status dan reason terpisah. Item diterima boleh diproses mandiri.

**Business rules:** BR-REQ-04, BR-PL-01. **Acceptance:** AC-09.

### FR-10 — Consolidation and linked requests [P0]

Pencarian request/feature serupa, manual duplicate/merge/link canonical, retain original origin dan outcome. Prevent cycle dan duplicate links.

**Business rules:** BR-REQ-06. **Acceptance:** AC-10.

### FR-11 — Withdrawal and internal project [P0]

Requester dapat withdraw item eligible; committed scope melalui cancel/CR. IT dapat create project internal tanpa user request dengan sponsor dan Manager approval.

**Business rules:** BR-REQ-07, BR-REQ-08. **Acceptance:** AC-11.


## Requirement

### FR-12 — Concept readiness assessment [P0]

Checklist readiness wajib berdasarkan jenis pekerjaan, missing items, evidence, N/A reason, review decision. Konsep user menjadi baseline awal; completeness bukan satu-satunya gate.

**Business rules:** BR-SC-01. **Acceptance:** AC-12.

### FR-13 — Module and feature mapping [P0]

Kelola module opsional dan feature registry, mapping request item↔feature, feature version dalam scope unit. Existing feature dapat ditingkatkan pada release lain.

**Business rules:** BR-SC-02. **Acceptance:** AC-13.

### FR-14 — Structured requirements and scope [P0]

Simpan requirement ber-ID, business rules, flow/doc link, acceptance criteria, in/out scope, dependency dan owner; versioning dan komentar. Wajib scope agreement untuk unit standar.

**Business rules:** BR-SC-01, BR-SC-03. **Acceptance:** AC-14.

### FR-15 — Scope sign-off [P0]

Business dan IT approval berbeda, exact version, audit, decline/revision. Start tidak mungkin tanpa scope baseline approved; minor policy tetap scope minimum.

**Business rules:** BR-SC-03, BR-SC-06. **Acceptance:** AC-15.


## Planning

### FR-16 — Technical specification [P0]

Design item per kategori relevan, create/modify/reuse/NA, detail/link, impact, risk, dependency, deliverable dan reviewer. UI menampilkan ringkasan business tanpa detail sensitif.

**Business rules:** BR-SC-04. **Acceptance:** AC-16.

### FR-17 — Work breakdown templates [P0]

Buat task dari template opsional atau manual dengan kategori, skill, assignee, effort, dependency, DoD, checklist dan related feature/requirement. Parent rollup dan shared task tidak double-count.

**Business rules:** BR-SC-05. **Acceptance:** AC-17.

### FR-18 — Effort estimation [P0]

Simpan range estimasi awal, selected baseline effort per leaf task/resource, remaining forecast dan actual terpisah. Rollup feature/unit dengan penjelasan shared task, show FE/BE separately.

**Business rules:** BR-PL-06, BR-PL-09. **Acceptance:** AC-18.

### FR-19 — Projects and delivery units [P0]

Project terkait satu/multiple request dan aplikasi; internal sponsor; unit single atau release phased, mandatory flags, scope/test/schedule/acceptance independent. Parent status derived.

**Business rules:** BR-PL-03, BR-CL-07. **Acceptance:** AC-19.

### FR-20 — Demand and ready backlog [P0]

Backlog views distinct, readiness missing gates, aging, ownership dan filters. Hanya unit yang lulus Ready for Scheduling (scope aktif disetujui, requirement/AC, technical plan/WBS, estimasi FE/BE, PIC dan dependency feasible) masuk ready queue tanpa menunggu committed schedule. Schedule Commitment dan Ready to Start Development tetap gate berikutnya, bukan status lifecycle tambahan.

**Business rules:** BR-PL-01, BR-SC-06. **Acceptance:** AC-20.

### FR-21 — Priority and queue [P0]

Separate urgency user, business priority, IT priority, manual rank dan decision reason. Manager reorder ready queue; dependencies/readiness enforced. User roadmap tidak menjanjikan nomor antrean tetap.

**Business rules:** BR-PL-02. **Acceptance:** AC-21.

### FR-22 — Work calendar [P0]

Admin mengelola weekdays, work hours, holidays, special workday, timezone, version. Hitung workday dan deadline dengan snapshot, tampilkan calendar used.

**Business rules:** BR-TR-01, BR-TR-02, BR-TR-03. **Acceptance:** AC-22.

### FR-23 — Baseline schedule and forecast [P0]

Estimated, committed original/current, forecast, actual per unit/phase; versioned revisions dengan approval/reason. Phase timeline includes internal test, trial dan closure. Gantt manual dasar.

**Business rules:** BR-PL-04, BR-PL-05. **Acceptance:** AC-23.

### FR-24 — Capacity and conflict checks [P0]

Capacity per person/skill, calendar, leave, reserve, planned allocation dan conflict warning. Commit overload butuh Manager decision. Planning tidak otomatis assign overtime.

**Business rules:** BR-PL-06, BR-PL-10. **Acceptance:** AC-24.


## Execution

### FR-25 — Atomic active-unit lock [P0]

Default satu active delivery unit per team, resource assignment conflict enforced pada start unit/task/bulk/API; lock held hingga eligible closure. Permintaan start race atomic.

**Business rules:** BR-LOCK-01, BR-LOCK-02, BR-LOCK-04. **Acceptance:** AC-25.

### FR-26 — Parallel and interruption exceptions [P0]

Manager dapat time-bound override untuk resource tertentu dengan reason, capacity dan impact; emergency lane tidak membuka development baru. Expired override triggers review.

**Business rules:** BR-LOCK-03, BR-OP-03. **Acceptance:** AC-26.

### FR-27 — Task lifecycle and checklist [P0]

Task list/board, assignee, statuses, DoD, checklists, reviewer, dependencies dan work logs. Done/reopen requires evidence/reason; reject invalid transitions.

**Business rules:** BR-SC-05, BR-PL-07. **Acceptance:** AC-27.

### FR-28 — Dependencies and blocked work [P0]

Link dependencies task/unit, cycle detection, blocked reason/waiting party, impact summary and notify. No implicit scope change.

**Business rules:** BR-PL-07. **Acceptance:** AC-28.

### FR-29 — Weighted development progress [P0]

Compute progress from baseline leaf development task weights Done, test/release progress separate, N/A for zero, recompute on approved scope versions; actual effort not progress.

**Business rules:** BR-PL-08. **Acceptance:** AC-29.

### FR-30 — Simple work log [P0]

Manual date, duration, category, linked task/ticket/activity, note dan actor. Validate positive, no overlapping intervals, correction history; totals per person/category.

**Business rules:** BR-PL-09, BR-OP-05. **Acceptance:** AC-30.


## Governance

### FR-31 — Decision and risk log [P0]

Record business/technical decisions, owner, date, affected scope, approver; basic risk/issue impact, probability optional, mitigation, target, status and blocker. Material decisions trigger CR.

**Business rules:** BR-SC-07, BR-RP-03. **Acceptance:** AC-31.

### FR-32 — Change request and impact [P0]

Propose CR linked unit/requirement, impact effort FE/BE, schedule, risk, tests, approve/reject/defer, apply versioned baseline and affected test stale. Full lifecycle and rework requirements FR-68–74 are P0, not optional enhancements.

**Business rules:** BR-SC-07, BR-SC-08. **Acceptance:** AC-32.


## Quality

### FR-33 — Internal test plan and execution [P0]

Developer self/cross/integration test cases, expected/actual, evidence, build, environment, result, tester, defect link. Mandatory case flag and NA reason. No dedicated QA required.

**Business rules:** BR-QA-01, BR-QA-02. **Acceptance:** AC-33.

### FR-34 — Trial readiness gate [P0]

Open trial only with approved scope, mandatory test pass, no blocker, build, access/data, guide, PIC, participants, test plan and dates. Record handover.

**Business rules:** BR-QA-03. **Acceptance:** AC-34.

### FR-35 — Build version and regression [P0]

New build invalidates impacted test result; preserve previous evidence; require retest or documented justified reuse for unaffected cases.

**Business rules:** BR-QA-04. **Acceptance:** AC-35.


## Trial

### FR-36 — Trial creation and policy snapshot [P0]

Default 14 working days, approved override duration, start and deadline, policy/calendar/build snapshot; visible countdown in working days and exact deadline.

**Business rules:** BR-TR-01, BR-TR-02, BR-TR-03. **Acceptance:** AC-36.

### FR-37 — User test cases and acceptance evidence [P0]

Assigned participants execute business cases and record evidence, pass/fail/blocked; Owner signs exact scope/build; early sign-off does not unlock before deadline.

**Business rules:** BR-TR-04, BR-CL-01. **Acceptance:** AC-37.

### FR-38 — Feedback submission and classification [P0]

Feedback links requirement, feature, build, expected/actual, evidence, reproduction, timestamp. IT classifies severity and scope with reason; user sees outcome.

**Business rules:** BR-TR-05, BR-TR-06. **Acceptance:** AC-38.

### FR-39 — Convert new scope to request [P0]

Convert enhancement/new feature feedback into new linked request preserving evidence/origin and appropriate routing; idempotent; no timeline or scope change by conversion.

**Business rules:** BR-SC-08, BR-TR-05. **Acceptance:** AC-39.

### FR-40 — Timely defect and retest [P0]

Confirmed timely blocker keeps closure gate, fix task, build, internal verification and scoped user retest window; original deadline preserved; no full reset by default.

**Business rules:** BR-TR-06, BR-TR-09, BR-TR-11. **Acceptance:** AC-40.

### FR-41 — Strict nonresponse expiry [P0]

At deadline close ordinary feedback, derive outcome; if no timely blocker and handoff safe under approved strict policy, close without acceptance and unlock atomically, no auto production.

**Business rules:** BR-TR-07, BR-CL-03. **Acceptance:** AC-41.

### FR-42 — Flexible extension [P0]

Flexible policy permits approval-based extension with reason, target, cumulative limit if configured and impact. Strict rejects extension solely user inactivity. Preserve original deadline.

**Business rules:** BR-TR-08, BR-RP-04. **Acceptance:** AC-42.

### FR-43 — IT-caused trial impairment [P0]

Record build/access/data unavailable attributable to IT, affected time/cases, approved revised window or safe suspension. Distinguish from user inactivity.

**Business rules:** BR-TR-09. **Acceptance:** AC-43.

### FR-44 — Reminder and escalation [P0]

In-app reminders at configurable working day offsets; owner escalation incomplete cases; event dedupe and delivery status; notifications no implicit extension.

**Business rules:** BR-TR-10. **Acceptance:** AC-44.

### FR-45 — Expiry concurrency and pending triage [P0]

Server-authoritative timestamp and atomic deadline handling. Pending timely feedback enters expired pending triage; overdue escalation; late feedback routes new ticket; recovery catches up missed expiry.

**Business rules:** BR-TR-02, BR-TR-11, BR-CL-05. **Acceptance:** AC-45.


## Delivery

### FR-46 — Release readiness and verification [P0]

Track version/environment, release approval, test evidence, migration/rollback if relevant, execution verification and failure/rollback. Expired UAT never auto production.

**Business rules:** BR-CL-01, BR-CL-04. **Acceptance:** AC-46.

### FR-47 — Acceptance and known issues [P0]

Owner sign-off scope/build, acceptance status distinct, known nonblocking issues require risk approval Owner+Manager and linked maintenance. Blocking cannot normal-close.

**Business rules:** BR-CL-01, BR-CL-02. **Acceptance:** AC-47.

### FR-48 — Closure, suspension and unlock [P0]

Record checklist, dates, outcome, approval, build, release state, handoff and unresolved issues. Close/suspend/cancel and release lock atomic; hold alone retains lock. Replan suspended with new readiness.

**Business rules:** BR-LOCK-04, BR-CL-02, BR-CL-03, BR-CL-05. **Acceptance:** AC-48.

### FR-49 — Post-closure new tickets and parent status [P0]

Late feedback/bug/enhancement becomes linked ticket with original release/application; parent aggregate shows mixed outcomes; no auto reopen.

**Business rules:** BR-CL-06, BR-CL-07. **Acceptance:** AC-49.


## Operations

### FR-50 — Maintenance and incident queue [P0]

Separate operational ticket, severity S1-S4, classification, owner, evidence, target, state, verify/close, linked application. Severity final IT, not requested urgency.

**Business rules:** BR-OP-01, BR-OP-02, BR-OP-06. **Acceptance:** AC-50.

### FR-51 — Interruption tracking [P0]

Emergency starts restore with authorized IT, logs affected resource/task/unit and start/end, effort linked work log, impact and Manager notification/review. Other independent work continues.

**Business rules:** BR-OP-03, BR-OP-04, BR-OP-05. **Acceptance:** AC-51.


## Security

### FR-52 — Visibility and negative access [P0]

Published roadmap summary, private/internal comments, attachments with scoped download, permission enforcement on search/report/notification, stale role revocation, explicit restricted projects. Admin not business approver by default.

**Business rules:** BR-ORG-01, BR-RP-02. **Acceptance:** AC-52.


## Collaboration

### FR-53 — Discussion and attachment [P0]

Thread request/feature/unit/ticket with business-visible vs IT internal, scoped attachment, timestamps, author, edited history, safe upload, link references. No full chat required.

**Business rules:** BR-RP-02, BR-RP-03. **Acceptance:** AC-53.


## Reporting

### FR-54 — User portal and roadmap [P0]

My/department requests, decisions, revision, scope, estimated/committed/forecast dates, published IT roadmap, UAT deadlines, notification actions. Restricted details omitted.

**Business rules:** BR-RP-02, BR-PL-04. **Acceptance:** AC-54.

### FR-55 — IT operational dashboard [P0]

Display inbox aging, demand/ready backlog, active units, lock, next scheduled, overdue, risk/blocked, QA/UAT progress, pending triage, capacity and maintenance severity with drill-down.

**Business rules:** BR-RP-01, BR-PL-08. **Acceptance:** AC-55.

### FR-56 — Management reporting and historical as-of [P0]

Date range/period/as-of and branch/dept/team/app filters; request vs unit distinct, delivery, on-time original/current, lead/cycle time, blocked/waiting, work distribution, outcome; denominator and coverage. Printable summary P0.

**Business rules:** BR-RP-01, BR-PL-04. **Acceptance:** AC-56.

### FR-57 — Application maintenance summary [P0]

Application detail lists linked requests/units/releases, open issues, maintenance ticket count and logged effort by period, owner and criticality. Advanced cost/tech debt analytics P1.

**Business rules:** BR-OP-01, BR-RP-01. **Acceptance:** AC-57.


## Admin

### FR-58 — Policy configuration and versioning [P0]

Settings for approval/routing, active limit, trial length/day type/mode/limits, calendar, reminder, categories, severity and visibility. Version/effective date, validation and authorized approval, active snapshot unchanged.

**Business rules:** BR-RP-04, BR-TR-03. **Acceptance:** AC-58.

### FR-59 — Audit trail and activity history [P0]

Automatic event log on approvals, state, baseline, schedule, role, lock, expiry, worklog corrections, attachment visibility and override; actor/time/reason/reference versions, scoped query, no ordinary delete.

**Business rules:** BR-RP-03, BR-CL-05. **Acceptance:** AC-59.

### FR-60 — Notification center [P0]

In-app notifications with read/unread, event source, recipient permission, safe deep link, retry/dedupe. Business state independent from delivery failure.

**Business rules:** BR-RP-02, BR-TR-10. **Acceptance:** AC-60.


## Planning

### FR-61 — Advanced scoring and scheduling [P1]

Configurable weighted priority, critical path/what-if, advanced workload analytics. Ranking recommendation not automatic approval.

**Business rules:** BR-PL-02, BR-PL-06. **Acceptance:** AC-61.


## Quality

### FR-62 — Advanced traceability and risk [P1]

RTM coverage view requirement→task→test and uncovered requirements, dependency impact and advanced risk register.

**Business rules:** BR-SC-05, BR-QA-02. **Acceptance:** AC-62.


## Reporting

### FR-63 — Formal exports and snapshots [P1]

Immutable approved report snapshot with filter, as-of, definitions and generation actor; export PDF/XLSX restricted scope.

**Business rules:** BR-RP-01, BR-RP-02. **Acceptance:** AC-63.

### FR-64 — Business benefit and maintenance analytics [P1]

Record benefit hypothesis, baseline, target, measured result, method and Owner validation; advanced maintenance/cost/technical debt trends.

**Business rules:** BR-RP-01. **Acceptance:** AC-64.


## Admin

### FR-65 — Advanced workflow and notifications [P1]

Configurable multi-step approval designer with validation; escalation policy and advanced channels as approved. Version chain snapshots.

**Business rules:** BR-RP-04. **Acceptance:** AC-65.


## Integration

### FR-66 — External integration and AI assistance [P2]

Optional GitLab/calendar/email/WhatsApp and AI assisted analysis, WBS, report; human approval remains mandatory; secrets protected. Not required P0.

**Business rules:** BR-RP-02, BR-RP-04. **Acceptance:** AC-66.


## Expansion

### FR-67 — Additional IT teams [P2]

Extend ERP/Hardware workflows and team-specific capacity/locks, optional asset/helpdesk integration subject to new scope. Shared resource conflicts still checked.

**Business rules:** BR-ORG-01, BR-LOCK-01. **Acceptance:** AC-67.


## Governance & rework — v1.1 additions (P0)

### FR-68 — Change classification and versioned proposal [P0]

Capture CR origin/cause, scope and acceptance criteria diff, affected unit and baseline version, evidence, revision workflow and business/technical classification. Bug and clarification follow existing lanes; material changes cannot mutate committed scope directly.

**Business rules:** BR-SC-09, BR-SC-10, BR-SC-20. **Acceptance:** AC-68.

### FR-69 — Detailed impact and task disposition [P0]

Record affected requirements/components/tasks, primary disposition and retest flag, new/rework/remaining estimates by individual/skill and phase, actual impact if known, alternatives, dependencies, risk and test/release impact. Require complete or explicitly unknown values; no forced zero. Preserve task links and existing history.

**Business rules:** BR-SC-11, BR-SC-16, BR-SC-17. **Acceptance:** AC-69.

### FR-70 — Atomic CR apply and rework-aware progress [P0]

Apply only current approved CR version with both authorities; atomically version baseline, WBS, disposition, invalidate affected tests and acceptance and persist approved schedule changes plus durable forecast event. Recompute development progress and preserve historical as-of; stale/concurrent proposals fail safely; no duplicate apply.

**Business rules:** BR-SC-12, BR-SC-16, BR-SC-17, BR-SC-18, BR-PL-08. **Acceptance:** AC-70.

### FR-71 — Waiting for revised concept and suspension [P0]

Block only affected tasks, allow independent baseline work, capture waiting party and work calendar review deadline, Manager hold/resume/suspend; preserve lock until approved safe release. Replan with readiness, current queue and new scheduling/lock; no auto-preemption.

**Business rules:** BR-SC-13, BR-SC-14, BR-LOCK-04. **Acceptance:** AC-71.

### FR-72 — Total redesign decision and successor link [P0]

Capture alternatives and Owner+Manager decision for revised unit, separate release or cancellation and successor; preserve abandoned work, actuals, scope history, risks and origin links. Successor follows independent DoR/schedule/lock.

**Business rules:** BR-SC-15, BR-CL-07, BR-LOCK-01. **Acceptance:** AC-72.

### FR-73 — Portfolio schedule impact and trial change handling [P0]

Preview impact per developer, unit, calendar/dependency, trial and regression. Update forecast separately from committed revisions; notify authorized stakeholders. During trial default convert new scope to request; exception supersedes affected trial with approved new baseline and retest plan, preserves timely defects and does not bypass acceptance.

**Business rules:** BR-SC-19, BR-SC-20, BR-SC-08, BR-PL-04, BR-TR-06. **Acceptance:** AC-73.

### FR-74 — Scope change and rework reporting [P0]

Report CR cohort/status/cause and scope version, estimated delta and removed weights, actual rework/discarded effort attributed to unique logs, unknown coverage, waiting duration, affected units and forecast vs baseline. Apply as-of and role visibility; disallow duplicate allocation and distinguish overlapping categories.

**Business rules:** BR-RP-05, BR-SC-17, BR-SC-18, BR-SC-19. **Acceptance:** AC-74.

## Delivery acceptance

Setiap FR P0 wajib memiliki test pass, permission negative case bila berlaku, audit event untuk tindakan kritis, dan bukti review. P0 dapat diimplementasikan per increment pada Scope, namun release publik tidak boleh melewati gate P0 yang relevan.

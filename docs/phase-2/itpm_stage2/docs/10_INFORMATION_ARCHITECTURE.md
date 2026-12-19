# 10 — Information Architecture

## 1. Navigasi berdasarkan peran

Satu shell aplikasi dengan pilihan workspace berdasarkan grant, bukan tiga aplikasi UI yang berbeda. Role OU/RQ/BO/BP/DV/IL/IM/EX/SA mengikuti dokumen 06 Tahap 1. Menu hilang jika tidak memiliki permission, tetapi server tetap memeriksa setiap objek. Admin bukan approver otomatis. User hanya melihat summary publik atau scope yang sah. URL ID tidak memberi hak akses.

| Grup | Menu utama | Role dominan |
|---|---|---|
| Workspace | Dashboard, My Work, Notifications | Semua sesuai scope |
| Permintaan | My Requests, New Request, Department Requests, My Approvals | RQ/BO/BP; OU hanya record origin yang diizinkan |
| Demand | Request Inbox, Demand Backlog, Ready Backlog | IL/IM, DV terdelegasi |
| Delivery | Projects, Task Board, Timeline, Workload | DV/IL/IM |
| Quality | Testing & Trial, My UAT, Feedback | DV/IL/BP/BO |
| Operations | Maintenance & Incidents | DV/IL/IM, reporter sesuai scope |
| Portfolio | IT Roadmap, Executive Dashboard, Reports | Published untuk semua; detail IM/EX sesuai scope |
| Registry | Applications | IT dan authorized summary |
| Settings | Organization, Access, Calendar, Policies, Templates, Audit | SA/IM sesuai grant |

Menu Change Request, milestone, technical design, requirement dan release tidak wajib berdiri sendiri; tampil sebagai tab project. Antrean global CR dapat diakses melalui filter My Approvals dan dashboard. Tidak menampilkan 16 modul sebagai 16 menu pada user bisnis.

## 2. Sitemap dan page registry

Route group Next.js tidak mengubah public path. Query params untuk filter, tab, date range dan view; bookmark harus bisa dipakai ulang. Detail memakai UUID; nomor readable ditampilkan sebagai identitas bisnis.

| ID | Route frontend | Isi dan tindakan utama | FR |
|---|---|---|---|
| S01 | `/login` | Login, session error, redirect aman | 01 |
| S02 | `/dashboard` | Widget role-aware, active unit, pending actions, summary | 54–57,74 |
| S03 | `/my-work` | Task assigned, review, UAT, approval, notifications | 27,37,60 |
| S04 | `/requests` | My/department requests, filters, aggregate decision & delivery | 04–11,54 |
| S05 | `/requests/new` | Header, origins, multi-item editor, draft/submit | 04–06 |
| S06 | `/requests/[id]` | Overview, Items, Concept, Approval, Related Delivery, Discussion, History | 07–15,53 |
| S07 | `/it/requests` | Review inbox, assign, per item decision, merge/link | 07–11 |
| S08 | `/it/backlog` | Demand / Ready tabs; readiness, priority, aging, planning | 20–24 |
| S09 | `/applications` | Registry, criticality, owner, maintenance summary | 03,57 |
| S10 | `/applications/[id]` | Overview, modules/features, projects, releases, operations | 03,13,49,57 |
| S11 | `/projects` | Parent projects, units, summary outcomes, filtering | 19,49,55 |
| S12 | `/projects/new` | From accepted request or internal approved proposal | 11,19 |
| S13 | `/projects/[id]` | Parent summary, releases, related requests, aggregate delivery | 19,49 |
| S14 | `/projects/[id]/units/[unitId]` | Overview, Scope, Features, Technical, Tasks, Timeline, Quality, Changes, Release, History | 14–49,68–73 |
| S15 | `/features/[id]` | Registry context, version history, unit-specific scope, requirements, tests | 13–17,62 |
| S16 | `/tasks` | My tasks/board, filter unit/category/assignee, authorized operations | 27–30 |
| S17 | `/tasks/[id]` | Deliverable, checklist, links, review, work log, blocker | 27–30 |
| S18 | `/timeline` | Gantt planned/committed/forecast/actual, phase rows, dependencies | 22–26,73 |
| S19 | `/workload` | Capacity FE/BE, reserve, absence, locks, overload warning | 24–26,30,51 |
| S20 | `/changes/[id]` | Proposal diff, technical impact, dispositions, schedule, approvals, apply | 32,68–74 |
| S21 | `/quality` | Internal tests and trials assigned, pending triage, expiring trials | 33–45 |
| S22 | `/trials/[id]` | Trial day count, dates, evidence, cases, feedback, signoff | 36–48 |
| S23 | `/trials/[id]/feedback/[feedbackId]` | Reproduction, classification, fix, retest, convert | 38–40,45 |
| S24 | `/operations` | Maintenance queue, emergency lane, aging, severity | 49–51 |
| S25 | `/operations/[id]` | Incident timeline, task/log, interruption, verify & close | 50–51 |
| S26 | `/roadmap` | Sanitized published project/release summary, dates certainty | 52,54 |
| S27 | `/reports` | Period, dimensions, as-of, metrics, drilldown | 55–57,63–64,74 |
| S28 | `/approvals` | Inbox exact version, approve/return/reject, no self-grant | 06,08,15,23,32,47 |
| S29 | `/notifications` | Read/unread and authorized deep links | 44,60 |
| S30 | `/settings/organization` | Branch, department, team, membership, skill, delegation | 02 |
| S31 | `/settings/access` | User, roles, grants, scope | 01,52 |
| S32 | `/settings/calendars` | Weekday/hours, exception, snapshot preview | 22,36 |
| S33 | `/settings/policies` | Draft/effective policy versions, strict/flexible, override | 58 |
| S34 | `/settings/templates` | Technical work/test templates and categories | 17,33 |
| S35 | `/settings/audit` | Authorized audit search, read-only, masked details | 59 |

All listed pages P0 except advanced scoring/traceability/snapshots/automation from FR61–67. Page IDs are design references, not database IDs.

## 3. Common interaction flows

### Requester
1. New request → choose type: existing application or new application (proposed name, not force registry creation); add origin branches and business PIC. Header concept and per-item requirements mandatory at submit according to policy. Save incomplete draft; validation lists missing fields. Submit shows exact route/approver.
2. Request detail shows administrative state, item decisions and delivery as three separate lines. Item review summary includes reasons, defer dates, linked canonical feature. Revision creates new version. For partial approval, approved items can proceed while others await revision.
3. Related delivery shows feature/module summary, effort category, schedule certainty, UAT status, public blockers. Technical details not exposed.
4. My UAT: handover build, deadline/working days, assigned cases, expected and actual, pass/fail, evidence. Feedback can be saved only within authorized window; late flow pre-fills new ticket. Signoff early does not close trial by default.

### IT reviewer / developers
1. Inbox → claim → review each item, checklist concept readiness, duplicate/link, return or accept for analysis. Convert accepted items to unit/feature mapping. Scope draft displays in/out, requirements and acceptance; request business/IT signoff.
2. Technical planning: template optional, create/modify/reuse/N/A, task estimates in minutes/hours per FE/BE, category, dependencies; compare shared tasks counted once. Mark ready hanya setelah gate Ready for Scheduling lulus; committed schedule belum wajib untuk Ready Backlog.
3. Schedule proposal includes phase timeline and individual capacity, predecessor closure, baseline vs forecast. Schedule Commitment memeriksa kalender/fase, kapasitas, dependency, konflik dan approval Manager; forecast tidak menjadi committed. Ready to Start Development memeriksa ulang scope/plan, committed schedule, blocker, tanggal dan resource. Start unit memperoleh lock claim secara atomik melalui server. My Work separates current unit work, review, operations, planning.
4. Testing: record build and test runs, stale results indicator. Open trial via readiness dialog with date calculator preview from server. During trial only current scope fixes and allowed operations; CR exceptions require approval. Close via checklist, not edit status dropdown.
5. CR wizard: proposal and version → impacted requirement/task/technical components → FE/BE remaining and rework → schedule preview → approvals exact revision → apply. Waiting for concept shows review deadline; suspension requires safe handoff. Task history preserved.

### Manager / executive
Portfolio list defaults active units plus backlog. Filters by team, app, branch, department, period, status/outcome, risk. Executive sees sanitized aggregated data; Manager can drill into assigned teams. Distinguish count of parent projects vs units, current backlog snapshot vs submitted-in-period. Show warning when data incomplete; no false 0.

## 4. Navigation edge cases

Deep link from notification → permission recheck → 404 generic for inaccessible object. Draft unsaved prompt; stale version modal displays changed version and refresh action (never overwrite blindly). Blocked start dialog explains reason and authorized next step; avoid exposing unrelated restricted unit names. Use route breadcrumbs and parent/unit selector; return to originating filter after action. All lists paginated; mobile cards collapse columns, detail tabs scroll, calendar has list alternative. Published roadmap independent sanitized projection, not frontend filtering restricted project objects.

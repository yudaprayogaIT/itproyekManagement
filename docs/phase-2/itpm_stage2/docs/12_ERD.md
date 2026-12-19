# 12 — Entity Relationship Design

Relational PostgreSQL, single organization with scoped branches/departments/teams. UUID internal ID, human-readable code separate. All approved artifacts and historical events immutable. A project is a parent container; a delivery unit is the independently accepted release or entire small project. Lock belongs to unit, not parent. Feature registry is living product inventory, not historical approved scope.

## 1. Organization and intake

```mermaid
erDiagram
 USERS ||--o{ MEMBERSHIPS : holds
 TEAMS ||--o{ MEMBERSHIPS : contains
 DEPARTMENTS ||--o{ MEMBERSHIPS : scopes
 BRANCHES ||--o{ MEMBERSHIPS : scopes
 USERS ||--o{ ROLE_GRANTS : receives
 ROLES ||--o{ ROLE_GRANTS : grants
 DEPARTMENTS ||--o{ REQUESTS : submits
 REQUESTS ||--o{ REQUEST_ORIGINS : aggregates
 REQUESTS ||--o{ REQUEST_VERSIONS : snapshots
 REQUESTS ||--o{ REQUEST_ITEMS : contains
 REQUEST_ITEMS ||--o{ REQUEST_ITEM_VERSIONS : snapshots
 REQUEST_ITEM_VERSIONS ||--o{ ITEM_REVIEWS : reviewed
 APPLICATIONS ||--o{ APPLICATION_MODULES : contains
 APPLICATIONS ||--o{ FEATURES : owns
 APPLICATION_MODULES o|--o{ FEATURES : groups
 REQUEST_ITEMS ||--o{ REQUEST_ITEM_FEATURES : maps
 FEATURES ||--o{ REQUEST_ITEM_FEATURES : solves
```

Request header mutable projection with current version; submitted versions immutable. Request item stable ID + versioned content. Decisions bind exact item version. Origin mappings many branches and departments. Existing app optional if new application requested. Duplicate and canonical links separate from rejection; decision and delivery summaries derived, not coupled.

## 2. Delivery and scope

```mermaid
erDiagram
 APPLICATIONS ||--o{ PROJECTS : primary_app
 PROJECTS ||--|{ DELIVERY_UNITS : releases
 PROJECTS ||--o{ PROJECT_REQUESTS : links
 REQUESTS ||--o{ PROJECT_REQUESTS : relates
 TEAMS ||--o{ DELIVERY_UNITS : responsible
 DELIVERY_UNITS ||--o{ UNIT_MEMBERS : assigns
 DELIVERY_UNITS ||--o{ SCOPE_VERSIONS : baselines
 SCOPE_VERSIONS ||--o{ SCOPE_FEATURES : freezes
 FEATURES ||--o{ SCOPE_FEATURES : included
 SCOPE_FEATURES ||--o{ REQUIREMENT_VERSIONS : defines
 SCOPE_VERSIONS ||--o{ TECH_SPEC_ITEMS : designs
 DELIVERY_UNITS ||--o{ TASKS : owns
 TASKS ||--o{ TASK_VERSIONS : versions
 SCOPE_VERSIONS ||--o{ BASELINE_TASKS : includes
 TASK_VERSIONS ||--o{ BASELINE_TASKS : weights
 TASKS ||--o{ TASK_REQUIREMENT_LINKS : fulfills
 REQUIREMENT_VERSIONS ||--o{ TASK_REQUIREMENT_LINKS : linked
 TASKS ||--o{ WORK_LOGS : records
```

Scope signoff binds scope version; technical plan may be refined while scope frozen. Implementation baseline commits a WBS membership/weights snapshot together with approved scope (baseline_tasks carries plan revision, not silently overwrite scope membership). A scope version can have multiple approved WBS versions without material functional changes, but any material change uses CR. Scope features can have multiple requirements; stable requirement key and immutable version IDs. Task can support multiple features/requirements; count once by task version in baseline. Shared work without one feature needs reason; parent task container excluded from effort and progress. Work logs link actual task version so rework can be attributed accurately.

## 3. Planning, capacity and lock

```mermaid
erDiagram
 WORK_CALENDARS ||--o{ CALENDAR_VERSIONS : versions
 CALENDAR_VERSIONS ||--o{ CALENDAR_DAYS : resolves
 DELIVERY_UNITS ||--o{ SCHEDULE_VERSIONS : schedules
 SCHEDULE_VERSIONS ||--o{ SCHEDULE_PHASES : phases
 CALENDAR_VERSIONS ||--o{ SCHEDULE_VERSIONS : dates
 USERS ||--o{ RESOURCE_AVAILABILITY : time
 SCHEDULE_VERSIONS ||--o{ RESOURCE_ALLOCATIONS : allocates
 USERS ||--o{ RESOURCE_ALLOCATIONS : assigned
 DELIVERY_UNITS ||--o{ LOCK_CLAIMS : locks
 DELIVERY_UNITS ||--o{ LOCK_OVERRIDES : exceptions
 DELIVERY_UNITS ||--o{ HOLD_EPISODES : holds
 DELIVERY_UNITS ||--o{ UNIT_DEPENDENCIES : predecessor
```

Normal lock claims uniquely cover team and allocated person. Claims immutable except released_at transition; separate override grants allow audited overlapping activity only for specified resource/time/unit and not release original lock. Lock scope team plus individuals, including shared cross-team assignments. Ready for Scheduling membaca scope/plan versi aktif tanpa memerlukan SCHEDULE_VERSIONS committed. Schedule Commitment memvalidasi kalender/fase, kapasitas, dependency, konflik, dan approval Manager sebelum menyimpan baseline committed. Lock reservation actual on start setelah Ready to Start Development divalidasi; schedule reservations planning only. Tidak adanya LOCK_CLAIMS berarti lock belum terbukti meski status unit terlihat aktif. Dependency cycles checked transactionally; resource sequence dependency distinct from functional dependency. Forecast events retain history; committed and original schedule immutable.

## 4. Testing / trial / release

```mermaid
erDiagram
 DELIVERY_UNITS ||--o{ BUILDS : candidate
 DELIVERY_UNITS ||--o{ TEST_CASE_VERSIONS : test_plan
 TEST_CASE_VERSIONS ||--o{ TEST_RUNS : executed
 BUILDS ||--o{ TEST_RUNS : against
 DELIVERY_UNITS ||--o{ TRIAL_SESSIONS : handover
 TRIAL_SESSIONS ||--o{ TRIAL_WINDOWS : revisions
 TRIAL_SESSIONS ||--o{ TRIAL_PARTICIPANTS : includes
 TRIAL_SESSIONS ||--o{ TRIAL_CASES : assigns
 TEST_CASE_VERSIONS ||--o{ TRIAL_CASES : snapshots
 TRIAL_CASES ||--o{ TEST_RUNS : evidence
 TRIAL_SESSIONS ||--o{ TRIAL_FEEDBACK : receives
 TRIAL_FEEDBACK ||--o{ FEEDBACK_EVENTS : history
 TRIAL_FEEDBACK ||--o{ FEEDBACK_TASKS : fixes
 TASKS ||--o{ FEEDBACK_TASKS : linked
 DELIVERY_UNITS ||--o{ ACCEPTANCES : signs
 DELIVERY_UNITS ||--o{ RELEASES : deploys
 BUILDS ||--o{ RELEASES : version
 DELIVERY_UNITS ||--o{ UNIT_CLOSURES : outcome
```

Trial session immutable policy snapshot and revision history, participant/case assignment. Retest windows have scope and build. Expired ordinary feedback routed to new ticket; timely original remains. Test results bound to build/scope/case and stale flags determined by invalidation records; N/A not pass. Acceptance, release and closure separate. One terminal closure record per unit; suspension not terminal closure. Parent status derived from mandatory units and outcome. Known issues require approval and follow-up ticket.

## 5. Change control and operations

```mermaid
erDiagram
 DELIVERY_UNITS ||--o{ CHANGE_REQUESTS : requests
 CHANGE_REQUESTS ||--o{ CR_VERSIONS : proposal
 CR_VERSIONS ||--o{ CR_IMPACTS : assesses
 CR_VERSIONS ||--o{ CR_TASK_DISPOSITIONS : changes
 TASK_VERSIONS ||--o{ CR_TASK_DISPOSITIONS : affected
 CR_VERSIONS ||--o{ REWORK_ATTRIBUTIONS : causes
 WORK_LOGS ||--o{ REWORK_ATTRIBUTIONS : references
 CR_VERSIONS ||--o{ CR_SCHEDULE_IMPACTS : forecasts
 DELIVERY_UNITS ||--o{ CR_SCHEDULE_IMPACTS : affected
 APPLICATIONS ||--o{ OPERATION_TICKETS : incidents
 OPERATION_TICKETS ||--o{ INTERRUPTIONS : interrupts
 DELIVERY_UNITS ||--o{ INTERRUPTIONS : impacted
 USERS ||--o{ INTERRUPTIONS : resource
```

CR proposal/impact revision frozen together at approval; apply checks current scope/WBS/plan revisions, approval actors and impact freshness. Atomic apply creates new scope/plan revisions, replacement tasks, invalidation events, schedule forecast and audit; no delete old data. Successor link for redesign and cancellation, preserve actual work. Work log attribution <= actual minutes across approved loss allocations; do not count actual loss twice. Interruption time interval and actual effort differ; log separately, link same work log once.

## 6. Cross-cutting

Approval targets use typed registry (target type + object FK via registry) with immutable content digest and step decisions. Comments, attachments and access grants reference object registry rather than unconstrained polymorphic ID; typed object entry created atomically with domain row, validate type and visibility. Audit and domain events append-only, transactional outbox for jobs. Use projection tables/cache only for derived metrics; source events remain authoritative. Report snapshots P1. See 13 for table fields and constraints.

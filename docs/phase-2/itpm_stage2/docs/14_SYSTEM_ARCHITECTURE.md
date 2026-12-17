# 14 — System Architecture

## 1. Architecture decision

ADR-02 (Tahap 4D.0, approved): one fullstack Next.js App Router application at the repository root, using a modular monolith. This supersedes ADR-01's two independent Next.js applications. Existing UI remains in the same application as future REST Route Handlers. PostgreSQL and Prisma remain planned for persistence. The current stage migrates structure only; no production API or database has been implemented.

| Component | Choice | Responsibility |
|---|---|---|
| Application | Next.js, TypeScript, App Router | UI and HTTP entry points in one deployable |
| UI | Tailwind, shadcn/ui, TanStack Query | Pages, reusable components, REST clients |
| REST API | Route Handlers under `/api/v1` | Versioned HTTP interface for web, mobile, and external integrations |
| Domain | `src/server/modules/` | Business logic and workflow validation |
| Database | PostgreSQL, Prisma in `prisma/` | Persistence, schema, migrations |
| Security | `src/server/security/` | Identity, session, authorization |
| Background jobs | Separate Node worker when required | Durable outbox processing; no timers in Route Handlers |

Business logic must stay out of Route Handlers. Client components must not import server-only modules or access PostgreSQL directly. `src/lib/data-access.ts` remains the UI data boundary; development fixtures are available only in development, and future backend data flows through `/api/v1`. Public API contracts must remain usable by other clients.

## 2. Deployment topology

```mermaid
flowchart LR
 B[Browser and external API clients] -->|HTTPS| N[Nginx]
 N --> A[Fullstack Next.js :3000]
 A -->|server-only| P[(PostgreSQL)]
 A -->|server-only| S[(Private storage)]
 W[Node worker when implemented] --> P
 W --> S
```

One Next.js build and deployment serves UI, assets, and `/api/v1`. Nginx preserves the API prefix and same-origin cookies. Route Handlers authenticate and validate requests, then call server modules. Production session and authorization are implemented in the server; the existing preview session is development-only. A worker can run as a separate process from the same codebase when needed.

## 3. Repository layout

```text
itpm/
├── src/
│   ├── app/                 # UI routes and future api/v1 Route Handlers
│   ├── components/
│   ├── features/
│   ├── config/
│   ├── types/
│   ├── lib/                 # UI data access boundary
│   └── server/              # future modules, database, security
├── public/
├── data_dummy/              # development-only fixtures
├── prisma/                  # future schema and migrations
├── contracts/
├── deployments/
├── docs/
├── design/
├── package.json
├── package-lock.json
├── next.config.ts
└── tsconfig.json
```

Only currently needed directories exist. Install dependencies once at the root. `contracts/` is the versioned interface artifact; client DTOs can be generated from OpenAPI. Worker modules must remain framework-independent and receive actor/context explicitly. API versioning and backward compatibility remain required for mobile and external integrations.

## 4. Backend module pattern

```text
src/server/modules/trial/
  domain/          # state, deadline rules, invariants (pure)
  application/     # openTrial, submitFeedback, expireTrial, extendTrial
  infrastructure/  # repository, SQL locking, mapper
  contracts/       # validation schemas, DTOs
  index.ts         # public interface
```

Avoid excessive layers for simple CRUD; domain commands enforce rules where needed. Route handler: authenticate → parse/validate payload → authorize action and scope in service → transactional command/query → safe DTO → response. Never directly update state with generic PATCH. Application services orchestrate other modules via typed interfaces; repositories accept transaction context. Authorization inside service as well as route to protect worker/admin calls. Module dependency: identity and core independent; demand/registry → scope/delivery → planning/tasks → quality/trial/changes/operations → reporting. Approval common domain uses typed target validators not circular imports. Worker invokes same command service with restricted system identity. Audit transactional before commit; network effects after commit.

## 5. Critical command algorithms

### Start delivery unit (FR25/26)

1. Authenticate, check grant, idempotency, lock unit row and resource guard rows in deterministic order. Verify scheduled state, exact approved plan and readiness, schedule/availability, no dependency blocker.
2. Check team AND all allocated people. Normal path creates unique active claim per resource; existing claim requires valid Manager override for target resource/window; no silent lock release. If target uses partial override, create override usage records. Verify no prohibited duplicate use.
3. Write unit state DEVELOPMENT, actual start, claims, event/audit and outbox in same transaction. On conflict return 409 LOCK_CONFLICT with authorized reason; concurrent start cannot both succeed normally. Task start repeats guard. Close/suspend/cancel safely releases claims/override uses transactionally. If shared source lock closes while authorized target active, re-evaluate/transfer claim atomically; no unlocked window.

### Trial date, expiry and feedback (FR36–45)

Calendar snapshot from DB; local dates resolve working days and closing hours, next working day after complete handover by default. Use timezone-aware date library or Temporal polyfill with tested DST behavior. Deadline computed once and persisted. Preview same pure calculator as commit; changes through approved revision. Worker schedules reminder and expiry dedupe keys by trial/window/version. Ordinary feedback obtains unit/trial row locks and authoritative DB time after lock acquisition, accepts <= deadline, otherwise routes to new ticket. At exact deadline expiry not allowed until time > deadline. Expiry worker locks same rows, checks current window and due time, skips stale jobs. Timely pending triage means EXPIRED_PENDING_TRIAGE and no new ordinary feedback. Blockers fix/retest; strict nonresponse closure only if policy pre-authorized and safety/handoff gates met; no acceptance or release fabricated. Flexible extension approved before expiry; IT-caused impairment handled separately. Worker catch-up scans open sessions even if scheduled job missing, with idempotent operations and bounded batches. Job no longer current = noop with audit/metric.

### CR apply (FR68–73)

Proposal/impact bound to exact scope/plan/schedule/build context and content hash. Both approvals on same revision. Reanalysis on changed base or material impact. In transaction lock unit/CR, check latest pointers/version, validate dispositions and new plan membership, calculate affected gate invalidation, apply new scope/plan versions and approved schedule revision, preserve old history; create replacement task IDs, attribution events and forecast impacts. Affected accepted trial may become SUPERSEDED only via exceptional approved CR. Unaffected work retained with explicit mapping. Commit CR apply record + outbox. Retry returns same result; stale returns 409. Do not perform migration/deployment as part of CR transaction. Total redesign cancellation + successor explicit governance command. Suspended units need new ready gate/schedule/lock.

### Maintenance and interruptions

Severity IT-assigned. S1 immediate restoration with logged actor/reason/resource; S2 approved if interrupts; S3/S4 queue. Track interruption interval, linked actual work and affected task. Do not replace entire unit phase with incident status. Recompute forecast using remaining effort/capacity/dependencies; Manager commits revisions separately. Continue unaffected work. Repeated closed incident creates new linked ticket.

## 6. Worker and reliability

Durable `outbox_jobs`: claim eligible rows via transaction + `FOR UPDATE SKIP LOCKED`, assign lease expiry, commit; process job through idempotent service; mark completed after effect. Recover expired leases; bounded exponential retry with jitter, dead-letter + alert, replay authorized. At-least-once delivery not exactly once; dedupe per business action and notification recipient. No long transaction during network send; external delivery may duplicate if provider lacks idempotency, record status and reconcile. Poll 30–60s proposed, deadline authority never polling time. Scheduler heartbeat and job lag metrics. When implemented, a separate worker process uses the same codebase and restricted database permissions; system grants only approved actions and never broad user impersonation.

## 7. Dev and deployment

Local example: run `npm ci` and `npm run dev` once at the repository root on port 3000. The same Next.js process serves UI and future `/api/v1` Route Handlers. When implemented, PostgreSQL and private storage can run in Compose; the worker uses a separate process. Runtime secrets such as `DATABASE_URL`, `APP_ORIGIN`, `SESSION_*`, and storage credentials never use `NEXT_PUBLIC_`. Use separate dev, staging, and production data and keys.

CI: lint, typecheck, domain tests, API contract validation, PostgreSQL integration tests, and browser smoke tests as implemented; build one Next.js application image. Run reviewed migrations once, preserve schema compatibility, and deploy the worker from the same release when required. Provide health checks, redacted structured logs, and monitoring for DB, API, and job lag.

## 8. Implementation exclusions and decisions

No microservices, Redis required, direct FE DB calls, Next Server Actions for domain logic, public MinIO bucket, arbitrary workflow engine, scheduler in browser or request handler. Provisional: auth/SSO provider, exact framework versions, physical infrastructure, storage product and retention, SMTP integration, actual calendar and SLO. This remains the technical architecture; production API, database, worker, and deployment are future implementation scope.

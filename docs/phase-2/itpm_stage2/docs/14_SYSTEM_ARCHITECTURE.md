# 14 — System Architecture

## 1. Architecture decision

ADR-01 accepted by user: two independent Next.js applications, folder `frontend/` and `backend/` in one Git repository (pattern like salesapp/salesbackend). No Golang, Laravel, or separate NestJS service. Both TypeScript + App Router. Frontend owns UI, backend owns all domain operations and database. Modular monolith inside backend, independent deployable frontend. Worker is separate Node.js process within backend codebase, not a third product/app. Proposed standalone internal website; integration via versioned REST API.

| Component | Proposed choice | Reason |
|---|---|---|
| Frontend | Next.js, TypeScript, Tailwind, shadcn/ui | UI, routing, SSR where useful |
| API | Next.js Route Handlers, Node runtime | HTTP/JSON, independent server |
| Validation | Zod | runtime DTO validation, infer types |
| Data | PostgreSQL + Prisma | relational integrity, transactions, migration history |
| Storage | MinIO/S3-compatible private storage | attachments, separation from DB |
| Jobs | PostgreSQL durable outbox + Node worker | avoid mandatory Redis for small team; deadline processing reliable |
| Authentication | Backend opaque session + secure cookie, local accounts pilot; SSO adapter later | revoke sessions, enforce scope centrally |
| Frontend data | TanStack Query; generated API types | cache/error state and contract alignment |
| Testing | Vitest, Playwright, real PostgreSQL integration | test business rules and concurrency |
| Hosting | Docker Compose, Nginx, Linux, GitLab pipeline | simple independent deploy and backup |

Do not pin guessed 'latest' versions. At implementation choose supported stable Next.js/Node/PostgreSQL/Prisma combination, record versions in lockfiles, verify security support and compatibility. Do not assume Next.js serverless runtime guarantees background jobs or persistent process after response. Use self-hosted Node server and independent worker. Reference official docs: https://nextjs.org/docs/app/getting-started/route-handlers ; https://nextjs.org/docs/app/guides/backend-for-frontend ; https://nextjs.org/docs/app/guides/self-hosting ; https://nextjs.org/docs/app/guides/authentication . Prisma transaction API version-specific: https://www.prisma.io/docs/orm/fundamentals/transactions .

## 2. Deployment topology

```mermaid
flowchart LR
 B[Browser] -->|HTTPS| N[Nginx: same public origin]
 N -->|UI and assets| F[frontend Next.js :3000]
 N -->|/api/v1/*| A[backend Next.js :3001]
 F -->|server-side API if needed; forward session| A
 A --> P[(PostgreSQL)]
 A --> S[(Private MinIO)]
 W[backend Node worker] --> P
 W --> S
 W --> M[Notification transport optional]
```

Public example `https://itpm.internal.example` routes `/api/v1/` to backend and other routes to frontend. Browser calls relative `/api/v1/...` so same-origin cookies, no permissive CORS. Nginx must preserve API prefix (backend route names include api/v1); enforce trusted forwarded headers, upload/time limits, TLS; no direct public port 3001. Both frontend and backend run independently. SSR uses internal backend base URL with request-scoped session forwarding and no-store; no forwarding arbitrary host/user headers. Frontend does not access PostgreSQL, MinIO secrets or Prisma. Avoid naming frontend `/api/v1` routes; no business endpoints in UI app. Only backend validates authenticated requests and state transitions. Next.js route handler is transport adapter, not business logic container.

## 3. Repository layout

```text
it-project-management/
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   ├── next.config.ts
│   ├── Dockerfile
│   ├── src/
│   │   ├── app/                   # pages, layouts, route groups
│   │   │   ├── (auth)/login/
│   │   │   └── (workspace)/
│   │   ├── features/              # requests, projects, tasks, trial, reports
│   │   ├── components/ui/
│   │   ├── components/layout/
│   │   ├── lib/api/               # fetch wrapper, generated types, error handling
│   │   ├── lib/auth/              # session presentation only
│   │   └── mocks/                 # optional development JSON matching contract
│   └── tests/
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   ├── next.config.ts
│   ├── Dockerfile
│   ├── prisma/                    # schema, migrations, seed
│   ├── src/
│   │   ├── app/api/v1/            # thin route handlers only
│   │   ├── modules/
│   │   │   ├── identity/
│   │   │   ├── organization/
│   │   │   ├── applications/
│   │   │   ├── demand/
│   │   │   ├── scope/
│   │   │   ├── delivery/
│   │   │   ├── planning/
│   │   │   ├── tasks/
│   │   │   ├── quality/
│   │   │   ├── trial/
│   │   │   ├── changes/
│   │   │   ├── operations/
│   │   │   ├── approvals/
│   │   │   ├── collaboration/
│   │   │   └── reporting/
│   │   ├── core/                  # db, authz, errors, clock, idempotency, audit
│   │   └── worker/                # queue runner, handlers, scheduler catchup
│   └── tests/                     # unit, integration, contract
├── contracts/                     # OpenAPI versioned, generated client types
├── deployments/                   # compose, nginx, scripts, env templates
├── docs/                          # PRD and technical specification
├── .gitlab-ci.yml
├── README.md
└── AGENTS.md                      # implementation stage
```

Independent installs and scripts; no requirement for Turborepo or shared runtime package. `contracts/` is interface artifact, not shared backend implementation. FE types generated from OpenAPI or published schema artifact; no importing `backend/src`. API backward-compatible during independent rollout; version major when breaking. Use one package manager consistently (npm proposed). Worker runs built Node TypeScript output (separate compilation target), not next server timer. Next build artifact only handles HTTP; worker build includes only framework-independent domain modules. Do not import `next/headers`, `server-only` marker or request-context code into worker modules; pass actor/context explicitly.

## 4. Backend module pattern

```text
modules/trial/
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

Durable `outbox_jobs`: claim eligible rows via transaction + `FOR UPDATE SKIP LOCKED`, assign lease expiry, commit; process job through idempotent service; mark completed after effect. Recover expired leases; bounded exponential retry with jitter, dead-letter + alert, replay authorized. At-least-once delivery not exactly once; dedupe per business action and notification recipient. No long transaction during network send; external delivery may duplicate if provider lacks idempotency, record status and reconcile. Poll 30–60s proposed, deadline authority never polling time. Scheduler heartbeat and job lag metrics. Separate service `backend-worker` reuses backend env/DB permissions appropriate to worker; system grants only approved actions; no broad user impersonation.

## 7. Dev and deployment

Local example: frontend `npm ci && npm run dev` port 3000; backend `npm ci && npm run dev -- --port 3001`; worker `npm run worker:dev` (scripts to implement). Local reverse proxy or Next rewrite for `/api/v1` in dev to maintain same origin, no production rewrite if Nginx handles. PostgreSQL and MinIO in Compose. Env frontend `BACKEND_INTERNAL_URL`, optional public product name; backend `DATABASE_URL`, `APP_ORIGIN`, `SESSION_*`, `S3_ENDPOINT`, credentials, private bucket, worker config. Secrets only runtime env/secrets store; never `NEXT_PUBLIC_` credentials. Separate dev/staging/prod DB/storage/session keys; no real production data in demos.

CI: paths filter plus contracts dependency; lint/typecheck/unit tests both; backend migration + integration test against fresh PostgreSQL; contract validation and generated types diff; Playwright cross-app smoke; build independent images pinned commit; dependency/secret scanning. Deploy migration job one instance with reviewed backup, backward-compatible expand/contract; API first then FE; rollback app when schema compatible, otherwise restore/forward fix reviewed. Worker same backend release version; drain/lease recovery before upgrade. Health endpoints liveness cheap, readiness DB and essential dependencies, worker heartbeat; no sensitive diagnostics publicly. Basic logs structured JSON with correlation IDs and redaction. Monitor DB connections, latency, error rate, job lag, lock conflicts, disk/storage/backup. Pilot target from NFR, not verified benchmark.

## 8. Implementation exclusions and decisions

No microservices, Redis required, direct FE DB calls, Next Server Actions for domain logic, public MinIO bucket, arbitrary workflow engine, scheduler in browser or request handler. Provisional: auth/SSO provider, exact framework versions, physical infrastructure, storage product and retention, SMTP integration, actual calendar and SLO. This is architecture design, not working repository or deployed services.

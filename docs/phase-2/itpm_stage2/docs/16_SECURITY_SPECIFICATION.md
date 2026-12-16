# 16 — Security Specification

Scope: single company, multiple branches/departments/teams, sensitive business and technical data. Security is backend responsibility, including API, worker, exports, file downloads, report drilldowns and historical records. Next.js frontend is untrusted caller. No assumption internal network is trusted. Source: Tahap 1 06 and 08; exact role matrix remains authoritative.

## 1. Threat model

| Threat | Control | Verification |
|---|---|---|
| User changes URL to other department's request | scope-aware lookup, default deny and generic 404 | negative cross-branch read/write/search test |
| User submits as central department without grant | verify routing and delegation active interval, ignore untrusted actor fields | direct API test |
| Admin self grants Manager approval | distinct role grant authority, audit, separation of duty | attempt self escalation |
| Developer starts second project through task endpoint | atomic team/person lock + task guard, approval override limited | two parallel transactions, task bypass |
| User edits approved concept via PATCH | immutable snapshots, explicit CR, exact version approval | direct mutation and stale apply |
| Concurrent CR corrupts baseline | compare base versions under transaction and idempotency | two apply requests |
| User backdates trial feedback | DB clock and persisted deadline, lock shared with expiry | boundary test and worker outage |
| User views UAT as passed by timeout | separate acceptance/release/closure, safety gate | strict no testing scenario |
| Unauthenticated/public attachment URL | private bucket, scope authorization, clean scan required | revoke grant, URL expiry, cross-scope download |
| Stored XSS in comments, file names, markdown | sanitize rendered rich text, escape, CSP, no executable uploads | malicious payload tests |
| CSRF/session theft | Secure HttpOnly cookie, SameSite, Origin + CSRF, TLS, rotation | cross-origin mutation and logout |
| Injection/filter abuse | Zod allowlist, parameterized SQL, bounded pagination | injection and load tests |
| Report or notification metadata leaks | server-side scoped projections, suppress restricted names/counts | mixed visibility fixture |
| Worker duplicated job after crash | durable lease, idempotency keys, scoped service actor | retry/catch-up integration test |
| Backup exposure or loss | private encrypted storage and restore tests | restore database+files, access audit |

## 2. Authentication and session

Proposed pilot: backend local accounts only if no existing approved IdP; SSO/OIDC preferable when company identity available. Backend owns identity/session. Password hashes Argon2id using reviewed library and calibrated parameters, never log password or return hash; reset via single-use short-lived hashed token delivered through approved channel, or admin-controlled reset workflow without disclosing existing password. Rate-limit login/reset per account and IP using durable/shared counters; generic invalid credentials. Privileged accounts MFA via IdP or approved TOTP implementation before production exposure where feasible; risk acceptance if pilot internal exception. No public self-registration by default.

Session token generated with cryptographically secure randomness >=256 bits, only hash stored; `__Host-itpm_session` cookie Secure, HttpOnly, Path=/, no Domain, SameSite=Lax. Local development exception requires nonproduction config and explicit warning. Proposed idle 30 minutes, absolute 12h, configurable; rotate on login and privilege change, revoke on logout/disable/password reset; server checks active status and current grants every request. No bearer token in localStorage. For unsafe HTTP methods require exact trusted Origin and session-bound CSRF token in custom header; verify token on server. Login CSRF protect with origin and preauth token strategy. SSO callback validates state/nonce/PKCE using established library. Never trust actor/roles from body or forwarded user header.

## 3. Authorization enforcement

Decision sequence: authenticated active principal → action grant → scope intersection → visibility/object grants → assignment/delegation → state/approval gate. Query filters enforced in SQL/service before pagination/aggregation. Object ID itself never grants access. Row-level scope enforced in repository and services; centralized permission resolver. Consider PostgreSQL RLS as defense-in-depth only after testing connection pooling and transaction context, not required for P0. Deny by default on unknown action or missing context. Explicit restricted visibility wins over ordinary grant. System admin manages identities but not business data by default. Delegation cannot exceed original grant, expires, audited. Policy config cannot enable unsafe release or auto-pass by silence.

Action codes examples: request.submit, request.review.item, scope.approve.business, scope.approve.it, schedule.commit, unit.start, lock.override, task.start, trial.result.submit, trial.feedback.triage, trial.signoff, change.approve.business, change.approve.manager, change.apply, unit.close, report.read, audit.read. Define one registry used by route handlers and worker. `GET /auth/me` returns available workspace actions only, not full permission internals for other users. Sensitive objects use explicit scope grants. Published roadmap separate sanitized projection; publish/withdraw audit. Restrict query joins, counts, attachments, comments and deep links to same scope. No user-accessible arbitrary SQL/report builder.

Approvals bind object version, immutable content hash and actor/delegation. If material proposal changes, approval stale; no silent approval reuse. Critical dual business/IT approvals must be independent authorized authorities; if conflict of interest cannot be resolved with two devs, assign Manager/Business Owner, not fake QA. Developer cross-check documented where possible. User cannot sign off for another department without delegation. System timeout closure only preapproved policy and safety checks, typed system actor. Override grants never skip quality/security gates; all exceptions have expiry and reason.

## 4. HTTP and frontend

TLS internal/public endpoint, Nginx routes `/api/v1` same origin. Backend reachable privately; firewall DB/storage/worker. CORS disabled except explicit reviewed origins if integration later; never credentials with wildcard. Trusted proxy overwrites forwarded headers; reject spoofed Host/Origin. CSP baseline default-src self, object-src none, frame-ancestors none, base-uri self, use nonce/hash for framework scripts as compatible; avoid unsafe inline/eval in production where possible, test CSP with actual Next.js output. HSTS after HTTPS validated, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin or stricter. No sensitive data in URLs/query beyond IDs and filters; no secrets in NEXT_PUBLIC env or HTML. Authenticated pages and API private/no-store; no shared CDN caching. CSRF token read from authenticated session response, not persisted across login. SSR forwards only approved cookie and context, server-side fetch no-store. Clear query cache on logout/user change. Render sanitized Markdown, no raw HTML; links restrict protocols. Error message sanitized, correlation ID, no stack/schema paths.

## 5. Attachment lifecycle

Allowed file types and limit proposed: PDF, PNG/JPEG, DOCX/XLSX, TXT, max 20 MiB per file; company may adjust. Reject executable, macros, HTML/SVG inline and unsupported archive types by default. Validate content magic and MIME, normalize filename for display, random object key no user-controlled path. Upload quarantined, record size/hash and owner, scan by approved antivirus before CLEAN; pending/failed scan inaccessible. Office files delivered attachment, not rendered inline. Do not allow external URL fetch to arbitrary host (SSRF). Object storage private, no public ACL, credentials least privilege. Download server authorization on each request; for sensitive data stream through API; short signed URL <=60s only if acceptable revocation risk (issued URL remains valid until expiry), no shareable permanent links. Content-Disposition safe filename and nosniff. Scope inherit parent plus stricter attachment class. If deleted/retained, audit and retention policy, no orphaned references. Worker reconciles unfinished upload after retention grace; no auto-delete legal/hold data. Separate production/staging buckets; backup includes hashes/metadata and files.

## 6. Data safety and audit

Use parameterized queries including raw SQL, no string-built WHERE/order. Reject unknown mutable fields; Zod strict DTOs. No status mass assignment, actor fields derived from session. Limit body/attachment/request frequency; bounded pagination and report date range (e.g. 366 days synchronous, broader export job P1). Encrypt in transit and at rest via infrastructure, key rotation and restricted service accounts. Runtime DB grants cannot drop tables/migrations or modify audit rows; separate migration and backup role. Audit append-only within domain transaction (actor, actor type, action, target, reason, timestamp, correlation, masked diff); corrections via event, not delete. Audit visibility not unrestricted content. Avoid passwords, cookies, secrets, raw sensitive payloads in logs. Retention proposal 12 months operational logs, business approval history according to company/legal policy; no deletion before policy approved. Export permission rechecked at generation and download; watermark/metadata optional. Historical access follows current permission, not automatically former permission.

## 7. Operational controls

Separate environment secrets, commit scanning, dependency scanning and pinned versions. No production secrets/data in code or AI prompt. Backup encrypted DB and storage coordinated, test restore at pilot; provisional RPO <=24h/RTO <=8h from NFR, refine with infrastructure. Monitor job lag/heartbeat, failed notifications, disk, DB, suspicious login, privilege changes, lock anomalies and critical incidents. Runbook: revoke access, isolate affected service, preserve logs, restore/rollback, notify authorized owner, post-incident review. No auto-release of blocked unit due to security incident. Health endpoint minimal and no DB credential output. Worker role separate and scoped, jobs validate source state and no arbitrary command execution. Idempotency replay checks authorization and current visibility. Admin elevation and manual job replay audited.

## 8. Production gate checklist

- [ ] Verified negative authorization tests for every domain incl. list, detail, search, report, attachment, notifications.
- [ ] Concurrency tests real PostgreSQL for lock, scope change, expiry and closure; rollback leaves no orphan claims or jobs.
- [ ] Session/CSRF/Origin and privilege revocation tests; SSO/MFA decision signed.
- [ ] Attachment scan and private storage access validated; no executable upload or unsafe HTML.
- [ ] Backup restore drill, migration rollback/forward-fix runbook, worker outage catch-up tested.
- [ ] Performance/load profile NFR tested, monitoring and alert recipients configured.
- [ ] Dependency/security review, production criticality release gate, data retention and calendar policy approved.

These are requirements and proposed controls, not evidence of a completed security audit. Actual authentication provider, MFA rollout, file scanning service, hosting, backup, data retention, SLO and approved limits still need finalization before go-live.

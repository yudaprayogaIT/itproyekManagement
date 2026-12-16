# 08 — Non-functional Requirements

Versi 1.1-draft | 16 Desember 2026

Target kuantitatif berikut merupakan usulan untuk pilot, bukan SLA perusahaan yang sudah disepakati. Validasi dengan jumlah user aktif, volume data, hosting dan criticality saat tahap arsitektur. Persyaratan safety/security dan integritas data tidak boleh dikesampingkan karena target performa.

## 1. Security dan privacy

| ID | Requirement | Kriteria minimum |
|---|---|---|
| NFR-SEC-01 | Authentication | Auth aman, hash password adaptif jika local auth, session/token expiry dan revocation, rate limit login, HTTPS; tidak ada password/token di log. MFA untuk privileged users direkomendasikan; metode ditetapkan desain teknis. |
| NFR-SEC-02 | Authorization | Server-side deny-by-default, role/action + data scope + state + visibility; seluruh CRUD, direct ID, file, search, report, export, scheduler actions diperiksa; tidak mengandalkan UI. |
| NFR-SEC-03 | Input and output security | Validasi tipe/range/length/schema; parameterized queries; output escaping/sanitization Markdown/HTML; proteksi CSRF sesuai metode session, XSS, injection, file path traversal, SSRF bila ada remote fetch. |
| NFR-SEC-04 | Sensitive files | Private storage, per-object access; download melalui authorized endpoint atau short-lived signed URL setelah check; content type/size validation, malware scan/quarantine sesuai risk, no executable upload serving. |
| NFR-SEC-05 | Secrets and privileges | Secrets tidak disimpan di source code, rotasi, least privilege DB/storage/service worker, separate runtime/migration credentials bila memungkinkan. Production/staging isolated. |
| NFR-SEC-06 | Audit integrity | Append-only logical audit history, protected writes/reads, immutable approval/scope/schedule versions, event correlation, no secret payload. Retention dan archive policy perlu disahkan. |
| NFR-SEC-07 | Privacy by design | Minimalkan data pribadi, redaction restricted fields, access review, safe aggregates dan notification payload. Tidak merekam keystroke, layar komputer, atau tracking produktivitas invasif. |

## 2. Reliability dan consistency

| ID | Requirement | Kriteria minimum |
|---|---|---|
| NFR-REL-01 | Atomic critical operations | Scope approval, start+lock acquire, closure+unlock, expiry+outcome, CR apply (baseline/WBS/disposition/test invalidation/approved schedule revision, audit and durable forecast event) dan state changes atomic. Failure rollback seluruh perubahan terkait; no half-closed unit or orphan lock. |
| NFR-REL-02 | Concurrency and idempotency | Optimistic version checking atau transactional equivalent; duplicate start race hanya satu menang; retry safe dengan idempotency/event key; stale writes ditolak dengan error jelas. Concurrent CR on same baseline: only one current version can apply; retry cannot create duplicate replacement tasks/rework events. |
| NFR-REL-03 | Scheduler durability | Deadline/reminder jobs persisted/recoverable, clock timezone-aware, catch-up setelah downtime, no duplicate expiry, job monitoring dan retry; deadline dihitung dari persisted snapshot. |
| NFR-REL-04 | Referential integrity | Tidak menghapus parent dengan linked history; archive/soft-delete sesuai policy, foreign key atau equivalently enforced constraint, prevent dependency cycles, unique canonical links. |
| NFR-REL-05 | Backup & restore | Backup database dan attachment beserta metadata secara terkoordinasi; encrypted/controlled storage; restore test sebelum production dan berkala. Target usulan RPO ≤24 jam, RTO ≤8 jam; tetapkan berdasarkan kebutuhan operasional. |
| NFR-REL-06 | Availability & recovery | Target pilot usulan 99.5% availability per bulan selama window layanan yang disepakati (laporkan planned maintenance terpisah); health checks, graceful failure, restart recovery, rollback procedure. Tidak menjanjikan HA tanpa infrastruktur. |

## 3. Performance dan scalability

| ID | Requirement | Target awal usulan |
|---|---|---|
| NFR-PERF-01 | Interactive response | p95 API read umum ≤500 ms server-side, write umum ≤1 s, pada profile load pilot yang disepakati; exclude upload/export dan network client; ukur actual. |
| NFR-PERF-02 | Dashboard and reports | p95 dashboard periodik default ≤3 s end-to-end pada jaringan test; laporan besar asynchronous atau paginated jika perlu. Tampilkan loading/error; tidak freeze UI. |
| NFR-PERF-03 | Pilot load profile | Uji awal dengan dataset sintetis 50 concurrent users, 10.000 request items, 50.000 tasks, 100.000 audit/work events; sesuaikan setelah inventory. Pagination/filter server-side; no unbounded list. |
| NFR-PERF-04 | Extensibility | Team, skill, membership, project unit, approval steps, calendar/policy tidak hardcode jumlah developer/cabang. Penambahan user/team tidak memerlukan schema rewrite untuk pola yang sama. |

## 4. Usability dan accessibility

| ID | Requirement | Kriteria minimum |
|---|---|---|
| NFR-UX-01 | Role-oriented UI | User non-IT melihat form dan roadmap bisnis; IT technical tabs; Manager portfolio; no duplicate entry. Clear primary action, mandatory fields, errors per field and preserved input. |
| NFR-UX-02 | Efficiency | Target pilot median ≤15 menit/orang/hari untuk pencatatan administrasi rutin developer; ukur melalui observasi/survey sukarela, bukan surveillance. Template, prefill, bulk safe actions, auto rollup dan activity log. |
| NFR-UX-03 | Accessible interactions | Target desain WCAG 2.2 AA sebagai sasaran usulan, bukan klaim sertifikasi. Keyboard navigation, focus visible, labels, text alternative, contrast, status tidak hanya warna, error announcements. |
| NFR-UX-04 | Responsive and localization | Desktop first untuk planning/Gantt, mobile-friendly untuk submit/status/UAT; halaman utama usable pada lebar 360px, tabel besar scroll dengan header. Bahasa Indonesia default, technical terms konsisten, tanggal dan timezone eksplisit. |
| NFR-UX-05 | Feedback and error clarity | Pending/empty/error/loading states, no silent save failure, destructive actions confirmation, stale version conflict guidance, visible deadline/timezone and reason when action blocked. |

## 5. Maintainability dan operasional

| ID | Requirement | Kriteria minimum |
|---|---|---|
| NFR-MNT-01 | Maintainable architecture | Domain boundaries request/project/planning/quality/operations/reporting; modular architecture; business rules central, reusable permission checks. Stack dan API contract ditetapkan tahap 2, bukan di sini. |
| NFR-MNT-02 | Testability | Unit tests untuk date/calendar, state transitions, scoring/rollup, permission, lock rules; integration tests untuk transaction, scheduler, file authorization; end-to-end lifecycle normal dan exception. No arbitrary coverage percentage replaces risk tests. |
| NFR-MNT-03 | Observability | Structured logs, request correlation ID, metrics/error rate/job backlog/lock anomalies/backup status, alerts for failed expiry and critical operations; redact secrets and business-sensitive data. |
| NFR-MNT-04 | Deployment and change safety | Separate environments, repeatable migrations, migration rollback/recovery, release notes/build ID, health/verification, documented deploy and rollback. No production test data pollution. |
| NFR-MNT-05 | Data portability and reporting reproducibility | Authorized export/print capability sesuai scope, documented field/metric definitions and timezone; event history enough to reproduce P0 as-of reports, including prior scope progress and CR/rework attribution; report snapshot immutable P1. Retention/archival controlled. |
| NFR-MNT-06 | Documentation and onboarding | README, architecture/API/schema after stage 2, operator guide, policy setup, user quick start, incident recovery, data dictionary and requirement traceability. Avoid knowledge isolated to one developer. |

## 6. Acceptance strategy

- Functional acceptance does not replace security, load, restore and regression tests.
- Use synthetic data for permission/load tests; no actual sensitive corporate data required in test environment.
- Verify calculations at zero denominators, timezone/day boundaries, concurrent updates, disabled users, retries and downtime.
- Actual service SLO, supported browsers, attachment size, data retention, authentication provider, backup policy and alert recipients must be agreed in stage 2 before production. Target numbers in this document remain provisional until approved.

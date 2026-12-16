# 11 — UI/UX Guidelines and Screen Design

Design proposal: professional internal SaaS, desktop-first, usable mobile for requests/UAT. Brand/name/colors provisional; not an approved visual brand. Indonesian labels with consistent IT terms. Use Next.js components + Tailwind + shadcn/ui; do not build custom widget library prematurely.

## 1. Design tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| Background | #F8FAFC | #0F172A | page |
| Surface | #FFFFFF | #172033 | card/dialog |
| Foreground | #0F172A | #F1F5F9 | text |
| Muted | #475569 | #AAB7CC | metadata |
| Border | #E2E8F0 | #334155 | separators |
| Primary | #1D4ED8 | #93C5FD | actions/links |
| Success | #166534 | #86EFAC | accepted/pass |
| Warning | #92400E | #FCD34D | risk/hold |
| Danger | #B91C1C | #FCA5A5 | blocking/fail |

Use semantic CSS variables, contrast test actual combinations (including button foreground); status always text + icon, not just color. Font system sans or self-host approved font. 4px spacing scale, card radius 10px, inputs 8px, desktop body 14px, page title 24–28px, heading 16–18px. Click target >=44px on mobile. Keyboard focus visible, labels not placeholder-only, accessible errors and dialogs. Dense desktop tables row 44–52px. Dates e.g. `28 Jan 2027, 17:00 WIB`; relative display secondary.

## 2. Shell

Desktop 1440: sidebar 232px collapsible, topbar 64px, content padding 24px. Content max width none for Gantt/board, form max 960px. Topbar breadcrumbs, workspace, notification, profile. Mobile sidebar drawer, sticky main action only if not obscuring content. Dashboard columns 12 grid; at <=768 single column. Avoid sidebar duplicating tabs. All controls have loading/empty/permission/no-data/error states. No fake data after API enabled; demo JSON separated and clearly labeled, contract matches backend.

## 3. Page wireframes (textual; not final visual assets)

### S02 IT Dashboard

```text
[Dashboard]                            [Period] [Team] [Refresh]
[Active delivery: PRJ-001 / R1 | User Trial 8/14 | Locked]
[Requests review] [Demand backlog] [Ready backlog] [Overdue]
[Development 100% | QA 100% | UAT executed 40% | Health At Risk]
[Current action queue (triage, blocker, signoff)] [Upcoming roadmap]
[FE planned/actual/reserve] [BE planned/actual/reserve]
[Maintenance / interruption hours] [CR / rework effort]
```

KPI click opens filtered list with same period semantics and permission. Active delivery not equal active parent count. For no eligible unit show Next ready + gate requirements. Avoid leaderboard by tasks. Manager view emphasizes decisions and capacity gaps; EX no internal task descriptions by default.

### S05 Request form

```text
[Create Request] [Draft saved at ...]
Step 1 — Type, application/new application name, origin, business PIC
Step 2 — Background, current process, target outcome, attachments
Step 3 — Requested items (repeatable cards; add/duplicate/remove draft)
          Item title | expected flow | rules | acceptance | priority
Step 4 — Review submission & missing concept checklist & approval route
[Save draft] [Back] [Submit]
```

Form steps are UI only; persist draft after explicit save or debounced versioned save. Dynamic rows have stable IDs; deletion of already submitted item is a versioned change, not hard delete. User desired deadline labeled not committed. Error summary links field. Draft allowed incomplete; submit server validates all required fields. New application selection clears incompatible existing app reference with confirmation.

### S06 / S07 request and review

Header: request ID/title, administrative state, aggregate decision, delivery summary. Tabs overview/items/related delivery/discussion/history. Review split view item list and details; each item has readiness gaps, decision, reviewer reason, link/defer. Sticky progress review `3 of 5 items decided`; partial status derived server. For restricted attachments show no preview or filename leak. Action bar Return for Revision / Record Decisions only if granted; confirm affected items, not global approval.

### S14 Unit detail

```text
[Project / R1] [Stage] [Health] [Lock] [Actions ▾]
[Original target] [Committed] [Forecast] [Actual]
[Development progress] [QA results] [UAT executed/pass] [Release state]
Overview | Scope | Technical | Tasks | Timeline | Quality | Changes | History
[Current tab contents]                           [Context panel]
```

Overview displays blocker waiting party + elapsed working days, next gate and responsible actor. Scope tab renders current version + compare prior; approval binds exact snapshot. Technical tab sections database/API/web/mobile/security/QA with create/modify/reuse/NA, linked artifacts, deliverable and task mappings. WBS table inline estimate edit draft, group category/assignee, shared task total once; dependencies link selector with cycle error. Scope baseline readonly after approval; no edit icon except CR or authorized revision. Tasks drawer contains checklist, estimate remaining, evidence, review, work log. Progress N/A if no denominator; show baseline version and reason for drop. Retest flag independent of disposition.

### S18 Timeline & S19 workload

Gantt row parent expandable to unit then phases; horizontal scroll with sticky labels and week/month toggle. Thin outline original baseline, solid committed, dashed forecast, actual marker; text legend and table fallback. Separate 14-working-day trial bar using calendar dates; nonworking days shaded. Dependency arrow only for authorized links. Clicking bar opens detail, drag is proposal only (not persist until server preview + manager approval). Show downstream impact in preview drawer, unavailable dates unknown not guessed. Workload per person, skill, calendar, reserve, actual effort, lock and override windows. Do not assume two dev hours interchangeable. Overload shows hours and affected periods, not auto overtime.

### S20 Change Request wizard

Step 1 classification/proposal: old vs new requirement, reason, source, base version. Step 2 impact matrix technical components and affected tasks, action RETAINED/MODIFIED/REPLACED/DISCARDED and independent retest. Step 3 estimates and actual lost work attribution; do not conflate historical actual with remaining effort. Step 4 original vs revised scope and schedule, impacted units, unknown assumptions, options including suspend/replacement. Step 5 Business Owner/IT Manager approvals (exact proposal/impact version) and apply. If stale show re-analysis required; no merge automatically. On hold panel shows next review date and lock retained; suspension dialog shows handoff, risks, unlock approval. Trial exceptional CR warning old trial superseded, quality gates reset; new scope default ticket.

### S22 UAT participant and lead

Large deadline label + `Day 8 / 14 working days`, calendar tooltip, version/environment and access instructions. Separate executed/pass/fail/blocked/N/A; incomplete not pass. Table columns case/feature/expected/result/evidence, assigned only. Submit feedback form expected vs actual, steps, attachment, timestamp. IT view severity classification, linked fix task, ready for retest build. At expiry ordinary form disabled; route new feedback to linked ticket; authorized retest case still open only within window. Strict vs Flexible mode explicit; extension reason/cause and approval. UAT signoff confirmation early acceptance does not unlock. Late bug critical emergency route prominent.

### S24 Incident / maintenance

Queue filters severity/application/assignee. New bug form business impact, actual/expected, reproduce, affected users, version. IT sets severity; show known workaround. Emergency start creates interruption interval linked affected task/unit, capacity and timeline impact (unknown allowed). Resolution verification and close distinct. No automatic scope modification.

### S27 Reports

Date range, timezone, team, app, department and as-of. Tabs demand/delivery/capacity/quality/operations/rework. Each metric definition tooltip includes numerator/denominator and exclusions. Original vs current committed schedule, trial waiting/IT impairment, scope change reasons and actual lost effort. Without acceptance count separate. Export basic authorized CSV/print; formal immutable snapshots/export PDF P1. Avoid counting shared task twice; no employee surveillance.

## 4. Component contracts

| Component | Inputs | Behavior |
|---|---|---|
| StatusChip | status, label, reason | read-only, text+icon |
| GateAction | action, allowed, reason code, version | calls explicit command; disabled reason visible; server validates |
| VersionDiff | previous/current versions | field/requirement diff with permission-filtered DTO |
| EffortInput | minutes, display unit | nonnegative integer minutes, actual logs >0; no float rounding accumulation |
| WorkingDayPreview | calendar/version, handover/start/duration | server calculated, provisional until persisted |
| ScopeSummary | baseline ID, per-phase totals | no double count; N/A if 0 |
| EvidenceUpload | allowed MIME/size, target | progress, scan pending, retry; no public URL |
| ActivityTimeline | events, cursor, visibility | immutable read, reason + actor + timezone |

Form state React Hook Form or equivalent + Zod validation (UX only), API error field mapping. TanStack Query for server state with query keys including identity/scope, invalidate affected queries after commands, clear on logout. No optimistic approval/lock/closure. Optimistic draft edits only if conflict recovery. Screen reader announcements for errors and asynchronous outcomes. Test keyboard, 360px mobile, 1440px desktop and dark mode. Target NFR-UX-02 median admin time <=15 min/day; validate with real users, not by design claim.

# 06 — Role & Permission Matrix

Versi 1.1-draft | 16 Desember 2026

## 1. Authorization model

Effective access = authenticated active user + granted action permission + matching data scope + object visibility + state/gate + applicable approval authority. Default deny; explicit restriction wins over ordinary role grant. A user with multiple roles gains only valid grants within each scope, not arbitrary cross-scope privilege escalation. All routes, search, reports, downloads and background jobs must use same authorization model.

Example: a Sales branch user may read summary authorized for their branch but cannot use a direct project ID to retrieve another department's private document. IT Developer assigned to a project can see technical details there; membership alone does not confer Manager approval rights. System Admin may manage user access but does not become business signatory.

## 2. Roles and abbreviations

| Code | Role | Default scope |
|---|---|---|
| OU | Origin User | Own/authorized origin records and published roadmap |
| RQ | Authorized Requester | Requests submitted or delegated for assigned department/origin |
| BO | Business Owner / Department Approver | Authorized department/request/project scope |
| BP | Business PIC / UAT Participant | Assigned requirements/trial cases and feedback |
| DV | Developer / Internal Tester | Assigned team/project/task, technical scope |
| IL | IT Reviewer / Project Lead | Assigned team inbox/projects and planning scope |
| IM | IT Manager | Authorized IT teams and portfolio, approvals/override |
| EX | Executive Viewer | Approved management portfolio/report scope |
| SA | System Administrator | Identity/configuration/audit administration; business data only with separate grant |

FE and BE are resource skills/assignment, not separate access roles by necessity. Two developers can hold DV + IL; permissions remain context-specific. Approval delegation has start/end, delegator, scope and reason; delegation cannot exceed grantor authority.

## 3. Matrix: request, scope, project and task

Legend: `W` create/edit/execute action within scope; `A` approve/decide under assigned authority; `R` read permitted data; `—` not granted by role alone. `P` published summary only; `S` read summary, not sensitive technical detail. W/A do not bypass workflow guards. Rows describe default grants, configurable only within governance/security limits.

| Action | OU | RQ | BO | BP | DV | IL | IM | EX | SA |
|---|---|---|---|---|---|---|---|---|---|
| View published roadmap | P | P | P | P | P | P | P | P | P |
| View linked request own/department | R | R | R | R | R | R | R | S | — |
| Create/edit official request draft | — | W | W* | — | — | W* | W* | — | — |
| Submit on behalf of origin | — | W | W* | — | — | W* | W* | — | — |
| Withdraw eligible request | — | W | W* | — | — | W* | A | — | — |
| Department approval | — | — | A | — | — | — | — | — | — |
| IT triage/review/partial decision | — | R | R | R | W* | W | A | S | — |
| Supply business concept/revision | — | W | W | W | R | W* | R | — | — |
| Create feature & requirement draft | — | R | R | W* | W | W | W | S | — |
| Approve business scope | — | — | A | — | — | — | — | — | — |
| Approve IT scope/readiness | — | — | R | R | W* | A | A | — | — |
| Create internal IT project | — | — | — | — | W* | W | W | — | — |
| Approve internal IT project | — | — | — | — | — | — | A | — | — |
| View technical design / WBS | — | S | S | S | R | R | R | S | — |
| Edit technical design / WBS | — | — | — | — | W | W | W* | — | — |
| Propose/change task estimate | — | — | — | — | W | W | W* | — | — |
| Assign task and project members | — | — | — | — | W* | W | W | — | — |
| Update assigned task/checklist | — | — | — | — | W | W* | W* | — | — |
| Review task completion | — | — | — | — | W* | A | A | — | — |
| Propose queue rank / schedule | — | — | R | R | W* | W | W | S | — |
| Commit priority/schedule/baseline | — | — | R | R | — | W* | A | S | — |
| Start eligible delivery unit | — | — | — | — | W* | W | W | — | — |
| Parallel/lock override | — | — | — | — | — | W* | A | S | — |
| Submit scope change | — | W | W | W | W | W | W | — | — |
| Approve scope change | — | — | A | — | — | — | A | — | — |
| Apply approved scope change | — | — | — | — | W* | W | W | — | — |
| View CR business diff and impact summary | S | R | R | R | R | R | R | S | — |
| Prepare CR technical impact/disposition | — | S | S | S | W | W | W | S | — |
| Return CR for revised concept | — | R | A* | R | W* | W | A | — | — |
| Block affected task pending CR | — | — | — | — | W* | W | W | — | — |
| Approve full hold/suspension/replan | — | — | R | R | — | W* | A | S | — |
| Decide total redesign/cancel+successor | — | R | A | R | — | W* | A | S | — |
| Attribute rework/discarded actual effort | — | — | S | — | W* | W | A | S | — |
| View CR/rework management reports | — | S | S | S | R* | R | R | S | — |

`*` requires explicit grant/delegation/assignment or specific action policy: BO submit requires requester grant; IT submits on behalf only with source authorization and audit (not self-approve business); DV reviewer/lead actions require assigned authority; IL schedule proposal is not approval unless delegated; IM edits technical work only if acting with technical grant; review cannot self-approve material deliverable if cross-check required.

## 4. Matrix: quality, maintenance and closure

| Action | OU | RQ | BO | BP | DV | IL | IM | EX | SA |
|---|---|---|---|---|---|---|---|---|---|
| View business test plan/results | R* | R | R | R | R | R | R | S | — |
| Create internal test cases/results | — | — | — | — | W | W | R | — | — |
| Open trial and configure participants | — | R | R | R | W* | W | W* | S | — |
| Execute assigned UAT case | — | W* | W* | W | — | — | — | — | — |
| Submit trial feedback | — | W* | W* | W | — | — | — | — | — |
| Triage feedback / confirm severity | — | R | R | R | W | W | W* | S | — |
| Convert feedback to new request | — | W* | R | R | W* | W | W | — | — |
| Fix / technical retest | — | — | — | R | W | W* | R | — | — |
| Verify business retest | — | W* | W* | W | — | — | — | — | — |
| Sign off business acceptance | — | — | A | W* | — | — | — | — | — |
| Propose trial extension | — | W* | W | W | W | W | W | — | — |
| Approve trial extension | — | — | R | R | — | — | A | — | — |
| Accept known nonblocking issues | — | — | A | R | — | — | A | S | — |
| Approve production release | — | — | A* | — | — | W* | A | — | — |
| Execute/verify production release | — | — | — | — | W* | W* | W* | — | — |
| Close unit / suspend / cancel | — | — | A* | — | — | W* | A | S | — |
| Submit operational bug/support | W* | W | W | W | W | W | W | — | — |
| Triage incident and assign | — | R | R | R | W | W | W | S | — |
| Start emergency interruption | — | — | — | — | W | W | W | — | — |
| Approve noncritical interruption | — | — | — | — | — | W* | A | — | — |
| Record own work log | — | — | — | — | W | W | W* | — | — |
| Correct another's work log | — | — | — | — | — | W* | A | — | — |

UAT actions require participant assignment even if user is BO/RQ. BP sign-off only with explicit business approval delegation; developers cannot sign acceptance on behalf of user. Internal test by developer and release approval are separate action permissions. BO cancellation approval applies to committed business scope; IM authorizes IT closure/cancel. System may close timeout only using previously approved policy service identity, not anonymous bypass. Release must pass risk/quality gate and roles cannot override missing safety requirements.

## 5. Matrix: reporting and administration

| Action | OU | RQ | BO | BP | DV | IL | IM | EX | SA |
|---|---|---|---|---|---|---|---|---|---|
| My request/status dashboard | R | R | R | R | R | R | R | — | — |
| Department project/report view | S | R | R | S | S | R | R | S | — |
| Individual workload / own logs | — | — | — | — | R | R | R | S* | — |
| IT management dashboard | — | — | S | — | S | R | R | R | — |
| Historical reports and drill-down | — | S | R | — | R* | R | R | R* | — |
| Publish roadmap summary | — | — | — | — | — | W | A | R | — |
| Manage application registry | — | — | R | — | W* | W | W | S | — |
| Manage work calendar/master category | — | — | — | — | — | W* | A | — | W |
| Manage policy versions | — | — | — | — | — | W* | A | — | W* |
| Manage users/memberships/role grants | — | — | — | — | — | — | A* | — | W |
| View audit events | — | — | R* | — | R* | R* | R | S* | R* |
| Delete audit/approval history | — | — | — | — | — | — | — | — | — |

Export/print uses same permissions as source report. EX individual workload is aggregated or explicitly approved; no employee surveillance. SA policy editor prepares version, Manager approves business rules. SA audit read scope is administrative/security; not unrestricted document content. User administration must not allow self-grant of elevated permissions without authorized approval.

## 6. Visibility classes

| Class | Who can view | Example |
|---|---|---|
| INTERNAL_PUBLISHED | Active internal users | Sanitized roadmap title/phase/date range |
| REQUEST_SCOPE | Authorized requester, owner/PIC, permitted origin | Request, decision, approved scope, user trial |
| PROJECT_BUSINESS | Business stakeholders and assigned IT | Functional spec, test outcomes, acceptance |
| IT_INTERNAL | Assigned IT/team and Manager | Technical specs, API, schema, internal discussion |
| RESTRICTED | Explicit members/approvers with need-to-know | Payroll design, security incident, sensitive data |

Visibility can be stricter than role grants. Summary may use generic project name or omit entirely if existence itself sensitive. Attachments inherit object scope and optional stricter classification; no public file URL. Notifications show minimal data; deep link rechecks authorization. Comments mark business-visible vs internal; changing visibility audited. Counts and filters must not disclose restricted projects via totals unless approved aggregate policy and safe aggregation.

## 7. Approval controls

- Approval object includes type, subject, version/hash, assigned approver/role, delegation, decision, reason, timestamp, status. Approvals tied to version; obsolete approvals are not reused silently.
- Default material business approval: distinct business authority from IT implementation authority. Self-approval not allowed where policy requires independent approval; minor low-risk exceptions recorded by authorized Manager, never a substitute for Business Owner acceptance.
- Membership removal immediately prevents new actions; historical actor IDs preserved. Reassign pending approvals/tasks; disabled account cannot sign off.
- System service actor has narrow permissions for deadline/reminder/approved timeout closure, no arbitrary user acceptance or production release. Emergency exception grants incident recovery actions only.

CR approval requires BO + IM on identical version; neither can edit the approved proposal in place. DV may prepare impact and disposition, and apply only with explicit delegated action under IL/IM authority. RQ/BP may propose or supply revised concept within assigned scope, not edit approved baseline/technical estimates. Hold/suspend/replan requires Manager; IL may prepare or execute a specific approved decision. Cancellation/total redesign of committed business scope requires both BO and IM. Work-log attribution by DV is limited to own logs and assigned scope; corrections to another's actual effort use existing work-log correction policy. Reports inherit visibility; raw internal implementation/evidence not exposed to business or executive summaries by default. SA role alone cannot approve, apply or bypass scope rules.

## 8. Negative access scenarios (required)

Test unauthorized branch direct ID access, unassigned UAT result writes, impersonation of business approver, revoked role during active session, hidden item through report/export/attachment, expired delegation, developer start from second unit during lock, forged trial deadline, user editing baseline/estimate, admin approving business scope without grant, and replay of stale approval. All fail safely without revealing private data. See AC-01, AC-02, AC-08, AC-25, AC-52 and NFR-SEC group.

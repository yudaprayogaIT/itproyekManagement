# 05 — Workflow & State Transition

Versi 1.1-draft | 16 Desember 2026

State labels berikut bersifat logical codes untuk spesifikasi, bukan final enum database. Transisi di bawah adalah allowlist; transisi lain ditolak secara default. Seluruh tindakan membutuhkan izin, validasi versi, audit dan atomicity sesuai efeknya. Tanda `→` berarti transisi state, bukan perubahan field bebas.

## 1. Gambaran proses utama

```mermaid
flowchart TD
 A[Draft request multi-item] --> B[Approval departemen bila wajib]
 B --> C[IT triage dan review per item]
 C --> D{Konsep dan keputusan}
 D -->|Revisi| A
 D -->|Reject atau defer| E[Catat outcome]
 D -->|Accept untuk analisis| F[Requirement dan scope]
 F --> G[Scope approval bisnis dan IT]
 G --> H[Technical design dan WBS]
 H --> I[Ready backlog]
 I --> J[Schedule approval]
 J --> K{Readiness dan lock tersedia}
 K -->|Tidak| I
 K -->|Ya| L[Development]
 L --> M[Internal testing]
 M -->|Fail| L
 M -->|Pass dan handover| N[User trial]
 N --> O{Deadline dan hasil}
 O -->|Bug blocking timely| P[Fix dan retest]
 P --> O
 O -->|Accepted| Q[Release dan verifikasi]
 O -->|Tanpa acceptance, aman| R[Closed without acceptance]
 O -->|Safety tidak terpenuhi| S[Suspend dengan handoff]
 Q --> T[Close accepted]
 R --> U[Unlock]
 T --> U
 S --> U
 U --> V[Unit berikutnya jika siap]
```

Maintenance/emergency memiliki lane tersendiri; interupsi terhadap unit berjalan dicatat, tidak mengganti state unit menjadi incident secara otomatis.

## 2. Request state dan item review

Request header workflow (administrative stage) dipisahkan dari aggregate item decision dan delivery summary. Contoh header `REVIEW`, decision `PARTIALLY_ACCEPTED`, delivery `1 scheduled, 2 deferred`. Dengan demikian, satu item deferred tidak membuat seluruh request stuck.

| From | Action / actor | To | Guard & side effect |
|---|---|---|---|
| DRAFT | Submit / requester resmi | DEPT_APPROVAL atau SUBMITTED | Routing, required fields/item valid, freeze submitted version |
| DEPT_APPROVAL | Approve / department approver | SUBMITTED | Approval sesuai versi dan chain |
| DEPT_APPROVAL | Return / approver | NEED_REVISION | Alasan, daftar revisi |
| DEPT_APPROVAL | Reject / approver | REJECTED | Alasan dan outcome |
| SUBMITTED | Claim / IT Reviewer | REVIEW | Assign reviewer dan timestamp |
| REVIEW | Request revision / reviewer | NEED_REVISION atau tetap REVIEW | Seluruh request perlu revisi atau hanya item terdampak |
| NEED_REVISION | Resubmit / requester | DEPT_APPROVAL atau SUBMITTED/REVIEW | Versi baru, reapproval jika material menurut policy |
| REVIEW | Record decisions / reviewer | REVIEW atau REVIEWED | Per item; parent reviewed setelah seluruh item punya keputusan review saat ini |
| REVIEWED | Reconsider deferred / reviewer | REVIEW | Alasan, versi dan review schedule |
| REVIEWED | Link/convert approved items / lead | REVIEWED | Buat mapping ke feature/unit; jangan ubah keputusan item lain |
| DRAFT/SUBMITTED/NEED_REVISION/DEPT_APPROVAL/REVIEW/REVIEWED | Cancel/withdraw / requester atau lead | CANCELLED bila seluruh item eligible | Belum committed; jika sebagian committed, hanya item eligible atau governance CR |
| REJECTED/CANCELLED | Create follow-up / requester | Request baru DRAFT | Original history tetap |

Item review state: `PENDING → UNDER_REVIEW → ACCEPTED_FOR_ANALYSIS / NEED_REVISION / REJECTED / DEFERRED / LINKED_EXISTING`. `NEED_REVISION → UNDER_REVIEW` setelah resubmit; `DEFERRED → UNDER_REVIEW` saat reconsider. Rejected dapat diajukan kembali melalui versi/keputusan ulang yang sah atau request baru, tidak dihapus. `LINKED_EXISTING` menunjuk canonical feature/request atau unit; outcome delivery diturunkan dari link.

Aggregate item decision:

| Kondisi | Summary |
|---|---|
| Semua item pending/review | PENDING_REVIEW |
| Semua accepted/linked | ACCEPTED_FOR_ANALYSIS |
| Semua rejected | REJECTED |
| Semua deferred | DEFERRED |
| Semua need revision | NEED_REVISION |
| Campuran | PARTIALLY_ACCEPTED jika ada accepted/linked; MIXED_REVIEW jika tidak |

Approval departemen dan IT review bukan acceptance scope. Delivery summary per item: not planned, planned, active, delivered accepted, delivered without acceptance, deferred, cancelled atau mixed bila mapping lebih dari satu. Rejected item tidak dihitung scope committed.

## 3. Scope approval dan change control

| From | Action / actor | To | Guard / effect |
|---|---|---|---|
| DRAFT | Submit scope / IT Lead | IN_REVIEW | Requirement dan in/out scope lengkap |
| IN_REVIEW | Approve / Business Owner dan IT sesuai policy | APPROVED | Kedua sisi menyetujui versi identik |
| IN_REVIEW | Return / approver | REVISION_REQUIRED | Alasan |
| REVISION_REQUIRED | Resubmit / IT Lead | IN_REVIEW | Versi baru |
| APPROVED | Material change proposal / authorized requester/IT | Baseline tetap APPROVED; CR DRAFT | Baseline immutable; classify defect vs material change |
| CR DRAFT | Submit / proposer | CR ANALYSIS | Reason, diff, source, affected unit dan baseline version |
| CR ANALYSIS | Need revised concept / IT Lead | CR NEED_REVISION | List pertanyaan, business PIC, due/review date; hold unit terpisah |
| CR NEED_REVISION | Resubmit / proposer | CR ANALYSIS | Proposal version baru; old approval stale |
| CR ANALYSIS | Impact ready / IT Lead | CR PENDING_APPROVAL | Impact lengkap, unknown flagged, pilihan dan schedule preview |
| CR PENDING_APPROVAL | Return / approver | CR ANALYSIS | Alasan dan revision; invalidate approval terdampak |
| CR PENDING_APPROVAL | Both approve / Owner dan Manager | CR APPROVED | Baseline/proposal/impact identik dan masih current |
| CR PENDING_APPROVAL | Reject/defer / approver sesuai authority | CR REJECTED/DEFERRED | Baseline tidak berubah; defer link backlog sesuai routing |
| CR DRAFT/NEED_REVISION/ANALYSIS/PENDING_APPROVAL | Withdraw / authorized proposer/lead | CR WITHDRAWN | Alasan; preserve history, no apply |
| CR APPROVED | Stale baseline/impact / system | CR ANALYSIS | Re-analysis/reapproval sebelum apply; no silent rebase |
| CR APPROVED | Apply / IT Lead | CR APPLIED | Atomic scope/WBS/disposition/test/schedule changes; idempotent; forecast event |
| CR APPROVED | Revoke before apply / authorized approver | CR ANALYSIS | Reason; approval invalidated |

CR state independen dari delivery unit dan resource lock. Terminal CR tidak diedit; perubahan baru menggunakan CR baru. Saat CR belum applied, pekerjaan yang terdampak dapat BLOCKED, pekerjaan independen lanjut baseline lama; development konsep baru ditolak. CR yang ditolak/ditunda/ditarik memerlukan review unblock atau hold, bukan auto-start. APPLIED hanya berarti scope change telah diterapkan ke rencana, bukan pekerjaan baru sudah selesai.

### 3.1. Perubahan di tengah development

```mermaid
flowchart TD
 A[Usulan perubahan] --> B{Klasifikasi IT}
 B -->|Bug atau mismatch| C[Defect pada baseline aktif]
 B -->|Klarifikasi| D[Decision log]
 B -->|Material| E[CR impact dan diff]
 E --> F{Konsep lengkap?}
 F -->|Tidak| G[Need revision; block bagian terdampak]
 G --> H[Manager review hold atau suspend]
 H --> E
 F -->|Ya| I{Owner dan Manager approve?}
 I -->|Reject atau defer| J[Baseline lama tetap]
 I -->|Approve| K[Apply baseline dan WBS versi baru]
 K --> L[Replan progress dan forecast]
 L --> M[Development dan regression]
```

- Hold: record previous state, CR link, waiting party, reason, started_at, next_review_at. Target review usulan 5 hari kerja; escalation bukan unlock. Resume hanya jika gate valid; pekerjaan terdampak tetap blocked jika konsep belum jelas.
- Suspension: Manager menyetujui handoff aman dan unlock. Unit tidak dianggap selesai. Replan melalui TECH_PLANNING/READY_BACKLOG; schedule dan lock baru diperlukan. Tidak otomatis mendahului proyek lain.
- Total redesign: keputusan Owner+Manager memilih revised unit, defer/split release atau cancel+successor. Untuk cancellation/successor, gunakan transition cancellation dan create unit baru (bukan apply yang menyamarkan cancellation sebagai baseline normal); CR decision, link dan audit disimpan, efek keputusan atomik. Pekerjaan historis dipertahankan.
- Trial: perubahan konsep default new linked request. Exception approved mengakhiri trial lama sebagai SUPERSEDED, bukan passed; preserve feedback/defects, invalidasi acceptance terdampak, kembali DEVELOPMENT/INTERNAL_TEST dan tetapkan trial baru/revised setelah QA gate. CR pending tidak memperpanjang deadline. Closure review tidak harus menunggu CR tambahan yang sudah dialihkan/defer; blocker yang valid tetap menghalangi closure normal.
- Closed/CANCELLED unit: tidak menerima CR untuk mengubah scope historis; ticket baru atau successor yang ditautkan.

## 4. Delivery unit state machine

| From | Action / actor | To | Guard dan efek |
|---|---|---|---|
| DRAFT | Begin discovery / lead | DISCOVERY | Project/source/sponsor ada |
| DISCOVERY | Submit scope / lead | SCOPE_REVIEW | Concept readiness wajib |
| SCOPE_REVIEW | Approve scope / approvers | TECH_PLANNING | Baseline approved |
| SCOPE_REVIEW | Return / approver | DISCOVERY | Revision reasons |
| TECH_PLANNING | Mark ready / lead | READY_BACKLOG | Ready for Scheduling (BR-SC-06): approval scope versi aktif, requirement/AC, technical plan/WBS, effort FE/BE, PIC, dependency feasible; committed schedule belum wajib |
| TECH_PLANNING | Material revision / lead | SCOPE_REVIEW | Scope versi baru |
| READY_BACKLOG | Commit schedule / Manager | SCHEDULED | Schedule Commitment (BR-SC-06): kalender/fase, kapasitas, dependency dan konflik jadwal diperiksa; Manager menyetujui versi baseline committed; forecast bukan komitmen |
| SCHEDULED | Reschedule / Manager | SCHEDULED | Versioned schedule, no baseline overwrite |
| SCHEDULED | Start / authorized lead | DEVELOPMENT | Ready to Start Development (BR-SC-06): scope/plan dan committed schedule tetap valid, blocker/date policy/availability diperiksa, lalu lock claim diperoleh atomik |
| DEVELOPMENT/INTERNAL_TEST | Apply material CR / lead | DEVELOPMENT atau INTERNAL_TEST | Approved baseline/WBS; reset affected gates; jika perlu rework kembali DEVELOPMENT |
| USER_TRIAL/FIX_RETEST/EXPIRED_PENDING_TRIAGE/CLOSURE_REVIEW/READY_FOR_RELEASE | Apply exceptional CR / lead | DEVELOPMENT atau INTERNAL_TEST | BR-SC-20; supersede trial, preserve timely feedback, invalidate impacted acceptance, lock retained |
| DEVELOPMENT | Submit build for test / lead | INTERNAL_TEST | Required development task Done atau accepted scope revision, build recorded |
| INTERNAL_TEST | Failed / developer | DEVELOPMENT atau tetap INTERNAL_TEST | Defect task, fix, retest |
| INTERNAL_TEST | Open trial / lead | USER_TRIAL | QA gate, handover, dates, participants, snapshot policy |
| USER_TRIAL | Submit feedback / participant | USER_TRIAL | Timely and scope access; ticket routing after expiry |
| USER_TRIAL | Sign off early / Owner | USER_TRIAL | Acceptance record, full deadline still runs by default |
| USER_TRIAL | Deadline with unresolved timely feedback / system | EXPIRED_PENDING_TRIAGE | Lock retained only for triage/safety, no new ordinary feedback |
| USER_TRIAL/EXPIRED_PENDING_TRIAGE | Valid blocking issue / reviewer | FIX_RETEST | Scope link, severity, retest plan |
| USER_TRIAL | IT-caused unavailability / lead | USER_TRIAL atau FIX_RETEST | Approved date revision/pause, affected period evidence |
| FIX_RETEST | Fix and test / developer | FIX_RETEST | Updated build and internal retest; user retest only affected scope |
| FIX_RETEST | Retest complete / lead/Owner | USER_TRIAL bila window masih berlangsung; jika sudah habis → CLOSURE_REVIEW | Acceptance latest build & no blocker |
| USER_TRIAL/EXPIRED_PENDING_TRIAGE | Expired and triage complete / system | CLOSURE_REVIEW | Snapshot outcome; strict/flexible policy |
| CLOSURE_REVIEW | Accepted and ready / lead | READY_FOR_RELEASE | Normal release gate; if pilot already verified, reuse evidence |
| READY_FOR_RELEASE | Authorized release / IT | RELEASE_VERIFICATION | Release record, version/env, checks |
| RELEASE_VERIFICATION | Verify success / IT | CLOSURE_REVIEW | Update release state, no duplicate deployment |
| RELEASE_VERIFICATION | Failed/rollback / IT | FIX_RETEST atau SUSPENDED | Evidence, rollback, safe handoff if suspended |
| CLOSURE_REVIEW | Close accepted / Manager/delegate | CLOSED | BR-CL-02, accepted outcome; atomic unlock |
| CLOSURE_REVIEW | Close without acceptance / system under approved policy or Manager | CLOSED | BR-CL-03, explicit non-accepted outcome, no implicit release; atomic unlock |
| Active nonterminal states | Hold / Manager | ON_HOLD | Reason, previous state stored, lock retained unless separately approved |
| ON_HOLD | Resume / Manager | Previous valid state | Recheck dependencies and policy; audit |
| Active nonterminal states | Suspend / Manager | SUSPENDED | Safe handoff, unresolved risk/issue plan, lock released atomically |
| SUSPENDED | Replan / Manager | READY_BACKLOG atau TECH_PLANNING | Preserve old history, new schedule & readiness, trial policy explicit; reacquire on start |
| Nonterminal | Cancel / Manager + owner if committed | CANCELLED | Reason, cancellation impact, safe handoff, lock release if held |

A unit in FIX_RETEST may retain a live original trial window; system displays both stage and trial state. Timely feedback remains allowed until original/revised deadline; after expiry only retest feedback scoped to affected cases within approved retest window. Deadline processor works for any active phase with open trial session, including ON_HOLD; policy-approved pause is recorded as revised trial dates. User trial nonresponse itself is not a reason to remain ON_HOLD.

Orthogonal fields:

- Phase progress: development %, internal test execution/pass, UAT execution/pass, release checklist.
- Health: ON_TRACK / AT_RISK / OFF_TRACK / UNKNOWN; rule-based warning with manual reason. Blocked flag + reason + waiting party; no replacing phase.
- Resource lock: HELD / PARTIAL_OVERRIDE / RELEASED, independent from hours worked.
- Closure outcome: ACCEPTED, ACCEPTED_WITH_KNOWN_ISSUES, WITHOUT_USER_ACCEPTANCE, CANCELLED; SUSPENDED is nonterminal.
- Release state: NOT_RELEASED, STAGING, PILOT, PRODUCTION, ROLLED_BACK; closure does not set production automatically.

Parent project status derived from mandatory delivery units and reviewed outcome. If one closed accepted and one deferred, report partial delivery; if all closed but one without acceptance, report completed with mixed outcome (not all accepted). Parent may remain active in portfolio even when no delivery unit holds lock.

## 5. Task state

| From | Action | To | Guard |
|---|---|---|---|
| TODO | Start | IN_PROGRESS | Assignee, eligible unit/lock or maintenance lane, dependency |
| IN_PROGRESS | Block | BLOCKED | Reason, waiting party, owner |
| BLOCKED | Unblock | IN_PROGRESS | Resolution evidence |
| IN_PROGRESS | Submit work | REVIEW | Deliverable, checklist required, work log if applicable |
| REVIEW | Approve / reviewer | DONE | DoD and test evidence where required |
| REVIEW | Return | IN_PROGRESS | Review comment |
| DONE | Reopen / authorized lead | IN_PROGRESS | Reason, invalidate impacted test/progress, no reopening closed unit |
| Nonterminal | Cancel | CANCELLED | Scope change if mandatory; no silent removal from baseline |
| Any task in prior baseline | Apply approved disposition / lead | Historical revision preserved; active revision or replacement task as appropriate | BR-SC-16; invalid Done not counted; no deleting work logs |

Checklist items do not acquire separate lock. No start new development task on another locked unit through task endpoint, bulk action or API bypass.

## 6. Trial session and feedback state

Trial session: `PLANNED → OPEN → EXPIRED / RETEST_WINDOW → CLOSED`; `OPEN → OPEN` for approved extension/date revision. Retest window stores allowed scope, start/deadline and build. Expiry job uses server timestamps, idempotent key (session/version/deadline); concurrent feedback at deadline handled consistently by authoritative persisted timestamp and transactional gate. If system was down, catch up expiry on recovery; original deadline remains authoritative.

Feedback:

| From | Action / actor | To | Effect |
|---|---|---|---|
| SUBMITTED | Triage / IT | UNDER_REVIEW | Link baseline and build |
| UNDER_REVIEW | Confirm bug/mismatch / IT | CONFIRMED | Severity, task, affected cases |
| UNDER_REVIEW | Need info / IT | NEED_INFO | Clear question and response deadline |
| NEED_INFO | User provides evidence | UNDER_REVIEW | Keep original submitted timestamp |
| UNDER_REVIEW | New scope / IT | CONVERTED_TO_REQUEST | New ticket retains source; no scope modification |
| UNDER_REVIEW | Duplicate/invalid/user error / IT | CLOSED_NON_DEFECT | Reason and canonical link/guidance |
| CONFIRMED | Assign fix / lead | FIXING | Task linked |
| FIXING | Fix verified internally / IT | READY_FOR_RETEST | Build + result |
| READY_FOR_RETEST | Pass / participant or approved verifier | RESOLVED | Evidence, affected case outcome |
| READY_FOR_RETEST | Fail / participant | FIXING | Reopen fix, retest revision if needed |
| CONFIRMED/FIXING | Accept nonblocking risk / Owner + Manager | DEFERRED_KNOWN_ISSUE | Follow-up ticket; never blocking defect without safety mitigation |

Feedback after deadline routes to new request unless within approved retest scope/window. No duplicate request on retry. For application unavailable due to IT, record trial impairment and correct window even in strict mode. User testing timeout does not erase timely reports.

## 7. Incident workflow

`NEW → TRIAGE → QUEUED / IN_PROGRESS → VERIFY → RESOLVED → CLOSED`.

- IT determines severity. S1 starts restoration immediately, logs interruption and notifies Manager. S2 may interrupt with authorized decision; S3/S4 queued to maintenance slot.
- On start of interruption, record affected developer and active task/unit; do not stop unrelated work by default.
- On restoration, close interruption interval, link actual work log, update forecast impact (if any), verify against incident acceptance criteria, resume project task when appropriate.
- Recurrence after closed incident creates linked ticket. Post-incident review for critical cases records cause, remediation, preventive tasks, and impact. Security-sensitive detail remains restricted.

## 8. Notifications and deadlines

| Trigger | Audience | Action |
|---|---|---|
| Request submitted/routed | Approver or IT reviewer | Review item |
| Revision/reject/defer | Requester | Revise/read decision |
| Scope or schedule approval pending | Authorized approvers | Approve exact version |
| Schedule changed | Business PIC/IT team | See baseline vs forecast and reason summary |
| Task assigned/blocker | Assignee/lead | Start/unblock |
| Trial opened/reminder | PIC/participants | Execute cases before deadline |
| Trial nearing expiry/incomplete | Owner and lead | Review missing cases, no implied extension |
| Feedback disposition/fix | Participant and lead | Verify or create linked ticket |
| Expiry pending triage | IT/Manager | Resolve timely reports |
| Closure/unlock | Requester, owner, team, Manager | See outcome and next unit eligibility |
| Emergency | IT/Manager | Restore and review impact |

Deduplicate notifications by event/version/recipient. Notification failure does not roll back business state; retry and record delivery status. No sensitive payload to recipients outside scope.

## 9. Worked scenarios

**A — Request multi-feature:** Marketing submits 6 items on behalf of 3 branches. IT accepts 3, asks revision on 1, defers 1, rejects duplicate with existing-feature link on 1. Parent displays partial outcome; 3 ready items can move to scope and delivery while others remain visible. Duplicate link may instead be classified LINKED_EXISTING if delivery mapping is known. Neither partial acceptance nor duplicate implies a schedule.

**B — Trial normal:** Unit A has internal tests pass; handover full. Day 1–14 working days. User signs on Day 12. New project remains locked through Day 14. No blockers, release verified, closure accepted. Lock released and unit B may start if committed and ready.

**C — Bug at deadline:** User reports valid wrong transaction total on Day 14 at 16:59 before 17:00. Expiry closes general submission but retains timely feedback. IT confirms blocker next workday, fixes, retests, records revised forecast. Unit remains locked until accepted/suspended safely. No blanket extension for unrelated user feedback.

**D — Strict nonresponse:** User executed 0/10 cases. Deadline reached, no timely blockers, safe staging handoff. Approved strict policy closes without acceptance, unlocks. Application remains staging; no auto-deployment. A later report creates new linked ticket. KPI accepted remains 0 for this unit.

**E — IT environment unavailable:** User loses access during trial due to IT issue. Strict nonresponse does not apply to lost access period; record impairment and approved revised deadline. Restore access, notify PIC, retain original baseline. If risk prevents continuing, suspend safely and replan.

**F — Incident interupsi:** BE handles S1 production outage for 5 hours while FE continues independent UI work in unit A. Incident work log counts 5h once; forecast recalculated based on critical dependencies. Manager sees delay cause; baseline unchanged.

**G — Large project:** Project HRIS has release R1 employee master and R2 leave. R1 closed accepted; R2 not started. Manager can schedule unrelated urgent unit B first. Parent HRIS still incomplete but no lock from R1. R2 later obtains lock after B closes.

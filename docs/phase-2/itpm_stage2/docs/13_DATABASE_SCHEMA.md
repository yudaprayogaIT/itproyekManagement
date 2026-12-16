# 13 — Database Schema Specification

Logical schema for PostgreSQL + Prisma. Not runnable migration. Table/column names snake_case; Prisma mappings may use camelCase. `id uuid PK` and `created_at timestamptz` default on entities; mutable projections add `updated_at`, `row_version bigint NOT NULL DEFAULT 1`; audit actor on commands. FK suffix `_id`; non-null unless optional marked `?`. Historical records FK RESTRICT, no cascade deletion of business history. State codes follow 05_WORKFLOW; use check constraints or lookup enum with explicit migration. All durations integer minutes; dates `date`, absolute time `timestamptz`, calendar local closing time `time`, IANA zone string. JSONB only snapshots, versioned config, diff/evidence metadata, not substitute for core relationships. UUID not authorization.

## 1. Identity, organization and access

| Table | Core columns (besides id/created_at) | Constraints / index |
|---|---|---|
| users | email, display_name, status, password_hash?, auth_provider, external_subject? | unique normalized email; provider+subject unique when present; disabled sessions revoked |
| sessions | user_id, token_hash, expires_at, idle_expires_at, revoked_at?, last_seen_at | unique token_hash; user/expiry index; no plain token |
| branches | code,name,active | unique code |
| departments | code,name,parent_id?,active | unique code; no cycle |
| teams | code,name,department_id,active,calendar_id? | unique code |
| memberships | user_id, team_id?,department_id?,branch_id?, starts_at,ends_at? | at least one scope, active interval; indexes user/scope |
| skills | code,name | unique code (FE_WEB, FE_MOBILE, BE etc configurable) |
| user_skills | user_id,skill_id,active | unique pair |
| roles | code,name | unique code, seed OU/RQ/BO/BP/DV/IL/IM/EX/SA |
| permissions | code,description | unique action code |
| role_permissions | role_id,permission_id | unique pair |
| role_grants | user_id,role_id,scope_type,scope_key,starts_at,ends_at?,approved_by | typed scope registry; no implicit privilege extension |
| delegations | grantor_id,delegate_id,grant_id,starts_at,ends_at,reason,approved_by | time-bounded, subset of grant |
| routing_rules | source_department_id?,source_branch_id?,target_department_id,approval_policy_id,active | explicit precedence, no ambiguous overlap |
| objects | id,kind,visibility,owner_department_id?,owner_team_id? | id matches domain record, transactional create; kind validated |
| object_grants | object_id,user_id?,role_grant_id?,permission_id?,expires_at? | one principal, scoped access only |

Scope resolution intersection: role permission + grant interval + membership + object visibility + action/state. Use explicit grants for sensitive projects; object registry is not standalone grant. Use indexes on effective grants and membership. Business records have FK to objects where generic collaboration is permitted.

## 2. Application and demand

| Table | Core columns | Constraints / index |
|---|---|---|
| applications | code,name,description,lifecycle,criticality,business_owner_id,technical_owner_id?,primary_team_id,visibility | unique code; status/owner |
| application_modules | application_id,code,name,active | unique app+code |
| features | application_id,module_id?,code,title,description,lifecycle | unique app+code; module belongs to app |
| requests | code,submitted_by,requesting_department_id,business_owner_id?,business_pic_id?,application_id?,proposed_application_name?,type,state,current_version_id?,reviewer_id?,submitted_at?,desired_date?,visibility | unique code; state+submitted_at; owner+state; new app vs existing checks at submit |
| request_origins | request_id,branch_id?,department_id,origin_user_id? | unique logical origin; no null duplicate loophole |
| request_versions | request_id,version_no,header_snapshot,submitted_by,submitted_at?,content_hash | unique request+version; immutable submitted content |
| request_items | request_id,stable_key,current_version_id?,active | unique request+stable_key |
| request_item_versions | item_id,request_version_id,version_no,title,problem,expected_flow,business_rules,expected_output,acceptance_criteria,user_priority | unique item+version; snapshot belongs to same request |
| item_reviews | item_version_id,reviewer_id,decision,reason,defer_until?,canonical_item_id?,decided_at | append-only; current decision derived newest valid event |
| request_item_features | item_id,feature_id,source_review_id | unique item+feature; approved/linked outcome required |
| concept_assessments | request_id?,unit_id?,target_version_id,criteria_snapshot,score?,blocking_gaps,assessor_id | one target; mandatory gates separate from score |
| project_requests | project_id,request_id | unique pair |
| unit_request_items | unit_id,item_id,source_review_id | unique pair; accepted item traceability |

Draft content may be incomplete; publish/submit validation in command. Request state and current version reference updated atomically. Rejected/deferred item not included in approved unit silently. Related request delivery aggregation via unit_request_items + feature scope mappings, not request state.

## 3. Delivery, baseline, task

| Table | Core columns | Constraints / index |
|---|---|---|
| projects | code,title,application_id?,sponsor_id,primary_team_id,category,objective,visibility,internal_approval_id?,predecessor_project_id? | unique code; internal approval before activation |
| delivery_units | project_id,code,title,team_id,mandatory,state,health,waiting_party?,current_scope_id?,current_plan_id?,current_schedule_id?,active_build_id?,actual_start_at?,actual_end_at?,successor_unit_id?,closure_outcome?,release_state | unique project+code; team+state; pointers must refer same unit |
| unit_members | unit_id,user_id,skill_id,assignment_role,starts_at,ends_at? | no overlapping duplicate role; user/unit indexes |
| scope_versions | unit_id,version_no,objective,in_scope,out_of_scope,content_hash,status,source_cr_id?,approved_at? | unique unit+version; approved immutable |
| scope_features | scope_version_id,feature_id,title_snapshot,mandatory,acceptance_summary | unique pair |
| requirement_versions | scope_feature_id,requirement_key,version_no,description,rules,acceptance_criteria,mandatory,process_ref? | unique scope_feature+requirement_key; frozen with scope |
| tech_spec_items | unit_id,scope_version_id,plan_version_id?,category,action,title,description,artifact_ref?,risk?,dependency_notes? | action CREATE/MODIFY/REUSE/NA; artifact repo ref permission checked |
| plan_versions | unit_id,scope_version_id,version_no,status,approved_at?,source_cr_id?,content_hash | unique unit+version; immutable committed |
| tasks | unit_id?,operation_ticket_id?,parent_task_id?,stable_key,active_version_id?,state,assignee_id?,blocked_reason?,waiting_party?,actual_started_at?,done_at?,replacement_of_id? | exactly one unit or operation ticket; parent same target; no cycle |
| task_versions | task_id,version_no,title,description,deliverable,dod,category,phase,skill_id,estimated_minutes,shared_reason?,source_cr_id? | estimate >=0; unique task+version; immutable committed |
| baseline_tasks | plan_version_id,task_version_id,weight_minutes,is_leaf | unique pair; one version per task per plan enforced by task_id denormalized FK or transaction; parent excluded |
| task_requirement_links | task_version_id,requirement_version_id | unique pair; same scope version or explicit retained mapping |
| task_checklists | task_version_id,title,required,sort_order,completed_by?,completed_at? | status history via events; prior revisions preserved |
| task_dependencies | predecessor_task_id,successor_task_id,type,approved_exception_id? | unique pair, no self/cycle |
| task_events | task_id,task_version_id,from_state,to_state,actor_id,reason,occurred_at | task/time index |
| work_logs | user_id,task_id?,task_version_id?,operation_ticket_id?,unit_id?,work_date,category,minutes,start_at?,end_at?,note,correction_of_id?,voided_by? | >0; one canonical activity reference; linked context validated; interval exclusion per person when applicable |
| decision_logs | object_id,category,decision,reason,actor_id,approved_at?,source_version_id? | append-only |
| risks_issues | unit_id,type,severity,description,owner_id,due_date?,state,mitigation | open risk/issue index |

Draft plan can be edited until commit. For modified tasks create version and preserve old task state events; no reusing old Done when new implementation required. Progress computation reads active plan membership plus state applicable to exact task version. Historical progress as-of joins immutable task events and plan effective intervals, never current pointer only.

## 4. Calendar, schedule, capacity, lock

| Table | Core columns | Constraints / index |
|---|---|---|
| work_calendars | name,timezone,active_version_id? | valid IANA timezone |
| calendar_versions | calendar_id,version_no,weekly_pattern_json,effective_from,approved_by | immutable, unique version |
| calendar_days | calendar_version_id,local_date,is_working,open_time?,close_time?,reason | unique date; explicit exception overrides weekly pattern; valid hours |
| resource_availability | user_id,local_date,available_minutes,reserved_minutes,reason,calendar_version_id | unique user/date; >=0; reserve <=available |
| schedule_versions | unit_id,version_no,kind,calendar_version_id,planned_start,planned_end,approved_by?,source_cr_id?,reason,effective_at | kind original/committed/forecast; original once; date ordering |
| schedule_phases | schedule_version_id,phase,start_date,end_date,estimated_minutes?,sequence | start<=end; trial separate phase |
| resource_allocations | schedule_version_id,user_id,skill_id,local_date,allocated_minutes,phase | >=0; sum vs capacity checked at commit |
| unit_dependencies | predecessor_unit_id,successor_unit_id,type,reason | functional/resource sequence; no cycle |
| lock_claims | unit_id,resource_type,resource_id,acquired_at,released_at?,released_reason? | unique active normal claim per resource; history preserved |
| lock_overrides | source_unit_id,target_unit_id,resource_type,resource_id,starts_at,ends_at,approved_by,reason,capacity_impact,revoked_at? | explicit target/resource/window; no wildcard |
| override_uses | override_id,unit_id,started_at,ended_at? | unique active override use per resource (enforce with resource key) |
| hold_episodes | unit_id,previous_state,reason,waiting_party,source_cr_id?,started_at,next_review_at,ended_at?,decision? | one active hold; lock stays |
| forecast_events | unit_id,source_type,source_id,old_schedule_id?,new_schedule_id?,reason,occurred_at | audit forecast separately |

Lock invariant: normal claims unique partial index `(resource_type, resource_id) WHERE released_at IS NULL`. Lock all referenced resource guard rows in stable order (team then sorted person IDs), check override/time and active claims within one transaction; for override record usage and enforce no unapproved overlap; no second normal claim. Resource guard table `resource_guards(resource_type,resource_id PK)` ensures race protection even when no claims exist. Expired override stops new task starts; manager review ongoing task, not silent unlock. All state/claim/unlock in same transaction. Do not rely on Redis or frontend for locks.

## 5. Testing, trial, release

| Table | Core columns | Constraints / index |
|---|---|---|
| builds | unit_id,build_code,commit_ref?,artifact_ref?,environment,scope_version_id,created_by | unique unit+build_code+environment |
| test_case_versions | unit_id,case_key,version_no,scope_version_id,requirement_version_id?,type,expected,steps,mandatory | unique unit+case_key+version |
| test_runs | case_version_id,build_id,trial_case_id?,actor_id,result,actual?,evidence_ref?,executed_at,reason_na? | N/A reason required; immutable result; indexes case/build/date |
| test_invalidations | test_run_id,source_type,source_id,reason,created_by | immutable; stale result excluded unless approved reuse recorded |
| trial_sessions | unit_id,scope_version_id,build_id,policy_version_id,calendar_version_id,business_pic_id,status,active_window_id?,handover_at,duration_workdays | one active session/unit; status OPEN/EXPIRED/RETEST_WINDOW/CLOSED/SUPERSEDED |
| trial_windows | trial_id,version_no,kind,start_date,end_date,deadline_at,reason,approved_by?,scope_snapshot,build_id | immutable original/revised/retest; one current ordinary window |
| trial_participants | trial_id,user_id,participant_role | unique pair; access limited to assigned scope |
| trial_cases | trial_id,test_case_version_id,assignee_id,mandatory,window_id? | unique logical assignment; snapshot |
| trial_feedback | trial_id,window_id,feature_id?,requirement_version_id?,case_version_id?,build_id,submitted_by,received_at,title,expected,actual,steps,state,classification?,severity?,canonical_feedback_id?,converted_request_id?,converted_operation_id? | received_at server generated; index trial+state+received_at; one conversion target |
| feedback_events | feedback_id,actor_id,event_type,reason,payload,occurred_at | append only |
| feedback_tasks | feedback_id,task_id | unique pair |
| trial_impairments | trial_id,from_at,to_at?,cause,affected_cases,approved_by?,evidence | exclude IT-caused downtime with approved revision |
| trial_extensions | trial_id,previous_window_id,new_window_id,cause,approval_id | no backdate; one new window per approved revision |
| acceptances | unit_id,trial_id?,scope_version_id,build_id,actor_id,outcome,signed_at,invalidated_at?,reason | append acceptance + invalidation event; signoff not pass by silence |
| known_issues | unit_id,feedback_id,operation_ticket_id,risk,owner_approval_id,manager_approval_id | blocking issue cannot be accepted without safety gate |
| releases | unit_id,build_id,environment,status,approval_id?,started_at?,verified_at?,rollback_ref?,verification | unique operation key; no implicit deployment on expiry |
| unit_closures | unit_id,scope_version_id,build_id?,outcome,acceptance_id?,release_id?,reason,handoff_snapshot,closed_by?,closed_at,lock_release_at | unique unit; system actor typed; closure immutable |

Timely feedback transaction locks unit then trial, obtains DB clock after lock acquisition, compares <= persisted deadline; stores timestamp with accepted ordinary feedback; late request gets routing result and prefill token/context; retry uses idempotency result. Expiry same lock ordering and checks clock strictly > deadline; cannot erase timely records. Retest window separate scoped permission. Calendar changes never silently recompute persisted deadlines. If downtime or fix impacts build, invalidation evidence required. Deadline processing for open trial even ON_HOLD. One job key per trial/window/deadline/version.

## 6. Change request and rework

| Table | Core columns | Constraints / index |
|---|---|---|
| change_requests | unit_id,code,proposer_id,state,current_revision_id?,source_feedback_id?,classification,applied_at? | unique code; state index; terminal immutable |
| cr_versions | cr_id,version_no,base_scope_id,base_plan_id,base_schedule_id?,proposal_diff,reason,impact_hash?,content_hash,decision_option?,created_by | unique cr+version; proposal/impact bound approval |
| cr_impacts | cr_version_id,component,affected_requirement_id?,action,description,estimated_remaining_minutes?,additional_minutes?,skill_id?,risk,unknown_reason? | structured component; nonnegative minutes; no sum shared duplication |
| cr_task_dispositions | cr_version_id,old_task_version_id,disposition,retest_required,replacement_task_version_id?,invalidated_weight_minutes,reason | unique old task per CR; primary RETAINED/MODIFIED/REPLACED/DISCARDED |
| rework_attributions | cr_version_id,work_log_id,disposition,actual_lost_minutes,reason,approved_by | unique cr+log+disposition; aggregate loss <= valid actual minutes across changes |
| cr_schedule_impacts | cr_version_id,affected_unit_id,base_schedule_id?,forecast_start?,forecast_end?,delta_workdays?,assumptions,unknown_reason? | unique revision+unit; forecast not committed change |
| cr_apply_records | cr_id,cr_version_id,new_scope_id?,new_plan_id?,result,applied_by,applied_at | unique cr; idempotent application |

Atomic apply locks unit + CR in consistent order, compare row_version and base pointers, verify exact dual approval; apply or conflict (reanalysis). Cancel+successor outcome explicit; no stealth replacement. Actual rework attribution validated against corrected work logs; corrections cause new adjustment event rather than rewriting old reports. Keep estimate invalidation and actual lost effort separate.

## 7. Operations and shared services

| Table | Core columns | Constraints / index |
|---|---|---|
| operation_tickets | code,application_id,feature_id?,origin_unit_id?,origin_release_id?,reporter_id,team_id,kind,severity,state,impact,description,assigned_to?,canonical_ticket_id? | unique code, team+severity+state, app+created_at |
| interruptions | operation_ticket_id,unit_id?,task_id?,user_id,start_at,end_at?,reason,approval_id?,forecast_impact_id? | end>=start; one open interruption/person or documented multiple incident allocation; no double-count overlapping intervals |
| interruption_work_logs | interruption_id,work_log_id | unique log association for lost-capacity aggregation |
| approval_policies | code,name,active_version_id? | unique code |
| policy_versions | policy_type,version_no,config,hash,effective_from,approved_by | immutable published; validation per policy schema |
| approval_requests | object_id,target_type,target_version_id,content_hash,policy_version_id,state | version typed and validated; no approval of changed content |
| approval_steps | approval_id,sequence,authority,assigned_user_id?,state | unique approval+sequence+authority; parallel authority supported |
| approval_actions | step_id,actor_id,delegation_id?,action,reason,occurred_at | immutable; unique decision sequence |
| comments | object_id,author_id,body,visibility,edited_from_id? | version edit; sanitized output |
| attachments | object_id,uploaded_by,storage_key,original_name,mime,size_bytes,sha256,scan_state,visibility,status | unique key; download only CLEAN+authorized |
| notifications | recipient_id,event_id,type,object_id,summary,read_at?,delivery_state | unique recipient+event+type |
| audit_events | actor_id?,actor_type,action,object_id?,correlation_id,reason,masked_diff,occurred_at | append-only; time/object index |
| domain_events | object_id,event_type,version,payload,occurred_at | unique event identity; append-only, authorized payload projection |
| outbox_jobs | event_id?,job_type,dedupe_key,payload,run_at,state,attempts,lease_until?,last_error?,completed_at? | unique dedupe_key; index state+run_at; leased retry |
| idempotency_keys | actor_key,route_key,key,body_hash,response_status,response_ref,expires_at | unique actor+route+key; transactional store; same key different body conflict |
| roadmap_publications | unit_id,published_by,summary_payload,version_no,published_at,withdrawn_at? | only approved sanitized fields, revoke immediately |
| report_snapshots | report_type,filters,as_of,metric_version,payload,created_by | P1 immutable; permission-filter at access |

## 8. Transaction patterns and indexes

Example constraint (illustrative SQL, actual migration after model review):
```sql
CREATE UNIQUE INDEX lock_claim_active_unique
ON lock_claims(resource_type, resource_id) WHERE released_at IS NULL;
CREATE UNIQUE INDEX unit_closure_unique ON unit_closures(unit_id);
CREATE UNIQUE INDEX job_dedupe_unique ON outbox_jobs(dedupe_key);
CREATE INDEX trial_feedback_pending ON trial_feedback(trial_id, state, received_at);
```

For pointer same-parent relationships use composite unique `(unit_id,id)` and composite FK where feasible; where typed registry or cross-row policy cannot be expressed as FK, enforce transaction + integration test, not trust UI. Prisma migration raw SQL for partial indexes/checks as needed; maintain SQL in migration history. Serializable transaction for complex concurrency or explicit ordered row locks; bounded retry on serialization conflict/deadlock, use same idempotency key. No network calls inside transactions. Atomic outbox write together with domain update.

## 9. Historical metric definitions

- Submitted requests: first submission in [start,end); item counts separate. Backlog as-of: reconstruct state at period end, not current status. Lead time: submission to verified release (exclude unreleased from average; report count). Review time first IT review minus official submission.
- Active unit lock time elapsed vs logged actual minutes; do not equate. Capacity by person/day minus reserve/absence; actual work categories mutually exclusive per log. Interruption interval union per person for elapsed unavailability; actual lost capacity only linked work minutes attributable to planned work, not sum both.
- On-time accepted delivery: accepted closures by baseline due date / accepted closures in cohort, plus separate target completion rate using units due in period incl. unfinished. Show original and latest committed. Without acceptance never accepted success. Zero denominator N/A.
- Development progress formula BR-PL-08; QA/UAT executed and pass separate, N/A reported. CR additional estimate by approved applied revision; discarded actual from rework attribution; do not add invalidated estimate to actual. Historical metrics use event effective timestamps and permission scope; report snapshot P1 freezes payload and definitions.

## 10. Migration and validation order

Identity/registry → request/approval → project/scope/plan/task → calendar/schedule/lock → quality/trial/release → CR/rework + operations → reporting/jobs. Seed only roles/permissions/category/default policy draft, not fake users/password. Test duplicate claims, simultaneous CR, deadline boundary, historical read, scoped queries, dangling relationships and rollback. Review physical schema before writing migrations; no database created by this document.

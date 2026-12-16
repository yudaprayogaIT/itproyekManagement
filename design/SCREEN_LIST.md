# Screen List

Registry mengikuti docs/phase-2/itpm_stage2/docs/10_INFORMATION_ARCHITECTURE.md §2. Semua halaman P0 menurut IA. ID adalah referensi desain; akses route dan objek mengikuti permission.

| ID | Grup | Halaman | Route |
|---|---|---|---|
| S01 | Akses | Login | /login |
| S02 | Workspace | Dashboard | /dashboard |
| S03 | Workspace | My Work | /my-work |
| S04 | Permintaan | My/Department Requests | /requests |
| S05 | Permintaan | New Request | /requests/new |
| S06 | Permintaan | Request Detail | /requests/[id] |
| S07 | Demand | Request Inbox | /it/requests |
| S08 | Demand | Demand/Ready Backlog | /it/backlog |
| S09 | Registry | Applications | /applications |
| S10 | Registry | Application Detail | /applications/[id] |
| S11 | Delivery | Projects | /projects |
| S12 | Delivery | New Project | /projects/new |
| S13 | Delivery | Project Detail | /projects/[id] |
| S14 | Delivery | Delivery Unit Detail | /projects/[id]/units/[unitId] |
| S15 | Registry | Feature Detail | /features/[id] |
| S16 | Delivery | Task Board | /tasks |
| S17 | Delivery | Task Detail | /tasks/[id] |
| S18 | Delivery | Timeline | /timeline |
| S19 | Delivery | Workload | /workload |
| S20 | Delivery | Change Request Detail | /changes/[id] |
| S21 | Quality | Testing & Trial | /quality |
| S22 | Quality | Trial Detail / My UAT | /trials/[id] |
| S23 | Quality | Feedback Detail | /trials/[id]/feedback/[feedbackId] |
| S24 | Operations | Maintenance & Incidents | /operations |
| S25 | Operations | Incident Detail | /operations/[id] |
| S26 | Portfolio | IT Roadmap | /roadmap |
| S27 | Portfolio | Reports | /reports |
| S28 | Permintaan | My Approvals | /approvals |
| S29 | Workspace | Notifications | /notifications |
| S30 | Settings | Organization | /settings/organization |
| S31 | Settings | Access | /settings/access |
| S32 | Settings | Calendars | /settings/calendars |
| S33 | Settings | Policies | /settings/policies |
| S34 | Settings | Templates | /settings/templates |
| S35 | Settings | Audit | /settings/audit |

Tab, modal, dan state tidak menambah route baru. Detail memakai UUID dan menampilkan nomor bisnis yang mudah dibaca.


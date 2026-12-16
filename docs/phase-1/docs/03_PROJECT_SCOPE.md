# 03 — Project Scope

Versi 1.1-draft | 16 Desember 2026

## 1. Scope organisasi

Satu perusahaan, multi-cabang, multi-departemen, multi-team. Software Development sebagai pilot, ERP/Hardware belum menjalankan workflow spesifiknya pada P0. Kedua developer merupakan resource awal, bukan constraint database permanen. User resmi, origin user dan business owner dipisahkan. Platform dan stack belum dikunci.

## 2. Scope P0 (MVP)

P0 menyediakan lifecycle yang utuh dengan implementasi sederhana. FR detail di dokumen 07; semua P0 perlu AC yang lulus sebelum go-live.

| Paket | Deliverable minimum | Batas implementasi P0 |
|---|---|---|
| Organization & Access | User, team, branch, department, roles, membership, delegation/routing | Tidak perlu SSO eksternal jika belum tersedia; auth aman wajib |
| Application Registry | Aplikasi existing/proposed, module opsional, feature identity, owner, lifecycle | Histori release/ticket dasar; bukan CMDB lengkap |
| Request | Draft, item dinamis, attachments, source, approval, review, revision, reject/defer/merge/link | Review per item dan status agregat; deteksi duplikat dengan pencarian/manual link |
| Requirements | Readiness checklist, scope, requirement/AC versi, decision log | Flow/diagram via attachment atau Markdown; tidak perlu BPMN designer |
| Technical planning | Kategori FE/BE dan shared, design item create/modify/reuse/NA, WBS, estimate | Template dasar; detail kode/schema bisa berupa link/attachment |
| Project/Delivery | Project, unit/release, members, scope, milestone, task/checklist, dependencies | Tidak perlu program management kompleks |
| Queue/Schedule | Demand/ready backlog, priority/ranking, kalender, baseline/revisi/forecast, Gantt dasar | Manager menyusun jadwal manual dengan conflict warning; tidak perlu auto optimizer |
| Resource | Kapasitas individu, reserve/cuti, lock, override, simple work log | Perhitungan jam/hari sederhana, bukan timesheet payroll |
| Quality | Self/cross/integration check, test cases/results, build, internal gate | Bukti manual atau link automated test, bukan test runner |
| Trial | 14 hari kerja default, strict/flexible, deadline, peserta, reminder, feedback, triage, retest | Notifikasi in-app dan scheduler; retry/idempotency wajib |
| Acceptance/Closure | Sign-off, release state, checklist, outcome, release lock | Bukti serah terima terstruktur; bukan tanda tangan tersertifikasi |
| Maintenance/Incident | Severity, queue, assignment, verification, interruption | Jalur emergency dapat memotong jadwal dengan audit |
| Governance | CR versi dan diff scope, impact FE/BE, disposition/rework, hold/suspend/replan, total redesign decision, approval, risk/issue dasar, audit | Impact manual terstruktur dan preview jadwal; bukan workflow engine bebas |
| Reporting | Portal, IT dashboard, management dashboard, periode/as-of, filter, drill-down | Rekap dasar dari histori, printable view; export formal PDF/XLSX dan snapshot immutable P1 |

## 3. P1 — setelah MVP stabil

| Deliverable | Nilai |
|---|---|
| Priority scoring berbobot configurable dan simulasi ranking | Memperjelas trade-off demand |
| Advanced capacity planning, critical path, what-if scheduling | Forecast lebih realistis |
| RTM lengkap dan coverage matrix | Audit requirement–task–test |
| Advanced risk register dan dependency impact | Early warning lintas proyek |
| Report snapshot immutable dan export PDF/Excel | Laporan resmi management |
| Maintenance analytics, tech debt dan cost | Mengukur beban aplikasi existing |
| Business benefits tracking dan survey | Mengukur hasil bisnis, bukan sekadar delivery |
| Advanced approval designer dan notification/escalation | Fleksibilitas workflow tanpa coding |

P0 tetap memiliki hubungan requirement/task/test, risiko dasar, histori, priority manual dan kalkulasi kapasitas sederhana. P1 meningkatkan kemampuannya, bukan membuat fitur dasar pertama kali.

## 4. P2 — kandidat future enhancement

GitLab issue/MR/commit integration, calendar integration, email/WhatsApp integration, AI-assisted analysis/WBS/report, auto scheduling, knowledge base, budget management, perluasan ke tim ERP dan Hardware, integrasi SSO jika belum diperlukan di P0. Prioritas ditentukan ulang setelah pilot; bukan komitmen delivery.

## 5. Out of scope

- Git repository hosting, CI/CD runner, automated testing engine, source code editor.
- Payroll, absensi, penilaian karyawan, employee surveillance atau keystroke monitoring.
- IT asset inventory penuh, procurement, ERP helpdesk penuh, hardware ticket workflow khusus.
- SaaS multi-tenant lintas perusahaan, billing subscription, marketplace.
- Chat real-time pengganti WhatsApp/Slack dan document collaboration editor.
- AI wajib, automated approval tanpa otoritas, auto-release produksi saat trial timeout.
- Penggantian sistem ERP atau aplikasi bisnis existing.

## 6. Rollout internal (urutan kemampuan, tanpa tanggal fiktif)

| Increment | Scope build | Exit gate |
|---|---|---|
| A — Foundation | Organization/auth, application, request/routing, review | Permission/routing/test negatif lulus |
| B — Planning | Requirement/scope/WBS, project/unit, schedule/lock, CR proposal/impact/approval | Baseline/version, stale CR, conflict dan lock race teruji |
| C — Execution & quality | Task/worklog, rework, CR apply/hold/suspend/replan, internal test, trial/feedback/closure | Simulasi CR tengah development, scope creep, trial normal, bug tepat waktu, timeout, retest, expiry race lulus |
| D — Operations & insight | Maintenance, interruption, reports termasuk scope change/rework, audit | KPI dapat direkonsiliasi, emergency flow, scope revision dan historical as-of lulus |
| E — Pilot | Migrasi backlog awal, training, UAT sistem sendiri | Acceptance P0, data permission, recovery test dan keputusan go-live |

Increment A–D bukan release publik yang terpisah wajib; bisa dipilot internal terbatas. P0 production launch memerlukan seluruh safety gate dan workflow inti. Tidak mengurangi testing/closure demi mempercepat rilis.

## 7. Migrasi dan adopsi

IT menginventarisasi aplikasi, active work dan approved backlog existing. Masukkan request historis hanya bila masih relevan, label sumber dan tanggal yang diketahui. Data yang belum diketahui ditandai unknown; jangan merekayasa actual start, acceptance atau baseline lama. Project in-flight dapat di-onboard dengan baseline migrasi terpisah dan approved exception, bukan berpura-pura mengikuti gate sejak awal. Pastikan satu active unit atau exception sah. Beri pelatihan singkat kepada requester resmi dan Business Owner, termasuk trial deadline dan jalur emergency. Tetapkan tanggal cutover kanal permintaan dengan persetujuan perusahaan.

## 8. Scope change untuk produk ini

Tambahan kebutuhan setelah tahap 1 direview harus dicatat dengan dampak terhadap FR, BR, AC, security, effort FE/BE dan roadmap. P1/P2 tidak masuk P0 tanpa persetujuan scope dan re-estimasi. Setiap usulan baru diklasifikasikan: gap P0, perubahan P0, atau enhancement. Gap implementasi terhadap spesifikasi diselesaikan dalam scope; enhancement tidak otomatis menjadi P0.

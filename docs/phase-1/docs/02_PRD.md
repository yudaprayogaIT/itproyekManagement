# 02 — Product Requirements Document (PRD)

Versi 1.1-draft | 16 Desember 2026 | Produk: IT Project & Request Management System

## 1. Executive summary

Website internal untuk mengelola kebutuhan pengembangan dan maintenance dari cabang/departemen hingga review, scope, technical breakdown, penjadwalan, development, internal testing, trial, release, closure dan reporting. Tahap awal berfokus pada Software Development (dua developer, FE dan BE), dengan struktur tim dinamis agar kelak dapat mencakup ERP dan Hardware. Sistem satu organisasi dengan banyak cabang dan departemen; bukan SaaS multi-tenant dalam scope P0.

Masalah utama: demand tidak terukur, user menyederhanakan kompleksitas, perubahan scope tanpa kontrol, kapasitas developer terbatas dan pekerjaan maintenance mengganggu timeline. Solusi utama: gate kesiapan, scope per fitur, WBS, satu unit delivery aktif, trial default 14 hari kerja, dan reporting historis.

## 2. Stakeholder dan batas tanggung jawab

- Departemen/cabang menyusun masalah, proses, business rules, tujuan, daftar kebutuhan dan kriteria penerimaan. Pengajuan resmi melalui departemen berwenang; kebutuhan beberapa cabang bisa dihimpun. IT membantu review, bukan menetapkan kebijakan bisnis sepihak.
- Developer melakukan analisis teknis, estimasi, development, pengujian, perbaikan, deployment dan maintenance. Frontend menangani web/mobile; backend menangani database/API/integrasi. Tidak ada dedicated QA.
- IT Manager mengendalikan prioritas, komitmen jadwal, exception dan closure sesuai workflow. Business Owner menyetujui kebutuhan, scope dan penerimaan dari sisi bisnis. Administrator mengatur sistem, tidak otomatis menjadi approver bisnis.
- Direksi melihat ringkasan strategis sesuai visibility, tidak harus melihat schema/API internal.

Rincian: [Vision](01_PRODUCT_VISION.md), [Permission](06_ROLE_PERMISSION_MATRIX.md).

## 3. Model domain konseptual

| Entitas | Definisi | Relasi dan batas |
|---|---|---|
| Organization/Branch/Department/Team | Struktur perusahaan dan unit kerja | User dapat menjadi anggota beberapa unit; scope izin tidak otomatis sama |
| Application | Produk/sistem yang hidup jangka panjang | Bisa diusulkan sebelum ada master; satu aplikasi dapat memiliki banyak proyek |
| Module | Pengelompokan fitur | Opsional; milik aplikasi |
| Request | Pengajuan kebutuhan resmi | Memiliki origin, requester, owner, dokumen dan banyak item; bukan task atau janji jadwal |
| Request Item | Kebutuhan awal dari user | Keputusan dan revisi per item; bisa dipetakan ke banyak feature |
| Feature | Fungsionalitas yang dirancang IT | Dapat digunakan oleh banyak request dan berubah melalui project/release |
| Requirement | Aturan/hasil bisnis yang harus dipenuhi | Versi, acceptance criteria dan hubungan ke feature |
| Project | Wadah inisiatif dengan tujuan dan scope | Bisa terkait banyak request dan satu/lebih aplikasi; proyek internal boleh tanpa request user |
| Delivery Unit | Unit eksekusi dan lock | Satu proyek kecil (single unit) atau release/phase yang dapat diterima mandiri; tidak ada double lock pada parent |
| Scope Baseline | Versi scope yang disetujui | Terikat unit delivery; menandai in/out scope, requirement dan target acceptance |
| Technical Design | Rencana solusi teknis | Create/modify/reuse/not applicable untuk database/API/UI/dll, versi, asumsi |
| Task/Checklist | WBS yang dapat diassign dan diuji | Milik satu unit atau operational ticket; bisa mendukung banyak feature/requirement, effort dihitung sekali |
| Schedule | Estimasi, komitmen baseline, revisi, forecast, aktual | Per unit dan phase; versi awal tidak ditimpa |
| Resource Allocation/Lock | Alokasi waktu dan hak memulai unit | Per tim dan individu; lock bukan jam kerja aktual |
| Test Case/Result | Skenario dan bukti pengujian | Requirement, versi build, pelaksana, hasil, defect |
| Trial Session/Feedback | Jendela pengujian bisnis dan laporan | Per unit/release, deadline work calendar, klasifikasi, retest |
| Acceptance/Closure | Keputusan penerimaan dan penutupan | Outcome berbeda dari release state; mendukung tanpa acceptance |
| Maintenance/Incident Ticket | Pekerjaan pasca-rilis dan operasional | Terhubung aplikasi/feature/versi asal; bukan reopen otomatis |
| Interruption/Work Log | Gangguan dan effort aktual | Waktu, resource, ticket, dampak, kategori; tidak double-count |
| Change Request/Decision | Perubahan scope dan kesepakatan | Versi proposal, impact per FE/BE, disposition pekerjaan, approval, baseline baru, hold/replan dan audit |
| Risk/Issue/Dependency | Risiko, masalah dan ketergantungan | Owner, severity, status, mitigasi |

Relasi konseptual utama:

```mermaid
flowchart TD
  R[Request] --> I[Request items]
  I --> F[Feature]
  A[Application] --> M[Module opsional]
  A --> F
  M --> F
  R --> P[Project]
  P --> U[Delivery unit]
  F --> U
  U --> S[Scope baseline]
  S --> B[Requirements]
  B --> T[Technical design dan tasks]
  U --> C[Schedule dan resource lock]
  B --> Q[Test cases]
  T --> Q
  Q --> V[User trial]
  V --> H[Acceptance dan closure]
  H --> N[Ticket baru jika masalah pasca-closure]
```

Diagram menunjukkan hubungan konseptual, bukan skema database final. Feature registry menyimpan identitas produk; scope unit menyimpan versi perubahan feature yang akan dikirim agar proyek berikutnya tidak mengubah histori proyek lama.

## 4. Jenis pekerjaan dan jalur

| Jalur | Contoh | Proses |
|---|---|---|
| Standard development | New application/module/feature, enhancement, integration | Full gate, WBS, internal test, trial, closure |
| Quick task | Typo, perubahan kecil dengan risiko rendah | Review, scope ringkas, effort, test dan acceptance sesuai kebijakan; bukan bypass lock |
| Internal IT | Refactor, keamanan, migrasi | Internal sponsor dan approval, jalur standar atau quick menurut risiko |
| Maintenance | Bug existing nonkritis, support dan rutin | Triage, queue, fix, verification, close |
| Emergency | Gangguan kritis operasional/keamanan/data | Triage segera, interruption, restore, verify, review |

IT dapat mengubah klasifikasi dengan alasan. New application tidak harus memiliki application ID saat submit; nama usulan dan target pengguna wajib. Usulan aplikasi dibuat Planned setelah keputusan sesuai workflow. Semua jalur tercatat; jalur darurat tidak boleh dipakai untuk menyelundupkan fitur baru.

## 5. Alur end-to-end

1. Requester resmi memasukkan pengajuan dan daftar item, sumber kebutuhan, owner, PIC, konsep, flow, urgency, requested date dan attachment. Sistem menjalankan validasi routing departemen.
2. Approval departemen jika berlaku; IT menerima inbox dan melakukan triage. Request/tiap item dapat diterima untuk analisis, dikembalikan, ditolak, digabung, ditunda atau ditautkan pekerjaan existing.
3. Readiness assessment: identifikasi feature/module, aturan bisnis, requirement, in/out scope, dependency dan acceptance criteria. Konsep belum lengkap tidak masuk development-ready.
4. Business Owner dan IT menyetujui scope; developer merancang solusi, WBS, estimasi FE/BE dan kebutuhan QA/release. Rencana dikembalikan untuk revisi bila ada dampak scope material.
5. Development-ready masuk backlog. Manager menetapkan prioritas, resource, baseline dan jadwal. Sistem memeriksa kalender dan ketersediaan; tanggal backlog hanya estimasi.
6. Start unit melewati gate kesiapan dan lock tim. FE/BE dapat bekerja paralel dalam unit yang sama. Catat work log, blocker, perubahan dan interupsi.
7. Setelah coding selesai, developer self-test, cross-test dan integration/regression test. Hasil terhadap build yang sama, bug ditangani; internal test gate sebelum handover.
8. Handover build, akses, data, panduan, test cases dan business PIC. Trial berlangsung default 14 hari kerja. Team lock tetap aktif, no new development secara default.
9. Feedback tepat waktu ditriage terhadap baseline. Bug/mismatch valid ditangani dalam unit; fitur baru menjadi request baru atau CR formal, bukan revisi bebas.
10. Pada expiry, outcome dicatat. Jika acceptance valid dan release/verifikasi siap, close accepted; jika user tidak menguji/menyetujui, strict default mengakhiri trial tanpa acceptance dan tidak mengunci tim hanya karena user diam (lihat BR-TR-07/BR-CL-03). Bug blocking valid yang masuk sebelum deadline tetap menghalangi closure normal.
11. Closure melepaskan lock secara atomic; feedback pasca-closure wajib ticket baru. Unit selanjutnya dapat start bila siap dan dijadwalkan. Project parent baru complete setelah semua unit mandatory selesai dan outcome direview.
12. Dashboard merekap request, feature, phase, progress, kapasitas, maintenance, UAT, outcome dan delay dari histori.

Detail transisi ada di [Workflow](05_WORKFLOW.md).

## 6. Modul dan layar produk

| Area/menu (usulan) | Layar dan interaksi utama | Role utama |
|---|---|---|
| User workspace | Dashboard, new request, my/department requests, approvals, UAT, IT roadmap, notifications | Requester/Business PIC/Owner |
| IT workspace | My Work, inbox, triage, review, demand backlog, development backlog | IT Reviewer/Developer/Lead |
| Applications | List/detail, modules, features, linked requests/projects, release dan maintenance history | IT, user terbatas |
| Projects | Portfolio, create/internal project, detail, delivery units, scope, milestones | IT/Manager |
| Project detail | Overview, scope/requirements, technical design, WBS, schedule, tests/trial, decisions, risks/issues, activity | IT; tab business untuk user |
| Task workspace | List/board, assignee, dependency, checklist, effort, work log, test link | Developer |
| Planning | Roadmap/Gantt, queue, baseline/revision, capacity FE/BE, lock dan override | IT Lead/Manager |
| Quality | Internal test results, trial sessions, feedback triage, retest, acceptance, release checklist, closure | Developer/Business PIC/Owner |
| Maintenance | Ticket list, severity, priority, incident/interruption, linked application | IT/Requester sesuai scope |
| Reports | Weekly/monthly/quarterly/custom, request/portfolio/delivery/workload/trial/maintenance | IT/Manager/Executive |
| Settings | Organization, memberships, routing, roles, calendars, categories, policy, templates, audit | Admin/policy owner |

UI tidak wajib punya menu terpisah untuk setiap domain. Satu layar detail bisa menggabungkan beberapa tab dan menampilkan tindakan berdasarkan state/permission. Informasi yang tidak punya izin tidak boleh terkirim dari API.

## 7. Request detail dan scope

### Input user

Header: judul, jenis, masalah dan proses saat ini, tujuan/manfaat, departemen pemohon, origin cabang/departemen (bisa banyak), business owner/PIC, target user, desired date (bukan komitmen), urgensi dan alasan, aplikasi existing atau nama usulan, attachment. Item berulang: nama, masalah/tujuan spesifik, alur, business rules, expected output, acceptance criteria awal, prioritas user dan dependency yang diketahui. Draft boleh tidak lengkap; submit resmi harus memenuhi checklist wajib sesuai jenis.

### Review IT

Masing-masing item mempunyai keputusan, reviewer, alasan, timestamp, riwayat versi dan mapping ke feature. Status parent adalah agregasi keputusan (lihat Workflow); mixed decision = partial, bukan otomatis seluruh scope disetujui. Kebutuhan yang deferred tetap dapat direview pada waktu lain dan tidak menahan item siap.

### Feature detail

Nama/module, user story atau kebutuhan, in/out scope, requirement dengan ID, process flow, acceptance criteria, priority, owner, related request items, technical design, task links, test coverage, delivery unit dan release. Scope baseline membekukan versi yang disetujui untuk unit tersebut; feature registry dapat berkembang tanpa mengubah baseline historis.

## 8. Technical planning dan estimasi

Developer memilih kategori pekerjaan: analysis, architecture, UI/UX, database, backend, API, web, mobile, integration, security, infrastructure/DevOps, data migration, test, UAT support, documentation/training, release. Template bersifat opsional. Setiap technical design item menyatakan perubahan/ reuse/NA, alasan, dependency, risiko dan deliverable. Detail schema/endpoint boleh berupa referensi dokumen repo, bukan harus disalin ke website.

Task minimal: judul, deskripsi/deliverable, acceptance/done criteria, kategori, assignee/resource skill, estimasi effort, dependency, planned/actual, status, checklist, feature/requirement links (atau alasan shared/operational). Pecah task yang sulit diestimasi atau terlalu besar; checklist untuk langkah kecil. Work breakdown bukan daftar baris kode.

Contoh satu fitur Pengajuan Cuti: 1 item request → beberapa requirement (saldo, tanggal, approval, audit) → task schema/migration 6h, business logic 16h, API 12h, web/mobile UI 20h, permission 6h, integrasi 8h, testing 12h, UAT support 8h, dokumentasi/release 4h. Total ilustrasi 92 jam; jika ada task bersama, dihitung sekali dalam total unit. Effort tidak sama dengan durasi kalender. FE 28 jam dan BE 64 jam dengan kapasitas efektif masing-masing 5 jam/hari bukan otomatis 10 hari; BE sendiri membutuhkan minimal 13 hari kerja, sebelum dependency tambahan dan trial. Pembagian FE/BE pada contoh merupakan asumsi ilustratif.

Estimasi kasar boleh berupa rentang. Baseline resmi memakai nilai planning terpilih dan asumsi, bukan janji berdasarkan best case. Estimasi tersisa diperbarui terpisah; histori estimasi awal dipertahankan.

### 8.1. Change Request & rework control (P0)

Scope baseline yang telah disetujui menjadi kontrak kerja unit delivery. User tidak dapat mengubah requirement/AC secara langsung. Baik user berwenang maupun IT dapat mengajukan perubahan dengan alasan, pengusul, sumber kebutuhan, scope lama vs usulan dan kebutuhan bisnis. Clarification yang tidak mengubah kesepakatan dicatat sebagai decision; bug/mismatch terhadap baseline aktif ditangani sebagai defect; perubahan material termasuk perubahan konsep, penggantian fitur, perubahan acceptance criteria, effort, risiko atau jadwal resmi mengikuti CR. Pada trial, fitur tambahan/perubahan konsep default menjadi ticket baru; exception membutuhkan persetujuan dua sisi. Setelah closure, selalu ticket baru.

IT melakukan analisis atas versi proposal yang sama: kebutuhan ditambah/diubah/dihapus, perubahan database/API/BE/FE/web/mobile/integrasi/keamanan/data migration, dependency, pekerjaan lama yang tetap berguna atau perlu diganti, estimasi tersisa dan tambahan per developer/fase, risiko, regression, UAT, jadwal dan proyek lain terdampak. Analisis dapat menghasilkan opsi continue original, defer ke release berikutnya, approve, suspend/replan atau cancel/replacement. Keputusan material membutuhkan Business Owner dan IT Manager; developer tidak boleh memulai implementasi konsep baru sebelum CR disetujui dan diterapkan. Approval terikat pada versi proposal, impact dan baseline yang dianalisis; perubahan salah satunya mewajibkan review ulang.

**Data konseptual tambahan:** change request, change revision, change impact per requirement/task/resource, decision/approval, task disposition, rework attribution terhadap work log, hold episode, schedule impact dan baseline revision. Detail schema ditentukan Tahap 2. Task lama tidak dihapus. Disposition primer: RETAINED, MODIFIED, REPLACED atau DISCARDED; retest_required adalah flag terpisah. Task pengganti memiliki ID baru dan referensi asal, CR dan requirement. Pekerjaan shared dihitung sekali. Estimasi lama yang tidak lagi relevan dan jam aktual yang tidak terpakai adalah metrik berbeda.

**Perhitungan ilustratif (development saja):** scope v1 240 jam bobot estimasi; task Done berbobot 168 jam (70%). CR mengeluarkan 48 jam bobot task Done dan menambah 104 jam bobot task baru. Scope v2 = 240 − 48 + 104 = 296 jam; bobot Done valid = 168 − 48 = 120 jam; progress v2 = 120/296 = 40,54%. Estimasi tersisa baseline v2 176 jam; forecast aktual dapat berbeda. Jam aktual yang telah terpakai untuk bagian yang dibuang harus berasal dari work log (misal 40 jam), bukan otomatis 48 jam. Jam tersebut tidak ditambahkan ulang ke future effort. Apabila 104 jam mencakup QA/UAT, pisahkan bobot development dari effort fase lain sebelum menghitung progress. Untuk semua fase, laporan effort menggunakan total leaf task dan work log unik.

**Waiting for revised concept:** bagian terdampak dapat diblokir saat CR masih dianalisis; pekerjaan independen tetap berjalan sesuai baseline. Jika konsep inti tidak lagi jelas, Manager menetapkan ON_HOLD dengan pihak yang ditunggu, target review dan alasan. Lock tetap berlaku sampai keputusan suspend/cancel/closure/override sah. Target eskalasi usulan 5 hari kerja (configurable, bukan perpanjangan trial); tidak ada unlock otomatis. Jika ditangguhkan, simpan branch/build/data migration state, risiko, pekerjaan tersisa, jadwal lama dan handoff aman; kemudian lepas lock secara atomik. Setelah konsep matang, lakukan readiness/impact/approval ulang, masuk backlog dan jadwalkan sesuai prioritas terkini, bukan otomatis mengambil alih proyek baru yang aktif.

**Total redesign:** Manager dan Business Owner harus menilai apakah perubahan masih layak sebagai versi scope unit yang sama, release baru, atau pembatalan dan unit/project pengganti. Rekam pekerjaan yang ditinggalkan, biaya/effort yang sudah terjadi, risiko, keputusan, successor link dan dampak terhadap backlog. Tidak menghapus histori atau menyatakan proyek lama sukses jika dibatalkan. Unit pengganti memperoleh lock sendiri setelah memenuhi gate; tidak boleh diam-diam memanfaatkan lock lama untuk scope yang belum disetujui.

**Schedule:** perubahan disetujui menghasilkan baseline scope/WBS baru dan bila perlu jadwal committed revisi. Preview dampak jadwal per developer, dependency, kalender, reserve, retest/release dan unit berikutnya. Jadwal forecast boleh berubah dengan alasan tanpa mengubah committed date; committed date unit lain tetap sampai Manager menyetujui revisinya. Beri notifikasi stakeholder terdampak dan tampilkan baseline awal, committed terbaru dan forecast. Jika analisis masih menunggu konsep, tampilkan uncertainty dan waiting time, bukan tanggal pasti palsu.

**UI:** tab Change Requests menampilkan diff scope, status, alasan, impact, opsi keputusan, history approval dan linked rework. User melihat ringkasan bisnis, kategori pekerjaan dan dampak jadwal; IT melihat detail teknis; Manager melihat rework aktual, estimasi tambahan, work discarded, waiting time dan dampak portofolio. Tidak perlu workflow engine bebas atau analisis otomatis kompleks pada P0.

## 9. Pengujian dan trial

Internal test minimum sesuai risiko: self-test FE/BE, cross/integration, permission dan data scope, validasi, regression, migration/rollback bila relevan, error handling, dokumentasi dan build identification. Hasil Failed/Blocked pada kriteria wajib mencegah trial. Tidak memerlukan role QA khusus.

Trial default 14 hari kerja sesuai kalender unit. Durasi khusus harus disetujui sebelum start dan terhubung policy. Strict default: tidak ada tambahan hari hanya karena user tidak test. Flexible: dapat diberikan approval eksplisit. Tidak ada auto-pass karena diam. Bug valid blocking yang dilaporkan sebelum deadline tetap diperbaiki dan diuji ulang; tidak otomatis reset 14 hari. IT-caused unavailability dipisah dari kelalaian user. Default gate memblokir development baru untuk kedua anggota tim sampai unit selesai; aktivitas maintenance dan emergency melalui kebijakan terpisah.

Hasil trial dan hasil release berbeda. Release staging/pilot/production dicatat beserta versi. Jika tanpa acceptance, tidak otomatis publish ke production. Release aplikasi kritis wajib memenuhi gate keamanan/acceptance sesuai kebijakan; proyek tanpa acceptance dapat ditutup secara administratif dan disimpan di staging atau pilot sesuai keputusan keselamatan.

## 10. Dashboard, metrik dan laporan

### User

Request status per item, revision action, scope yang diterima/ditunda, estimated/committed/forecast date, roadmap publik, progress pengembangan dan trial terpisah, deadline dan test cases, feedback dan acceptance. Tidak melihat detail technical spec sensitif, private comment, workload orang lain atau proyek rahasia.

### IT/Manager

Inbox aging, demand backlog vs ready backlog, active unit dan lock, schedule baseline/forecast/actual, workload per developer, dependency dan issue, interruption, trial nearing expiry, test execution, outcome closure, maintenance severity, application burden. Tampilkan data as-of, periode, filter, definisi metrik dan drill-down sesuai izin.

| Metrik | Definisi bisnis |
|---|---|
| Development progress | Bobot baseline task Done / total bobot task development dalam scope aktif, tanpa checklist double-count; task test/UAT phase dilaporkan terpisah |
| UAT execution | Test cases wajib yang sudah dieksekusi / total wajib; pass rate terpisah (passed / executed), blocked dihitung sebagai belum selesai untuk gate |
| Lead time | Waktu submit resmi sampai closure, outcome dibedakan; tampilkan median dan jumlah sampel |
| Cycle time | Waktu actual start unit sampai closure; phase duration dan waiting time terpisah |
| Backlog aging | Hari sejak masuk backlog terkait sampai as-of, kalender didefinisikan pada laporan |
| On-time delivery | Accepted dan released units selesai ≤ baseline committed finish / accepted dan released units dalam cohort periode; tampilkan versi baseline awal dan terbaru, serta open overdue terpisah |
| Schedule variance | Actual end atau forecast end dikurangi baseline end dalam working days yang disepakati |
| Capacity | Jam kerja tersedia per individu dikurangi cuti/nonworking dan reserve; hindari menjumlahkan FE/BE sebagai kapasitas interchangeable |
| Maintenance share | Work log maintenance / total work log kategori yang dicatat, bukan terhadap jam kalender |
| Interruption | Jumlah episode dan effort aktual yang dialihkan, disertai dampak forecast jika terverifikasi |
| UAT outcome | Accepted, without acceptance, suspended, dan known issues dihitung terpisah |
| Scope change & rework | Jumlah CR per status/penyebab, effort baru per role/fase, bobot baseline yang dikeluarkan, actual discarded/rework hours dari work log unik, waiting time dan dampak forecast per unit; tidak menyamakan estimasi dengan aktual atau menjumlahkan delay unit berantai sebagai waktu tim |
| Business benefit | Outcome bisnis dengan metode baseline, target dan validasi owner; bukan estimasi IT yang dianggap aktual (P1) |

Jika denominator nol, tampilkan N/A, bukan 0% atau 100%. Request dan unit/project tidak dijumlah sebagai satu metrik. Snapshot as-of harus membedakan stock (backlog pada akhir periode) dan flow (request masuk/closure selama periode). P0 historical reporting dari event/history; immutable report snapshot dan export formal P1, kecuali diprioritaskan ulang sebelum build.

## 11. Data visibility, keamanan dan reliabilitas

Permission merupakan gabungan role, action, scope organisasi/assignment, klasifikasi visibilitas dan status. Default deny. Roadmap publik internal hanya memuat summary yang dipublikasikan. Attachment, komentar, report, export dan search mewarisi scope objek. Approval actor dan baseline version wajib dicatat. Business critical actions server-side atomic dan idempotent, serta audit append-only. Lihat [NFR](08_NON_FUNCTIONAL_REQUIREMENTS.md).

## 12. Decision register dan asumsi

| ID | Keputusan | Status |
|---|---|---|
| DEC-01 | Dua developer saat ini, FE web/mobile dan BE; testing/support/maintenance dirangkap | Disampaikan user |
| DEC-02 | Request multi-feature dan aplikasi baru; IT menyusun technical breakdown | Disepakati secara konsep |
| DEC-03 | Trial 14 hari kerja, default tidak diperpanjang karena user lalai, mode dinamis | Dinyatakan user |
| DEC-04 | Tidak mulai development baru selama trial; ticket baru setelah closure | Dinyatakan user |
| DEC-05 | Scope awal Software Development, arsitektur multi-team, satu organisasi multi-cabang | Baseline rangkuman assessment sebelumnya |
| DEC-06 | Routing via departemen berwenang, konsep disiapkan user, approval configurable | Baseline rangkuman assessment sebelumnya |
| DEC-07 | Satu project/release aktif per tim, parallel exception Manager, queue prioritas, work log sederhana | Baseline rangkuman assessment sebelumnya |
| DEC-08 | Closed Without User Acceptance, staging/pilot, weighted progress, roadmap terbatas | Baseline rangkuman assessment sebelumnya |
| DEC-09 | Platform standalone atau modul existing | Open; standalone integrable adalah rekomendasi, bukan keputusan |
| DEC-10 | Technology stack | Open; Next.js/Go/PostgreSQL/MinIO kandidat, bukan persyaratan |
| DEC-11 | Trial day 1 mulai hari kerja pertama setelah handover lengkap (atau tanggal start lebih akhir yang disetujui); deadline akhir jam kerja hari ke-14 | Default desain usulan |
| DEC-12 | Strict expiry menutup administratif tanpa acceptance jika tidak ada blocker dan handoff aman; triage feedback tepat waktu tetap wajib, tidak auto-release production | Default desain usulan untuk menjaga lock tidak abadi |
| DEC-13 | Reminder pada hari 1/3/7/10/12/14; triage feedback pending target 1 hari kerja, escalation bila lewat | Default desain usulan, configurable |
| DEC-14 | Prioritas, severity, durasi minor, approval chain, reserve kapasitas, working calendar | Configurable; nilai contoh dalam Business Rules, perlu kebijakan operasional |
| DEC-15 | Data retention, RPO/RTO, performance load, authentication provider | Target usulan NFR; validasi saat desain teknis |
| DEC-16 | Perubahan scope material perlu approval dua sisi; fitur baru saat trial default ticket baru | Default desain konsisten dengan diskusi |
| DEC-17 | Rework/discard tracking, progress rebasing, hold/replan dan impact portofolio wajib P0 | Penyempurnaan v1.1 berdasarkan persetujuan user untuk revisi |
| DEC-18 | Target eskalasi menunggu konsep baru 5 hari kerja; Manager dapat menentukan batas lain, tidak auto-unlock | Default desain usulan, configurable |
| DEC-19 | Total redesign dapat menjadi revised unit, release baru atau cancellation + successor; keputusan bersama Owner dan Manager | Default desain usulan, perlu review SOP |

Rangkuman assessment sebelumnya dipakai sebagai baseline kerja; detail pilihan yang tidak tersedia langsung tidak diklaim sebagai keputusan baru pengguna. Tidak ada blocker untuk menyusun Tahap 1. DEC-09/10/15 dan kebijakan usulan perlu review sebelum implementasi. Nama produk sementara.

## 13. Dependensi dokumen dan release gate produk ini

P0 dianggap siap implementasi setelah Business Rules, Workflow, Permission, FR dan AC direview konsisten; kemudian desain teknis menentukan schema, API, komponen, keamanan, dan test plan. Sistem ini sendiri mengikuti workflow standar pengembangan dan user trial sesuai policy perusahaan. Tidak ada estimasi tanggal selesai dalam PRD karena scope teknis, kapasitas efektif dan workload belum terukur.

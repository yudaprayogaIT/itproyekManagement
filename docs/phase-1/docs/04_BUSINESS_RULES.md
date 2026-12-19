# 04 — Business Rules

Versi 1.1-draft | 16 Desember 2026

Aturan berikut merupakan spesifikasi perilaku. Default desain yang belum disahkan merujuk Decision Register PRD. Seluruh gate berlaku di server; UI hanya merepresentasikan keputusan. Override harus memiliki otoritas, alasan, periode dan audit, tidak dapat melewati batas keselamatan atau permission.

## 1. Organization, request dan review

| ID | Aturan |
|---|---|
| BR-ORG-01 | User hanya dapat mengakses organisasi dan data scope yang diberikan. Role global tidak otomatis membuka data semua cabang. Role dapat dirangkap; tindakan approval mengikuti separation of duties dan policy. |
| BR-ORG-02 | Routing per origin department/cabang dan request type menentukan departemen pemohon resmi dan approver. Contoh Sales cabang → Marketing Pusat → approval departemen → IT. Routing dapat dikonfigurasi; bukan hardcode semua Sales. |
| BR-REQ-01 | Request memiliki minimal satu item saat submit. Draft dapat kosong. New Application memakai nama usulan dan target user, tidak wajib application ID. Existing application wajib ID valid sesuai jenis. |
| BR-REQ-02 | Submit wajib masalah, tujuan, owner/PIC, origin, requesting department, konsep bisnis, kebutuhan per item dan acceptance criteria awal sesuai jenis. IT tidak wajib menyusun konsep bisnis dari nol; kebutuhan tidak matang dikembalikan dengan revision list. |
| BR-REQ-03 | Approval departemen dilakukan sebelum IT review bila policy mewajibkan. Approval tied to version; perubahan material membatalkan approval terdampak dan meminta persetujuan ulang. |
| BR-REQ-04 | IT dapat review tiap item: accept for analysis, need revision, reject, defer, merge/link. Alasan wajib untuk keputusan selain penerimaan rutin; semua keputusan memiliki actor dan waktu. Parent status agregat, tidak menimpa item. |
| BR-REQ-05 | Accept for analysis berbeda dari scope approval dan development approval. Request approved bukan janji jadwal. Requested date/urgency tidak menjadi priority/due date otomatis. |
| BR-REQ-06 | Merge/link tidak menghapus original request atau histori. Duplicate link tidak membentuk cycle; setiap origin tetap dapat melihat outcome yang diizinkan. Effort dari pekerjaan bersama tidak dihitung berulang. |
| BR-REQ-07 | User dapat menarik request yang belum memiliki scope committed sesuai permission. Jika unit sudah committed/aktif, cancellation harus melalui governance dan impact review. |
| BR-REQ-08 | IT dapat mengajukan proyek internal dengan sponsor dan approval IT Manager; tidak wajib membuat request user palsu. |

## 2. Scope, readiness dan technical work

| ID | Aturan |
|---|---|
| BR-SC-01 | Readiness gate mencakup problem/goal, business process, rules, scope in/out, data/source, owner, requirement, acceptance criteria dan dependency. Skor opsional tidak mengalahkan item wajib. N/A memerlukan alasan. |
| BR-SC-02 | Request item dan feature merupakan entitas berbeda. Mapping many-to-many mendukung split/merge; module opsional; project/unit scope dapat menyertakan feature baru atau perubahan versi feature existing. |
| BR-SC-03 | Scope baseline disetujui Business Owner dan IT sebelum start. Simpan versi immutable, included/excluded feature/requirements, AC, approvers, timestamp dan references. Revisi tidak mengubah baseline lama. |
| BR-SC-04 | Technical design untuk unit standar mencakup kategori relevan (database, API, backend, frontend web/mobile, integration, security, test, release). Setiap kategori ditandai create/modify/reuse/NA, alasan/impact, dan detail atau link. Tidak wajib tabel/API baru pada setiap fitur. |
| BR-SC-05 | WBS wajib memiliki deliverable, assignee atau skill sementara, estimasi, done criteria dan dependency. Shared task tercatat sekali dengan beberapa link. Parent task roll-up dari leaf task; checklist tidak dihitung sebagai task effort terpisah. |
| BR-SC-06 | Definition of Ready dibagi menjadi gate, bukan status baru. **Ready for Scheduling**: scope baseline versi aktif disetujui Business Owner dan IT, requirement wajib/AC lengkap, technical plan/WBS siap, estimasi effort FE/BE dan PIC tersedia, dependency perencanaan feasible. Gate ini mengizinkan READY_BACKLOG tanpa committed schedule. **Schedule Commitment**: setelah Ready for Scheduling, Manager memeriksa kalender/fase, kapasitas FE/BE, dependency dan konflik jadwal, lalu menyetujui versi jadwal committed beserta alasan sesuai BR-PL-04/06/10. Forecast dan estimasi bukan komitmen. **Ready to Start Development**: validasi ulang scope/plan aktif dan committed schedule, blocker/dependency aktual, kebijakan tanggal, serta availability/konflik resource; start dan perolehan lock claim harus atomik sesuai BR-LOCK-01/03. Status unit saja tidak membuktikan lock. |
| BR-SC-07 | Material change terhadap business rule, deliverable, scope, effort, cost, risiko atau target resmi memerlukan CR. IT analisis impact; Business Owner dan IT Manager menyetujui scope/jadwal terdampak sebelum diterapkan. Perubahan teknis internal tanpa impact material cukup decision log/technical version. |
| BR-SC-08 | Permintaan tambahan saat trial default menjadi request baru; tidak mengubah scope yang diuji. Exception CR hanya jika disetujui resmi, menutup/menata ulang trial terkait, re-baseline, internal test ulang dan mendokumentasikan dampak. |
| BR-SC-09 | Klasifikasi perubahan: clarification tanpa perubahan kesepakatan cukup decision log; bug/mismatch terhadap baseline adalah defect; perubahan material (termasuk perubahan konsep atau minor yang berdampak pada komitmen) wajib CR; kebutuhan baru saat trial default ticket baru; setelah closure selalu ticket baru. Label perubahan tidak boleh menjadi bypass. |
| BR-SC-10 | CR menyimpan origin, proposer, reason/cause (business change, incomplete concept, technical constraint, regulatory/other), affected unit, baseline version, proposal/diff requirement dan AC, opsi, evidence. Revisi proposal/impact menghasilkan versi baru; approval lama stale. Tidak boleh mutate baseline committed melalui CRUD atau bulk update. |
| BR-SC-11 | Impact sebelum approval: affected requirement, task dan technical component, disposition, peran FE/BE dan fase, estimasi tersisa dan baru, bobot estimasi dikeluarkan, actual effort terdampak jika diketahui, dependency, risiko, retest/UAT, release safety, jadwal unit dan unit lain. Unknown wajib ditandai; Manager dapat meminta analisis lanjutan, tidak menganggap unknown nol. |
| BR-SC-12 | CR membutuhkan approval Business Owner dan IT Manager atas versi proposal, impact dan baseline yang sama; IT menyusun dan memvalidasi analisis. Approve bukan apply. Apply hanya oleh IT berwenang dengan validasi ulang baseline, dependency, readiness dan lock; satu transaksi membuat baseline/WBS versi baru, disposition, test invalidation, schedule revision yang disetujui, audit dan forecast update event. Retry tidak menggandakan revisi; stale/concurrent CR harus dianalisis dan disetujui ulang. Reject/defer/withdraw tidak mengubah baseline; defer dapat membuat linked backlog item dengan routing sah. |
| BR-SC-13 | Sebelum CR applied, tidak boleh coding konsep baru. Bagian terdampak dapat diblokir IT Lead dengan reason/CR link; bagian independen boleh lanjut sesuai baseline. Hold seluruh unit disetujui Manager dan mencatat waiting party, previous state, started_at, next_review_at dan batas review; default eskalasi usulan 5 hari kerja. Hold tidak otomatis melepas lock, mengubah deadline trial atau menghentikan kewajiban bug tepat waktu. |
| BR-SC-14 | Jika konsep baru belum matang dan menunggu berlarut, Manager memilih lanjut baseline, hold terbatas, suspend dengan handoff aman, atau cancel bersama Owner jika committed. Suspend mencatat build/branch, migration/data state, unresolved issues, remaining tasks dan resume conditions; unlock atomik. Saat resume, unit kembali ke TECH_PLANNING/READY_BACKLOG sesuai readiness, approval dan jadwal baru, prioritas saat itu, tanpa preemption otomatis. |
| BR-SC-15 | Total redesign wajib kajian kelayakan dan keputusan Owner+Manager: revised scope unit, defer/split ke release baru atau cancel dan linked successor project/unit. Simpan rationale, baseline/actual/wasted work, dependency dan konsekuensi bisnis. Successor wajib DoR/lock sendiri. Cancelled tidak dihitung accepted. Tidak boleh menghapus unit/task historis. |
| BR-SC-16 | Disposition primer task revision: RETAINED, MODIFIED, REPLACED, DISCARDED; flag retest_required independen. Task retained Done hanya tetap berkontribusi jika hasil masih memenuhi AC versi baru. Modified/replaced yang memerlukan rework tidak dianggap Done tanpa verifikasi ulang. Replacement/new leaf task memiliki ID/reference asal dan CR. Task shared dihitung sekali; task lama dan work log immutable secara historis (koreksi auditable). |
| BR-SC-17 | Pisahkan bobot estimasi baseline yang dikeluarkan, bobot Done yang invalid, forecast remaining effort, new/rework effort yang belum dikerjakan, actual rework dan actual discarded effort. Actual berasal dari work log atau alokasi terverifikasi; unknown dilaporkan sebagai unknown. Alokasi per log dibatasi durasi log, tidak double count antar CR/feature/kategori; rework dan discarded dapat beririsan, total gabungan harus deduplicated. Sunk effort tidak ditambahkan lagi ke forecast remaining. |
| BR-SC-18 | Progress dihitung ulang dari bobot leaf development task dalam baseline aktif (BR-PL-08); hanya Done yang masih valid dihitung. Penurunan progress karena revisi tampil dengan alasan dan versi; historical as-of tetap menggunakan baseline saat itu. QA/UAT/release tidak masuk denominator development; estimasi perubahan sebelum apply hanya preview. |
| BR-SC-19 | CR impact menampilkan original/current committed/forecast tiap unit terdampak berdasarkan resource FE/BE, kalender, dependency, reserve dan retest. Manager menyetujui revisi komitmen setiap unit terdampak; forecast boleh direvisi terpisah dengan alasan. Jangan overwrite baseline atau otomatis menjanjikan tanggal baru. Notifikasi stakeholder sesuai scope; pergeseran jadwal dan ketidakpastian ditampilkan. |
| BR-SC-20 | CR material saat trial default menjadi linked request baru. Exception approved wajib menentukan scope/build dan affected tests, menutup trial lama sebagai superseded (bukan accepted), kembali development/internal test untuk bagian terdampak, lalu buka trial baru/revised window sesuai risiko dan approval; 14 hari kerja default, durasi khusus eksplisit. Feedback timely lama dan blocker tetap ditelusuri. Pending CR yang belum diterapkan tidak otomatis memperpanjang trial atau menahan closure; resolve/defer/withdraw atau escalate jika safety/acceptance terdampak. |

## 3. Planning, priority, resource dan progress

| ID | Aturan |
|---|---|
| BR-PL-01 | Demand backlog berisi kebutuhan yang belum memenuhi Ready for Scheduling. Ready backlog hanya unit yang lulus gate non-penjadwalan BR-SC-06; committed schedule dan lock claim tidak disyaratkan untuk masuk antrean. Schedule Commitment memindahkan unit yang sah ke SCHEDULED; start tetap memerlukan gate Ready to Start Development dan perolehan lock atomik. Deferred item tidak menahan item lain yang siap. |
| BR-PL-02 | Requested urgency, business priority dan final IT priority dipisah. Manager menentukan urutan berdasarkan impact, urgency, risk, readiness, effort dan dependency. P0 manual rank dan alasan; scoring weighted advanced P1. Critical incident berbeda dari development priority. |
| BR-PL-03 | Satu project kecil mempunyai satu delivery unit; proyek besar dapat dibagi unit release dengan scope, test dan acceptance mandiri. Lock pada unit, bukan parent project sekaligus. Mandatory units menentukan status parent. |
| BR-PL-04 | Schedule menyimpan estimated, original committed baseline, current committed baseline, forecast dan actual per unit/phase. Forecast tidak mengubah baseline. Perubahan komitmen memerlukan approval Manager dan alasan; histori tidak boleh ditimpa. |
| BR-PL-05 | Jadwal mencakup planning yang relevan, development, internal testing/fix, trial, retest buffer sesuai risiko, release/closure. Hari kalender vs hari kerja ditampilkan jelas. Jadwal unit berikutnya provisional bila predecessor belum close. |
| BR-PL-06 | Kapasitas per individu = jam kerja kalender dikurangi absensi terencana dan reserve yang disepakati, minimum 0. Kapasitas FE/BE tidak saling menggantikan kecuali ada skill assignment sah. Effort dan elapsed duration berbeda. |
| BR-PL-07 | Dependency task/unit tidak boleh membentuk cycle. Start dependent task menunggu prerequisite Done kecuali relationship/exception yang disetujui; blocked reason dan pihak yang ditunggu dicatat. |
| BR-PL-08 | Development progress = sum bobot leaf task development baseline Done / sum bobot leaf task development baseline aktif. Task QA/UAT/release dilaporkan dalam fase masing-masing; scope change membuat baseline progress versi baru, histori lama tetap. Jika total 0, progress N/A. Waktu habis bukan bukti progress. |
| BR-PL-09 | Effort estimate awal, approved baseline, remaining forecast dan actual work log terpisah. Work log manual kategori dan durasi >0; overlap jam yang dicatat sebagai interval ditolak atau diselesaikan sebelum total. Koreksi diaudit. Shared task tidak double-count. |
| BR-PL-10 | Planned workload melebihi kapasitas memberi warning dan memerlukan keputusan Manager sebelum komitmen. Tidak otomatis menggeser jadwal atau mengambil lembur. |
| BR-LOCK-01 | Default maksimal satu delivery unit development aktif per team, kedua developer tetap terkunci selama development/internal test/trial/retest/release/closure. Lock mencakup unit dan anggota dialokasikan; cross-team shared resource juga diperiksa. |
| BR-LOCK-02 | Request baru, review, analisis awal, planning, dokumentasi, training, maintenance sesuai prioritas, dan emergency tetap dapat dilakukan tanpa memulai coding unit development baru. Quick feature task juga mengikuti lock; tidak boleh diubah label agar lolos. |
| BR-LOCK-03 | Override parallel/temporary pause memerlukan Manager, alasan, resource, window, kapasitas, risiko dan dampak jadwal. Tidak otomatis membatalkan lock unit asal. Start bersamaan harus dicegah atomically; override yang habis memblokir start baru dan memicu review pekerjaan berjalan. |
| BR-LOCK-04 | Resource dilepas hanya melalui closure/suspension/cancellation dengan audit dan handoff aman, atau override eksplisit yang membebaskan resource tertentu. On Hold tidak otomatis unlock. Strict expiry tunduk BR-CL-03. |

## 4. Internal testing dan trial readiness

| ID | Aturan |
|---|---|
| BR-QA-01 | Developer self-test dan cross/integration test sesuai scope. Pekerjaan lintas FE/BE wajib verifikasi integrasi. Role QA khusus tidak diwajibkan. Jika hanya satu spesialis relevan, second reviewer melakukan pemeriksaan yang feasible; exception low risk dengan alasan. |
| BR-QA-02 | Test case memiliki requirement/expected result, build/environment, actor, waktu, result Not Run/Pass/Fail/Blocked/Not Applicable, evidence dan defect link. N/A hanya untuk kasus tidak relevan dengan alasan, tidak dianggap pass. |
| BR-QA-03 | Trial tidak dibuka jika mandatory internal tests belum pass atau ada blocking defect. Release candidate/build, access, data, panduan, business PIC, participant, test cases, kalender dan scope baseline wajib tersedia. |
| BR-QA-04 | Perubahan build setelah test memerlukan impact analysis dan regression/retest atas kasus terdampak. Hasil lama tersimpan; status stale tidak boleh dihitung sebagai pass build terbaru tanpa justifikasi reuse yang tercatat. |

## 5. Trial calendar, feedback dan expiry

| ID | Aturan |
|---|---|
| BR-TR-01 | Default trial 14 **hari kerja**. Durasi khusus ditetapkan dan disetujui sebelum trial berdasarkan risiko/kompleksitas; UI menampilkan durasi, tanggal mulai, deadline, timezone dan kalender. Jam kerja/hari libur tidak hardcode. |
| BR-TR-02 | Default desain: Day 1 = hari kerja pertama setelah handover lengkap, atau approved start lebih akhir; Day N dihitung inklusif dari Day 1 berdasarkan work calendar snapshot. Deadline akhir jam kerja Day N dalam timezone kalender (default Asia/Jakarta). Server timestamp menentukan ketepatan waktu; event pada deadline termasuk tepat waktu. |
| BR-TR-03 | Kalender mencakup weekday, jam kerja, hari libur, special working day. Trial menyimpan versi kalender/policy dan computed dates. Perubahan kalender setelah start tidak mengubah deadline diam-diam; revisi sah dengan audit. |
| BR-TR-04 | Trial tetap terbuka hingga deadline, meskipun UAT disetujui lebih awal; feedback baru yang valid bisa membatalkan sign-off lama bila berdampak. Default tidak ada early unlock. Exception hanya melalui policy/approval eksplisit tanpa melewati quality gate. |
| BR-TR-05 | User peserta dapat membuat feedback dengan feature/requirement, expected vs actual, reproduction, evidence dan build. Feedback timestamp authoritative. IT mengklasifikasi bug, requirement mismatch, enhancement/new scope, user error, duplicate, invalid/requires info. Alasan dan severity dicatat; user dapat melihat keputusan. |
| BR-TR-06 | Bug/mismatch valid dalam scope dilaporkan tepat waktu ditangani unit aktif. Bug blocking menghalangi closure normal; bug nonblocking boleh ditutup dengan known issue hanya jika Business Owner dan Manager menyetujui risiko dan linked maintenance ticket. Tidak ada auto-reset trial 14 hari setiap bug. |
| BR-TR-07 | Strict default: tidak ada extension hanya karena user tidak menguji/merespons/menyetujui. Saat deadline, sistem menutup input trial biasa, menghitung outcome, dan menjalankan closure/triage sesuai BR-CL-03. Late feedback dialihkan ke ticket baru terkait; tidak membuka kembali unit. |
| BR-TR-08 | Flexible mode: Manager dapat menyetujui extension akibat user dengan alasan, target tanggal, durasi, reminder, dampak forecast dan audit. Default request sebelum expiry; setelah expiry/closure harus jadwal baru, bukan backdate. Batas kumulatif configurable bila perusahaan memilih. |
| BR-TR-09 | Valid blocking defect tepat waktu atau unavailability akibat IT (akses/build/data tidak tersedia) berbeda dari kelalaian user. Lakukan retest window/perpanjangan yang terbatas dan disetujui, atau suspend dengan handoff aman bila tak feasible. Catat tanggal awal, baru, penyebab dan affected cases. Tidak membebankan waktu akses gagal ke user. |
| BR-TR-10 | Default reminder hari kerja 1,3,7,10,12 dan 14 sesuai durasi; sesuaikan untuk trial pendek. Reminder diarahkan ke PIC/participants; eskalasi kepada Owner sebelum deadline. Notifikasi gagal tidak mengubah outcome diam-diam; insiden akses nyata diproses BR-TR-09. |
| BR-TR-11 | Feedback yang masuk tepat waktu namun belum ditriage tidak boleh hilang saat expiry. Unit memasuki Expired Pending Triage; target usulan triage 1 hari kerja, overdue eskalasi Manager. Tidak ada extension untuk feedback baru. Jika valid blocker, retest; jika tidak, closure. Pending yang tak dapat dikonfirmasi perlu keputusan reasoned (termasuk needs-info deadline) dan tidak diklaim resolved tanpa bukti. |

### Contoh kalender (ilustrasi, kalender fiktif tanpa libur)

Handover lengkap Jumat 8 Januari 2027, jam kerja Senin–Jumat 08:00–17:00 WIB. Hari pertama Senin 11 Januari, hari ke-5 Jumat 15 Januari, hari ke-10 Jumat 22 Januari, hari ke-14 Kamis 28 Januari pukul 17:00 WIB. Jika 20 Januari ditandai nonworking sebelum snapshot, deadline menjadi Jumat 29 Januari. Laporan pada deadline diterima; setelahnya ticket baru kecuali retest window resmi. Ini hanya simulasi, bukan kalender libur nasional atau jadwal proyek nyata.

## 6. Acceptance, release dan closure

| ID | Aturan |
|---|---|
| BR-CL-01 | Acceptance Status (Pending/Accepted/Accepted With Known Issues/Not Accepted/Not Performed) terpisah dari Release State (Not Released/Staging/Pilot/Production/Rolled Back) dan closure outcome. User diam bukan Accepted. |
| BR-CL-02 | Normal Accepted closure memerlukan trial selesai, mandatory cases pass untuk build yang relevan, tidak ada blocking issue, sign-off Business Owner, dokumentasi/handoff, release/verifikasi sesuai target dan Manager approval atau policy delegation. Known issues memerlukan risk acceptance eksplisit dan follow-up ticket. |
| BR-CL-03 | Strict expiry tanpa acceptance: jika semua feedback timely sudah ditriage, tidak ada blocking issue yang diketahui dan handoff aman, sistem mencatat Closed Without User Acceptance dan unlock sesuai policy yang telah disetujui Manager (pre-authorized default usulan), tanpa menunggu user tanpa batas. Jika user eksplisit menolak dengan blocker, jalur fix/retest atau suspend berlaku. Jika safety/handoff belum terpenuhi, eskalasi Manager untuk suspension/penanganan, bukan extension akibat user diam. Tidak dihitung accepted/on-time successful delivery. |
| BR-CL-04 | Release production memerlukan release gate sesuai criticality, hasil test, approval, migration/rollback bila relevan, version dan verification. Expiry/closure administratif tidak memberi izin deployment. Aplikasi pilot dapat dihentikan/dibatasi sesuai keputusan risiko; catat environment aktual. |
| BR-CL-05 | Closure/lock release atomik, idempotent dan tercatat. Closure record menyimpan scope/build, dates, test outcome, feedback counts, unresolved known issues, acceptance actor, release state, reason dan lock release time. |
| BR-CL-06 | Setelah closure, masalah/fitur baru wajib ticket baru yang ditautkan ke application, feature, unit/release asal bila diketahui. Tidak reopen otomatis; severity emergency tetap dapat ditangani segera. Late feedback tidak memundurkan baseline historis. |
| BR-CL-07 | Project parent complete hanya jika seluruh mandatory unit terminal dan hasil direview. Jika ada without acceptance/cancelled, status/summary menunjukkan outcome campuran, bukan mengklaim seluruh scope accepted. Unit suspended bukan completed. |

## 7. Maintenance, incident dan interruption

| ID | Aturan |
|---|---|
| BR-OP-01 | Semua bug existing/support/maintenance dicatat dalam lane tersendiri, dengan application, impact, severity, owner, evidence, target, status dan verification. Severity final ditentukan IT, bukan urgency user. |
| BR-OP-02 | S1 Critical: gangguan operasional kritis, integritas/keamanan/data berisiko; dapat interrupt segera. S2 Major: fungsi penting terganggu, workaround terbatas; Manager/otoritas on-call menentukan interupsi. S3 Minor: workaround memadai, jadwalkan maintenance. S4 Cosmetic: rendah, antrean rutin. Nilai severity dapat direvisi dengan alasan. |
| BR-OP-03 | Incident emergency dapat dimulai tanpa menunggu approval administratif bila perlu pemulihan segera; authorized IT mencatat alasan dan memberi notifikasi Manager, review retrospektif wajib. Tidak mengizinkan fitur baru. |
| BR-OP-04 | Interruption mencatat ticket, active unit/task, resource, start/end, effort dialihkan, alasan, decision dan forecast impact. Satu developer dapat terinterupsi sementara yang lain lanjut pekerjaan yang independen. Jangan menganggap setiap satu jam interupsi = satu jam delay proyek. |
| BR-OP-05 | Work log incident dan interruption saling terkait; jam aktual dijumlahkan sekali. Maintenance task biasa memakai reserve/slot, conflict warning jika melampaui kapasitas. |
| BR-OP-06 | Close maintenance setelah fix/restore, verification, catatan dan acceptance bila diperlukan. Incident kritis memerlukan post-incident review ringkas. |

## 8. Reporting, audit dan kebijakan konfigurasi

| ID | Aturan |
|---|---|
| BR-RP-01 | Laporan memiliki periode, timezone, as-of, filters, metric definition/version, numerator/denominator, data coverage. Histori state dan baseline digunakan untuk rekonstruksi. N/A saat denominator 0. |
| BR-RP-02 | User-facing roadmap hanya summary yang dipublikasikan dan sesuai visibility; detail technical, data sensitif, private discussion, workload dibatasi. Permission berlaku juga pada count, search, notification, attachments, exports. |
| BR-RP-03 | Audit event mencatat actor/system, action, entity, timestamp, before/after atau reference version, reason, request ID. Jangan mencatat secrets/token atau data sensitif berlebihan. Histori approval, scope, schedule dan closure tidak dihapus biasa. |
| BR-RP-04 | Settings memiliki version, effective date, editor, approver untuk kebijakan berpengaruh. Unit aktif tetap memakai snapshot kecuali change terkontrol; jangan retroaktif mengubah hasil KPI. |
| BR-RP-05 | Report CR dan rework per periode/as-of memisahkan submitted/approved/applied/rejected/deferred, cause, affected unit, scope versions, estimated delta, actual discarded/rework effort terverifikasi, unknown coverage, waiting working days dan forecast variance. Gunakan unique CR/task/work log ID; overlap durasi waiting per unit dan delay berantai tidak dijumlahkan sebagai waktu tim. Visibility mengikuti BR-RP-02; attribution penyebab harus berbasis bukti, bukan asumsi atau menyalahkan user. |

## 9. Default policy catalogue

| Key | Default kerja | Configurable / batas |
|---|---|---|
| org.scope | single organization multi-branch/team | Multi-tenant di luar P0 |
| request.routing | authorized department + approval sesuai policy | Per type/origin/department |
| development.active_limit | 1 per team | Manager-approved policy, resource checks wajib |
| development.parallel_override | approval required | Time-bound, audit |
| trial.duration | 14 | Integer positif, per risk/type |
| trial.day_type | working_days | Working/calendar tersedia bila kebijakan berubah |
| trial.start_rule | next_working_day_after_handover | Explicit, snapshot |
| calendar.timezone | Asia/Jakarta | Per calendar, local offset authoritative |
| trial.nonresponse_policy | strict | strict/flexible |
| trial.extension_limit | belum ditetapkan | Flexible dapat mengatur max count/day; tanpa hardcode |
| trial.retest_window | ditentukan dampak dan approval | Tidak selalu reset 14 hari |
| trial.reminders | 1,3,7,10,12,14 | Sesuai durasi |
| trial.pending_triage_target | 1 hari kerja (usulan) | Escalation, bukan auto-delete |
| closure.timeout | without_acceptance jika eligible | No auto-pass/no auto-production |
| release.criticality_gate | required | Tidak boleh bypass security/quality |
| priority.final_owner | IT Manager | Delegation sesuai authority |
| change.hold_review_target | 5 hari kerja (usulan) | Configurable; escalation only, tidak auto-unlock/extend trial |
| change.trial_scope_default | new_linked_request | Exception CR memerlukan approval dua sisi dan quality gate |
| worklog.unit | menit atau jam | Simpan konsisten, pembulatan hanya presentasi |
| calendar.weekdays/holidays | belum disahkan | Master calendar perusahaan wajib diisi sebelum jadwal resmi |

Angka severity, reminder, cutoff, triage target dan release gate detail merupakan desain usulan yang perlu review SOP. 14 hari kerja dan strict default karena kelalaian user merupakan ketentuan eksplisit pengguna.

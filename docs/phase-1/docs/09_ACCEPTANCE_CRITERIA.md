# 09 — Acceptance Criteria & Traceability

Versi 1.1-draft | 16 Desember 2026

Acceptance criteria berikut adalah spesifikasi test, belum hasil pengujian. Setiap AC bernomor sama dengan FR terkait. P0 wajib lulus pada build kandidat, dengan bukti dan actor. P1/P2 dieksekusi saat fitur masuk scope.

## 1. Functional acceptance scenarios

### AC-01 — Authentication & scoped authorization [P0]

**Trace:** FR-01; BR-ORG-01, BR-RP-02.

- **Given:** User Sales Bogor tidak punya akses proyek Finance restricted; user lain berwenang.
- **When:** User mencoba detail ID, search, attachment dan report proyek tersebut.
- **Then:** Semua akses unauthorized ditolak tanpa bocor judul/count; user berwenang mendapat data sesuai scope.

### AC-02 — Organization and delegation [P0]

**Trace:** FR-02; BR-ORG-01, BR-ORG-02.

- **Given:** User cabang bukan requester resmi; requester Marketing memiliki delegasi aktif.
- **When:** User cabang mencoba submit langsung dan Marketing submit atas nama cabang; delegasi kemudian kedaluwarsa.
- **Then:** Submit langsung ditolak; submit Marketing mencatat origin dan actor; delegasi expired tidak dapat dipakai.

### AC-03 — Application lifecycle [P0]

**Trace:** FR-03; BR-REQ-01, BR-REQ-08.

- **Given:** Aplikasi existing memiliki release dan ticket lama.
- **When:** IT menandai aplikasi Retired.
- **Then:** Histori tetap terlihat; request pengembangan baru untuk aplikasi retired membutuhkan review eksplisit.

### AC-04 — Multi-item submission [P0]

**Trace:** FR-04; BR-REQ-01, BR-REQ-02.

- **Given:** Requester memiliki draft dengan 3 item, item ketiga belum memiliki konsep wajib.
- **When:** Submit, lengkapi, lalu submit ulang.
- **Then:** Pertama ditolak dengan field error; kedua berhasil sebagai satu request dengan 3 item dan versi tercatat.

### AC-05 — New application request [P0]

**Trace:** FR-05; BR-REQ-01.

- **Given:** User mengusulkan HRIS yang belum ada pada registry.
- **When:** Submit tipe New Application lalu IT menerima untuk analisis.
- **Then:** Request berhasil tanpa application ID; saat registry dibuat, link tersimpan dan histori nama usulan tetap ada.

### AC-06 — Department routing and approval [P0]

**Trace:** FR-06; BR-ORG-02, BR-REQ-03.

- **Given:** Policy mewajibkan approval Marketing Manager.
- **When:** Requester submit dan Manager menyetujui.
- **Then:** Sebelum approval tidak masuk IT inbox siap review; setelah approval versi identik masuk inbox sekali.

### AC-07 — Review and triage [P0]

**Trace:** FR-07; BR-REQ-04, BR-REQ-05.

- **Given:** Request baru memiliki urgency High dan konsep belum lengkap.
- **When:** IT menilai Need Revision dan mencatat pertanyaan.
- **Then:** Requester melihat alasan dan daftar revisi; tidak masuk development backlog atau otomatis menjadi High priority IT.

### AC-08 — Approval version and revision [P0]

**Trace:** FR-08; BR-REQ-03, BR-RP-03.

- **Given:** Scope request v1 disetujui; user mengubah aturan bisnis menjadi v2.
- **When:** Approver/IT mencoba memakai approval v1 untuk v2.
- **Then:** Gate menolak; approval ulang terhadap v2 wajib dan histori v1 utuh.

### AC-09 — Partial item decisions [P0]

**Trace:** FR-09; BR-REQ-04, BR-PL-01.

- **Given:** Satu request 5 item: 2 accepted, 1 revision, 1 deferred, 1 rejected.
- **When:** Simpan review lalu convert dua item.
- **Then:** Parent partial; hanya 2 accepted masuk analisis/scope, sisanya tetap terlihat dengan alasan.

### AC-10 — Consolidation and linked requests [P0]

**Trace:** FR-10; BR-REQ-06.

- **Given:** Cabang A dan B meminta fitur sama.
- **When:** IT menautkan keduanya ke satu feature/unit, mencoba cycle.
- **Then:** Dua request tetap dapat dilacak, effort unit dihitung sekali; cycle ditolak.

### AC-11 — Withdrawal and internal project [P0]

**Trace:** FR-11; BR-REQ-07, BR-REQ-08.

- **Given:** Request sudah punya satu item committed, satu belum; IT juga membuat proyek security.
- **When:** User withdraw seluruh request dan IT submit internal project.
- **Then:** Item committed tidak hilang; hanya eligible bisa ditarik. Internal project membutuhkan approval Manager sebelum ready.

### AC-12 — Concept readiness assessment [P0]

**Trace:** FR-12; BR-SC-01.

- **Given:** Checklist 9/10, aturan bisnis wajib belum diputuskan.
- **When:** Reviewer mencoba mark ready.
- **Then:** Gate menolak meskipun skor tinggi; daftar blocker tampil.

### AC-13 — Module and feature mapping [P0]

**Trace:** FR-13; BR-SC-02.

- **Given:** Item A dipecah F1/F2, item B juga membutuhkan F2.
- **When:** IT membuat mapping dan scope release.
- **Then:** F2 hanya satu identitas, dua origin links, versi scope tersimpan; F1 tidak wajib module.

### AC-14 — Structured requirements and scope [P0]

**Trace:** FR-14; BR-SC-01, BR-SC-03.

- **Given:** Feature approval cuti memiliki AC saldo dan approval; export di out of scope.
- **When:** Owner dan IT review versi yang sama.
- **Then:** Baseline approved menunjukkan requirement dan out scope; edit berikutnya membuat versi/CR, tidak menimpa.

### AC-15 — Scope sign-off [P0]

**Trace:** FR-15; BR-SC-03, BR-SC-06.

- **Given:** Owner menyetujui v1 tetapi IT belum approve.
- **When:** Lead mencoba mark ready/start.
- **Then:** Ditolak dengan missing IT approval; setelah persetujuan sah dapat lanjut planning.

### AC-16 — Technical specification [P0]

**Trace:** FR-16; BR-SC-04.

- **Given:** Fitur menggunakan API existing dan membutuhkan migration baru.
- **When:** Developer menandai API Reuse dan database Create.
- **Then:** Design tersimpan dengan alasan; tidak dipaksa membuat endpoint baru; user hanya melihat summary.

### AC-17 — Work breakdown templates [P0]

**Trace:** FR-17; BR-SC-05.

- **Given:** Satu task auth 10h digunakan F1 dan F2, dua task masing-masing 5h.
- **When:** IT mengaitkan task ke kedua feature.
- **Then:** Total unit 20h, bukan 30h; breakdown menandai shared effort.

### AC-18 — Effort estimation [P0]

**Trace:** FR-18; BR-PL-06, BR-PL-09.

- **Given:** FE 120h dan BE 200h, efektif 5h/hari masing-masing.
- **When:** Manager melihat estimasi durasi.
- **Then:** Batas bawah 40 hari kerja untuk BE sebelum dependency/trial, bukan 32 hari hasil pooling; data asumsi tersedia.

### AC-19 — Projects and delivery units [P0]

**Trace:** FR-19; BR-PL-03, BR-CL-07.

- **Given:** Project memiliki R1 dan R2 mandatory, R1 selesai dan R2 backlog.
- **When:** Lihat parent dan resource lock.
- **Then:** Parent belum complete; lock R1 lepas; R2 tidak memegang lock sampai start.

### AC-20 — Demand and ready backlog [P0]

**Trace:** FR-20; BR-PL-01, BR-SC-06.

- **Given:** Request A konsep belum lengkap; unit B memiliki scope aktif disetujui kedua pihak, requirement/AC, WBS, estimasi FE/BE, PIC, dan dependency feasible, tetapi belum memiliki committed schedule.
- **When:** IT mark ready B dan mencoba A.
- **Then:** B masuk ready backlog tanpa committed schedule atau lock claim; A tetap demand dengan missing gate ditampilkan. B belum dapat start sampai Schedule Commitment dan Ready to Start Development lulus.

### AC-21 — Priority and queue [P0]

**Trace:** FR-21; BR-PL-02.

- **Given:** A urgency High tetapi belum ready, B ready prioritas Medium.
- **When:** Manager meninjau queue.
- **Then:** A tidak dapat start; B dapat dijadwalkan; ranking update tercatat.

### AC-22 — Work calendar [P0]

**Trace:** FR-22; BR-TR-01, BR-TR-02, BR-TR-03.

- **Given:** Kalender contoh Senin–Jumat, 20 Jan 2027 nonworking, handover 8 Jan.
- **When:** Hitung trial default 14 hari kerja.
- **Then:** Start 11 Jan dan end 29 Jan 17:00 WIB pada kalender contoh; perubahan master tidak mengubah snapshot otomatis.

### AC-23 — Baseline schedule and forecast [P0]

**Trace:** FR-23; BR-PL-04, BR-PL-05.

- **Given:** Baseline finish 31 Jan, forecast 7 Feb.
- **When:** Lead update forecast lalu Manager menyetujui revised finish 5 Feb.
- **Then:** Original 31 Jan, current 5 Feb, forecast 7 Feb tetap berbeda; audit lengkap.

Ready Backlog tanpa committed schedule tetap sah. Forecast 7 Feb sendiri tidak memenuhi gate Schedule Commitment atau mengizinkan start.

### AC-24 — Capacity and conflict checks [P0]

**Trace:** FR-24; BR-PL-06, BR-PL-10.

- **Given:** BE tersedia 24h, planned allocation 30h.
- **When:** Lead mengajukan schedule.
- **Then:** Warning 6h overload; tidak commit tanpa Manager approval dan reason.

Pemeriksaan kapasitas, dependency, konflik dan kalender/fase berlaku saat Schedule Commitment; estimasi FE/BE saja tidak menjadi hasil pemeriksaan tersebut.

### AC-25 — Atomic active-unit lock [P0]

**Trace:** FR-25; BR-LOCK-01, BR-LOCK-02, BR-LOCK-04.

- **Given:** A dan B scheduled untuk team sama, lock kosong.
- **When:** Dua start request bersamaan dikirim; kemudian start task unit yang kalah.
- **Then:** Tepat satu berhasil; yang lain ditolak, tidak ada task bypass atau double lock.

Sebelum start, scope/plan aktif, committed schedule, blocker, tanggal dan availability divalidasi ulang. Status SCHEDULED tidak membuktikan lock; hanya lock claim hasil transaksi start yang berhasil menjadi bukti.

### AC-26 — Parallel and interruption exceptions [P0]

**Trace:** FR-26; BR-LOCK-03, BR-OP-03.

- **Given:** Unit A locked; Manager memberi override FE 2 hari untuk B.
- **When:** FE start sesuai override; BE mencoba start B; override habis.
- **Then:** FE sesuai izin bisa start, BE ditolak, setelah expiry start baru ditolak dan review aktif dipicu.

### AC-27 — Task lifecycle and checklist [P0]

**Trace:** FR-27; BR-SC-05, BR-PL-07.

- **Given:** Task UI bergantung API belum Done.
- **When:** FE mencoba start integration task, lalu API selesai dan FE submit review.
- **Then:** Start pertama ditolak/blocked; setelah dependency satisfied task dapat mulai; Done hanya setelah review sah.

### AC-28 — Dependencies and blocked work [P0]

**Trace:** FR-28; BR-PL-07.

- **Given:** A depends B, B depends C.
- **When:** User mencoba C depends A dan menandai B blocked menunggu vendor.
- **Then:** Cycle ditolak; waiting vendor dan affected tasks terlihat.

### AC-29 — Weighted development progress [P0]

**Trace:** FR-29; BR-PL-08.

- **Given:** Dua leaf task 8h Done, tiga lain total 144h TODO termasuk development saja; UAT belum jalan.
- **When:** Dashboard menghitung progress.
- **Then:** Development 16/160=10%, bukan 40%; UAT terpisah dan tidak dianggap passed.

### AC-30 — Simple work log [P0]

**Trace:** FR-30; BR-PL-09, BR-OP-05.

- **Given:** Developer mencatat 3h project dan 2h maintenance terkait interruption yang sama.
- **When:** Report actual effort dan user koreksi maintenance menjadi 1.5h.
- **Then:** Total 4.5h, interruption bukan tambahan 1.5h; perubahan diaudit.

### AC-31 — Decision and risk log [P0]

**Trace:** FR-31; BR-SC-07, BR-RP-03.

- **Given:** Business owner ingin ubah approval level saat development.
- **When:** IT mencatat keputusan dan menandai material.
- **Then:** CR diperlukan; baseline lama tidak berubah sebelum approval.

### AC-32 — Change request and impact [P0]

**Trace:** FR-32; BR-SC-07, BR-SC-08.

- **Given:** Scope baseline v1, requested export adds 16h.
- **When:** IT membuat CR, hanya Owner approve, lalu Manager approve dan apply.
- **Then:** Apply pertama ditolak; setelah dua sisi approve v2 dibuat, baseline lama, WBS dan forecast tercatat.

### AC-33 — Internal test plan and execution [P0]

**Trace:** FR-33; BR-QA-01, BR-QA-02.

- **Given:** FE dan BE punya test case integrasi wajib, hasil salah satu Fail.
- **When:** Lead review readiness.
- **Then:** Failed case terlihat; tidak dianggap passed; fix dan retest ditautkan.

### AC-34 — Trial readiness gate [P0]

**Trace:** FR-34; BR-QA-03.

- **Given:** Internal tests pass tetapi user belum punya akses staging.
- **When:** Lead mencoba buka trial.
- **Then:** Ditolak sampai akses diverifikasi; clock belum berjalan.

### AC-35 — Build version and regression [P0]

**Trace:** FR-35; BR-QA-04.

- **Given:** Build v1 pass, v2 mengubah business logic approval.
- **When:** Developer memasukkan build v2.
- **Then:** Test terdampak stale; trial/closure gate tidak memakai pass v1 tanpa valid retest.

### AC-36 — Trial creation and policy snapshot [P0]

**Trace:** FR-36; BR-TR-01, BR-TR-02, BR-TR-03.

- **Given:** Unit standard handover valid; policy strict 14 working days.
- **When:** Lead buka session dan admin mengubah policy global menjadi flexible.
- **Then:** Session tetap strict 14 sesuai snapshot sampai perubahan approved; deadline terlihat jelas.

### AC-37 — User test cases and acceptance evidence [P0]

**Trace:** FR-37; BR-TR-04, BR-CL-01.

- **Given:** User semua test pass pada day 8, Owner sign-off.
- **When:** Team mencoba start unit baru day 9.
- **Then:** Ditolak karena trial masih terbuka/lock held; sign-off tercatat tanpa closure prematur.

### AC-38 — Feedback submission and classification [P0]

**Trace:** FR-38; BR-TR-05, BR-TR-06.

- **Given:** User melapor total salah dan meminta grafik baru pada trial.
- **When:** IT triage kedua laporan.
- **Then:** Total salah jadi defect scoped; grafik baru jadi new request candidate, bukan bug baseline.

### AC-39 — Convert new scope to request [P0]

**Trace:** FR-39; BR-SC-08, BR-TR-05.

- **Given:** Feedback export baru di luar scope trial.
- **When:** IT klik convert dua kali karena retry.
- **Then:** Hanya satu linked draft/request sesuai authority, scope trial tetap v1.

### AC-40 — Timely defect and retest [P0]

**Trace:** FR-40; BR-TR-06, BR-TR-09, BR-TR-11.

- **Given:** Bug blocking masuk pada deadline minus 1 menit, triage besok.
- **When:** Expiry job berjalan lalu IT confirm bug.
- **Then:** Feedback tidak hilang; lock tetap; fix/retest wajib, trial awal tetap tercatat.

### AC-41 — Strict nonresponse expiry [P0]

**Trace:** FR-41; BR-TR-07, BR-CL-03.

- **Given:** User belum test sama sekali, tidak ada timely feedback, staging aman, strict policy approved.
- **When:** Deadline job berjalan.
- **Then:** Outcome WITHOUT_USER_ACCEPTANCE, acceptance NOT_PERFORMED, lock RELEASED, release STAGING; KPI accepted tidak naik.

### AC-42 — Flexible extension [P0]

**Trace:** FR-42; BR-TR-08, BR-RP-04.

- **Given:** User meminta 3 hari tambahan karena sibuk.
- **When:** Manager mencoba approve pada strict, lalu pada session flexible yang masih open.
- **Then:** Strict menolak; flexible approved updates deadline and reminders with audit, within cap.

### AC-43 — IT-caused trial impairment [P0]

**Trace:** FR-43; BR-TR-09.

- **Given:** Staging tidak dapat diakses 2 hari kerja karena IT.
- **When:** IT records impairment under strict.
- **Then:** Tidak ditolak sebagai kelalaian user; revised window/approved suspension, reason dan forecast tercatat.

### AC-44 — Reminder and escalation [P0]

**Trace:** FR-44; BR-TR-10.

- **Given:** Session day 7 belum ada progress; scheduler retry event.
- **When:** Job berjalan dua kali.
- **Then:** Satu notification per recipient/event; PIC/Owner sesuai rule, deadline tidak berubah.

### AC-45 — Expiry concurrency and pending triage [P0]

**Trace:** FR-45; BR-TR-02, BR-TR-11, BR-CL-05.

- **Given:** Feedback persis deadline tercatat, feedback lain sesudahnya; worker restart.
- **When:** Expiry job retry setelah restart.
- **Then:** Timely masuk triage, late dialihkan ticket baru, tidak duplicate closure atau kehilangan feedback.

### AC-46 — Release readiness and verification [P0]

**Trace:** FR-46; BR-CL-01, BR-CL-04.

- **Given:** Critical app closed without acceptance, build berada staging.
- **When:** Developer mencoba production release tanpa required approval/tests.
- **Then:** Ditolak; release state tetap staging. Approved eligible release separately verifies and records actual environment.

### AC-47 — Acceptance and known issues [P0]

**Trace:** FR-47; BR-CL-01, BR-CL-02.

- **Given:** Satu minor bug nonblocking dan satu bug blocking.
- **When:** Manager mencoba close accepted with known issues.
- **Then:** Ditolak selama blocker; setelah blocker resolved dan minor risk accepted dengan ticket, close outcome known issues eligible.

### AC-48 — Closure, suspension and unlock [P0]

**Trace:** FR-48; BR-LOCK-04, BR-CL-02, BR-CL-03, BR-CL-05.

- **Given:** A active locked, close action retry; B scheduled.
- **When:** Authorized closure sukses, ulangi request, lalu start B.
- **Then:** Satu closure event, lock A dilepas sekali, B dapat start jika ready; tidak ada unlock pada hold biasa.

### AC-49 — Post-closure new tickets and parent status [P0]

**Trace:** FR-49; BR-CL-06, BR-CL-07.

- **Given:** R1 closed accepted, R2 closed without acceptance; bug R1 dilaporkan setelah closure.
- **When:** Create bug ticket, lihat project parent.
- **Then:** Ticket baru linked R1; unit tidak reopen; parent mixed outcome, bukan all accepted.

### AC-50 — Maintenance and incident queue [P0]

**Trace:** FR-50; BR-OP-01, BR-OP-02, BR-OP-06.

- **Given:** User menandai typo urgent dan aplikasi down normal.
- **When:** IT triage keduanya.
- **Then:** Typo S4 queued, outage S1 emergency; alasan severity tercatat.

### AC-51 — Interruption tracking [P0]

**Trace:** FR-51; BR-OP-03, BR-OP-04, BR-OP-05.

- **Given:** BE handle outage 5h; FE tetap development.
- **When:** IT resolve outage and update forecast.
- **Then:** 5h interruption linked once; FE task tidak otomatis stopped; baseline unchanged dan forecast impact reason tersimpan.

### AC-52 — Visibility and negative access [P0]

**Trace:** FR-52; BR-ORG-01, BR-RP-02.

- **Given:** User dihapus dari membership; Admin tidak memiliki BO grant; file proyek restricted.
- **When:** User memakai session/link lama dan Admin mencoba sign-off.
- **Then:** Access revoked; sign-off denied; tidak ada leakage metadata. Audit merekam keputusan aman.

### AC-53 — Discussion and attachment [P0]

**Trace:** FR-53; BR-RP-02, BR-RP-03.

- **Given:** Developer menulis internal API note dan user comment.
- **When:** User membuka request detail dan mencoba file internal.
- **Then:** User melihat comment business saja; file internal denied; IT authorized melihat keduanya.

### AC-54 — User portal and roadmap [P0]

**Trace:** FR-54; BR-RP-02, BR-PL-04.

- **Given:** User punya request partial dan proyek lain restricted.
- **When:** Open portal.
- **Then:** Item accepted/deferred terlihat terpisah, date label jelas, proyek restricted tidak muncul.

### AC-55 — IT operational dashboard [P0]

**Trace:** FR-55; BR-RP-01, BR-PL-08.

- **Given:** Unit A coding 100%, UAT 20%, forecast late dan locked.
- **When:** Lead membuka dashboard.
- **Then:** Phase USER_TRIAL, dev100/UAT20, risk/lock terpisah, not completed.

### AC-56 — Management reporting and historical as-of [P0]

**Trace:** FR-56; BR-RP-01, BR-PL-04.

- **Given:** Unit ditutup Januari dan schedule revision dibuat Februari untuk unit lain.
- **When:** Manager membuka laporan as-of 31 Jan.
- **Then:** Histori sesuai state saat itu; revision Februari tidak mengubah Januari; N/A for zero denominator.

### AC-57 — Application maintenance summary [P0]

**Trace:** FR-57; BR-OP-01, BR-RP-01.

- **Given:** Aplikasi X punya 2 maintenance tickets total 6h, 1 incident termasuk di 6h.
- **When:** Manager filter periode.
- **Then:** Count dan effort sesuai sumber, no double count; drill-down authorized.

### AC-58 — Policy configuration and versioning [P0]

**Trace:** FR-58; BR-RP-04, BR-TR-03.

- **Given:** Admin mengubah default trial 14 menjadi 10 dan strict menjadi flexible.
- **When:** Save draft, Manager approves future effective date.
- **Then:** Future session uses new config; existing session unchanged, audit records policy versions.

### AC-59 — Audit trail and activity history [P0]

**Trace:** FR-59; BR-RP-03, BR-CL-05.

- **Given:** Manager reschedules, developer corrects log, scheduler expires trial.
- **When:** Audit reviewer queries entity history.
- **Then:** All events traceable, system actor distinct, no secrets, delete denied.

### AC-60 — Notification center [P0]

**Trace:** FR-60; BR-RP-02, BR-TR-10.

- **Given:** Approval succeeds while notification worker fails.
- **When:** Worker retries and user opens notification after access revoked.
- **Then:** Approval persists; at most one delivered item; deep link rechecks scope.

### AC-61 — Advanced scoring and scheduling [P1]

**Trace:** FR-61; BR-PL-02, BR-PL-06.

- **Given:** Two ready units and different skill demand.
- **When:** Manager changes scoring weights and simulates schedule.
- **Then:** Recommendation recalculates transparently, no committed schedule changes without approval.

### AC-62 — Advanced traceability and risk [P1]

**Trace:** FR-62; BR-SC-05, BR-QA-02.

- **Given:** One mandatory requirement lacks test link.
- **When:** Lead opens RTM.
- **Then:** Missing coverage highlighted and source requirement accessible.

### AC-63 — Formal exports and snapshots [P1]

**Trace:** FR-63; BR-RP-01, BR-RP-02.

- **Given:** January report frozen; data changes in February.
- **When:** Manager opens frozen report and exports.
- **Then:** Snapshot unchanged, export same scope; live report separately marked.

### AC-64 — Business benefit and maintenance analytics [P1]

**Trace:** FR-64; BR-RP-01.

- **Given:** IT estimates 120h saved; owner has not measured.
- **When:** Executive report displayed.
- **Then:** Shown as estimated, not actual; later validated result separate.

### AC-65 — Advanced workflow and notifications [P1]

**Trace:** FR-65; BR-RP-04.

- **Given:** Approval chain revised while request pending.
- **When:** Apply new chain for future requests.
- **Then:** Pending follows existing snapshot unless migrated with audit; no invalid chain bypass.

### AC-66 — External integration and AI assistance [P2]

**Trace:** FR-66; BR-RP-02, BR-RP-04.

- **Given:** AI suggests scope changes and GitLab link sync fails.
- **When:** Reviewer views suggestion.
- **Then:** No auto-approval; sync failure not erase task; explicit review and permission required.

### AC-67 — Additional IT teams [P2]

**Trace:** FR-67; BR-ORG-01, BR-LOCK-01.

- **Given:** ERP team and software team independent except shared resource.
- **When:** Schedule both with shared member conflict.
- **Then:** Independent teams may proceed, shared resource conflict flagged; no cross-scope leakage.

### AC-68 — Change classification and versioned proposal [P0]

**Trace:** FR-68; BR-SC-09, BR-SC-10, BR-SC-20.

- **Given:** User requests different approval workflow mid-development; another reports a mismatch with agreed workflow.
- **When:** IT classifies both and requester edits CR proposal after one approval.
- **Then:** Mismatch follows defect route; concept change requires CR; original baseline unchanged, prior approval stale. Direct/bulk edit denied.

### AC-69 — Detailed impact and task disposition [P0]

**Trace:** FR-69; BR-SC-11, BR-SC-16, BR-SC-17.

- **Given:** Two features share an API task with 20h estimate and 16h actual; CR replaces the API.
- **When:** IT analyzes scope and identifies the shared task, affected FE/BE and test cases.
- **Then:** Shared task occurs once in totals; original task/log remains, replacement link is available, actual 16h distinct from estimate 20h; unknown actual is not zero.

### AC-70 — Atomic CR apply and rework-aware progress [P0]

**Trace:** FR-70; BR-SC-12, BR-SC-16, BR-SC-17, BR-SC-18, BR-PL-08.

- **Given:** Baseline v1 development weight 240h, Done 168h; CR removes 48h Done and adds 104h development scope. Two CRs target v1.
- **When:** Apply first approved CR, retry it, then attempt apply second stale CR; view as-of before revision.
- **Then:** v2 296h, Done 120h, progress 40.54% rounded, historical 70%; one revision only, stale CR requires new analysis/approval. Failed transaction leaves v1 unchanged. QA weight excluded and sunk actual not added to forecast.

### AC-71 — Waiting for revised concept and suspension [P0]

**Trace:** FR-71; BR-SC-13, BR-SC-14, BR-LOCK-04.

- **Given:** User changes core concept but has not provided revised business rules; another unit waits.
- **When:** Lead blocks tasks, Manager holds, review deadline passes, Manager suspends safely, then revised concept arrives after another unit starts.
- **Then:** Escalation without auto-unlock; suspension preserves work/build/issues and releases lock atomically; resumed unit must pass readiness and queue gates, cannot start while other unit holds lock.

### AC-72 — Total redesign decision and successor link [P0]

**Trace:** FR-72; BR-SC-15, BR-CL-07, BR-LOCK-01.

- **Given:** Original application has substantial completed work; business requests entirely different application flow.
- **When:** Owner and Manager choose cancel and successor; attempt start successor without readiness.
- **Then:** Old unit cancelled with historical work intact and safe unlock, not accepted; successor linked, start denied until ready/scheduled/lock acquired. Reject/defer never silently changes old scope.

### AC-73 — Portfolio schedule impact and trial change handling [P0]

**Trace:** FR-73; BR-SC-19, BR-SC-20, BR-SC-08, BR-PL-04, BR-TR-06.

- **Given:** Unit A in trial, units B/C queued; user requests material change and a valid bug on deadline.
- **When:** Default route creates new request; then authorized exception on material change is separately approved/applied with revised trial; assess schedule.
- **Then:** Original timely bug remains linked; old trial superseded not passed, affected acceptance stale; internal regression required, revised/new trial approved, original committed dates retained and B/C forecast impacts shown. B/C commitments change only with approval.

### AC-74 — Scope change and rework reporting [P0]

**Trace:** FR-74; BR-RP-05, BR-SC-17, BR-SC-18, BR-SC-19.

- **Given:** One work log 8h linked to two features and two CRs; 5h allocated to one CR and 3h to another. One category overlaps; another task lacks logs.
- **When:** Generate manager report and requester view for period/as-of; attempt allocate 9h total.
- **Then:** Unique actual 8h maximum, overlap labeled not summed; over-allocation rejected, unknown shown, estimates and actual distinct, restricted details hidden, historic progress and baseline variance reproducible.

## 2. Non-functional acceptance scenarios

| AC ID | Trace | Verifikasi dan hasil yang diharapkan |
|---|---|---|
| AC-NFR-01 | NFR-SEC-01 | Test login brute-force throttling, disabled session, logout/revocation dan HTTPS; credential/token tidak terlihat dalam log. |
| AC-NFR-02 | NFR-SEC-02, NFR-SEC-07 | Negative test setiap data scope/action, list/count/search/download/export/deep link; restricted object tidak dapat diakses lewat guessed ID; aggregate tidak membocorkan data sensitif. |
| AC-NFR-03 | NFR-SEC-03, NFR-SEC-04 | Input invalid, SQL/XSS payload, CSRF sesuai auth, oversized/disallowed file, direct storage URL, expired signed URL; request ditolak atau dinetralkan dan tidak ada file publik. |
| AC-NFR-04 | NFR-SEC-05, NFR-SEC-06 | Inspect configuration/repo/logs, secret injection, service privilege, audit modification attempt; no hardcoded secrets, audit unauthorized modification denied. |
| AC-NFR-05 | NFR-REL-01, NFR-REL-02 | Inject failure antara close dan unlock, race dua start, replay approval/CR/expiry. No half-commit, duplicate lock, duplicate event atau stale write. |
| AC-NFR-06 | NFR-REL-03 | Stop scheduler sebelum deadline, restore setelah deadline, retry job dan submit timely/late; original deadline tetap berlaku, expiry catch-up sekali, reminder deduped. |
| AC-NFR-07 | NFR-REL-04 | Attempt delete application dengan linked history, dependency cycle dan invalid foreign key; integrity dijaga, archive tidak menghapus histori. |
| AC-NFR-08 | NFR-REL-05, NFR-REL-06 | Restore DB+attachment di environment terisolasi dan verifikasi sample links, approvals, locks dan deadlines. Ukur recovery terhadap RPO/RTO yang disetujui; health check & downtime metric tersedia. |
| AC-NFR-09 | NFR-PERF-01, NFR-PERF-02, NFR-PERF-03 | Load test profile pilot yang disetujui dengan pagination/filter dan dashboard; catat p95, throughput, error rate dan resource usage; target disahkan atau direvisi sebelum release. |
| AC-NFR-10 | NFR-PERF-04 | Tambah team/member/skill dan kalender tanpa perubahan kode untuk pola standar; scope dan lock tetap benar. |
| AC-NFR-11 | NFR-UX-01, NFR-UX-02 | Pilot user submit multi-feature request, developer update task/log, Manager review dan report tanpa input ganda; ukur durasi administrasi rutin, catat friction. |
| AC-NFR-12 | NFR-UX-03, NFR-UX-04, NFR-UX-05 | Keyboard-only walkthrough, focus/labels/contrast, 360px mobile trial form, invalid fields dan version conflict; status terbaca tanpa warna, input tetap terjaga, loading/error jelas. |
| AC-NFR-13 | NFR-MNT-01, NFR-MNT-02 | Review domain separation dan test suite untuk rule/calendar/lock/permission/concurrency; tidak ada business gate frontend-only; semua regression kritis lulus. |
| AC-NFR-14 | NFR-MNT-03, NFR-MNT-04 | Simulasi failed expiry, deployment migration/rollback, error alert, trace correlation; alert sampai operator, recovery terdokumentasi, secret tidak bocor. |
| AC-NFR-15 | NFR-MNT-05, NFR-MNT-06 | Reproduce laporan periode sebelumnya dari history dan review onboarding/runbook; anggota lain dapat menjalankan prosedur operasi sesuai akses. |

## 3. End-to-end business acceptance (release gate P0)

Skenario di bawah menggabungkan banyak FR. Masing-masing harus dijalankan pada build kandidat yang sama atau evidence reuse yang sah. Tidak cukup hanya lulus unit test.

| ID | Skenario | Trace utama | Outcome wajib |
|---|---|---|---|
| E2E-01 | Cabang melalui departemen pusat, 5 fitur, partial approval | FR-02–15 | Routing benar, origin tersimpan, hanya scope diterima masuk delivery |
| E2E-02 | New application tanpa master, split release | FR-05, FR-13–19 | Registry terbentuk sesuai approval, scope tiap release independen |
| E2E-03 | WBS FE/BE, shared task, schedule, capacity | FR-16–24, FR-29 | Estimasi benar, no double count, baseline tidak ditimpa |
| E2E-04 | Dua proyek bersamaan dan bypass task/API | FR-25–28, FR-52 | Hanya satu lock default, override sah saja dapat pengecualian |
| E2E-05 | Internal fail lalu pass dan handover | FR-33–36 | Tidak buka trial sebelum readiness; build yang diuji tercatat |
| E2E-06 | Trial 14 hari kerja, holiday, early sign-off | FR-22, FR-36–37, FR-47–48 | Deadline sesuai calendar, lock tetap hingga gate, closure accepted sah |
| E2E-07 | Bug pada deadline, triage setelah expiry | FR-38–40, FR-45, FR-48 | Timely issue tidak hilang; retest dan closure aman; forecast berubah bukan baseline |
| E2E-08 | Strict timeout tanpa aktivitas user | FR-41, FR-45–46, FR-48–49 | Without acceptance, resource released jika aman, no auto-production, ticket baru jika late |
| E2E-09 | Flexible extension dan IT-caused outage | FR-42–44, FR-58 | Extension berdasar policy dan alasan; impairment IT tidak disalahkan ke user |
| E2E-10 | Scope creep selama trial | FR-32, FR-38–39 | New feature masuk request baru, CR exception hanya approved dan re-test |
| E2E-11 | S1 incident menginterupsi backend | FR-30, FR-50–51, FR-55–57 | Restore prioritas, FE tetap independen, lost capacity dan forecast tercatat tanpa double count |
| E2E-12 | Restricted project dan stale approval | FR-01, FR-08, FR-52–53, FR-59–60 | No leakage, role/approval version enforcement, audit complete |
| E2E-13 | Historical report dan mixed closure outcomes | FR-19, FR-49, FR-54–57 | Stock vs flow benar, accepted berbeda dari timeout, baseline original/current, N/A valid |
| E2E-14 | Suspend/cancel safely, replan | FR-11, FR-25, FR-48–49 | Lock release atomic, history preserved, no fake acceptance, restart requires new gate |
| E2E-15 | Concept change at 70%, partial reuse and concurrent CR | FR-32, FR-68–70, FR-74 | No implementation before approval, atomic apply, progress may decrease, actual vs estimate separated, historical report intact |
| E2E-16 | Revised concept not ready; hold, suspend then requeue | FR-25, FR-48, FR-71 | No auto-unlock; safe suspension and new priority/lock gate |
| E2E-17 | Total redesign with cancellation and successor | FR-19, FR-48, FR-72 | Both approve; cancelled historical effort remains, successor independently scheduled |
| E2E-18 | Exceptional CR during trial and downstream forecast | FR-32, FR-36–45, FR-73–74 | Old trial not passed, timely bugs preserved, new testing gate, forecast/committed separate, reports reflect impact |

## 4. Evidence template

| Field | Isi |
|---|---|
| Test ID / requirement | AC-xx / FR-xx / BR-xx |
| Build / environment | Versi dan environment yang diuji |
| Tester / role | Pelaksana, bukan nama fiktif |
| Test data / preconditions | Data sintetis, policy version, calendar snapshot |
| Expected / actual | Hasil sesuai spesifikasi dan aktual |
| Status | Not Run, Pass, Fail, Blocked, N/A dengan alasan |
| Evidence | Screenshot/log/automated result link sesuai permission |
| Defect / retest | Linked issue dan hasil pengujian ulang |
| Executed time | Timestamp, timezone |

## 5. Definition of Done untuk produk P0

- Semua FR P0 (FR-01 sampai FR-60 dan FR-68 sampai FR-74) dan AC relevan lulus pada build kandidat, NFR critical/approved targets dipenuhi, seluruh E2E gate lulus. P1/P2 tidak diwajibkan.
- Tidak ada blocking defect/security issue, tidak ada unauthorized data exposure, dan lock/expiry/recovery teruji. Known nonblocking defects ditangani sesuai risk acceptance, bukan disembunyikan.
- Business Owner dan IT Manager mereview scope dan SOP, calendar/policy/roles sudah diisi, training dan operator runbook tersedia, backup/restore serta rollback diuji.
- Sistem sendiri melewati internal testing, user trial default 14 hari kerja, feedback, acceptance/release/closure. Jika user tidak melakukan trial, outcome bukan Passed; production release mengikuti gate terpisah.
- Bukti dan hasil test disimpan pada repository/test management yang diotorisasi. Dokumen ini bukan bukti bahwa implementasi atau pengujian sudah dilakukan.

## 6. Traceability summary

74 FR (67 P0, 5 P1, 2 P2), masing-masing 1 AC fungsional; 28 NFR dirujuk oleh 15 kelompok AC-NFR; 18 E2E scenarios. Detail test cases dapat diperluas saat desain teknis. Seluruh requirement dan rule perlu tetap sinkron jika scope berubah.

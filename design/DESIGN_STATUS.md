# Design Status

Baseline visual: **IT Dashboard V6 Approved**, **S01 Login V1 Approved**, dan **DESIGN_SYSTEM.md Baseline v1.0**. Project Stitch: `8806546518692614361`. Approval pengguna berlaku untuk referensi visual; gap kesesuaian produk tetap tercatat. S02 Dashboard V6 Approved; S04–S06 Request Management Draft V2; S07–S08 Draft V1. Halaman lain belum didesain.

Tahap 4D.6A menstabilkan proyeksi data S02/S04/S06/S07/S08 dan tes frontend tanpa artefak visual baru. Status approval visual pada tabel tidak berubah; review tetap dilakukan manual oleh pengguna.

| ID | Status | Versi/artefak | Review/approval | Catatan |
|---|---|---|---|---|
| S01 | Approved visual: V1 | screens/auth/login/v1/ (Screen 0face9cd7a95443a9dad2a65b4b3936d) | Disetujui pengguna untuk implementasi Tahap 4C.2 | Alert sesi berakhir kondisional; validasi, loading, error, mobile dan dark mode disesuaikan saat implementasi |
| S02 | Approved visual: V6 | screens/dashboard/v6/ | Disetujui pengguna pada 16 Des 2026 | Gap konten/perilaku di bawah tetap terbuka |
| S03 | Belum dimulai | — | — | — |
| S04 | Draft V2 (implementasi menunggu review) | screens/requests/list/v2/ (Screen `d60c365fca4c483cb93159c17efd6f57`) | Belum disetujui | Implementasi 4D.1 memakai AppShell existing untuk menghilangkan overlay sidebar; koreksi REQ-1038 mengikuti S06. Screenshot implementasi ada di `implementation/requests/list/` |
| S05 | Draft V2 (revisi layout diperlukan) | screens/requests/create/v2/ (Screen `0a4990c723cf482fbcde69e2ab7aca39`) | Belum disetujui | Implementasi 4D.2 memakai AppShell existing untuk menghindari overlay; screenshot hasil implementasi ada di `implementation/requests/create/`. Artefak Stitch tetap Draft. |
| S06 | Draft V2 (menunggu review) | screens/requests/detail/v2/ (Screen `6d6be53b6c83448396894775ef45c00d`) | Belum disetujui | Implementasi 4D.3 memakai AppShell dan tujuh tab; tindakan item dibatasi, riwayat Item C pada artefak desain tetap perlu koreksi. Tidak ada screenshot baru sesuai standar tahap implementasi. |
| S07 | Draft V1 (menunggu review) | screens/it-requests/inbox/v1/ (Screen `da58c776c64b47a1a407b1c3516971ba`) | Belum disetujui | Frontend 4D.4 selesai; Kotak Masuk IT terpisah dari S04 |
| S08 | Draft V1 (menunggu review) | screens/it-requests/backlog/v1/ (Screen `551d8811284347f6b5dbac22041ec0ea`) | Belum disetujui | Frontend 4D.5 selesai; Demand dan Ready dalam dua tab resmi |
| S09 | Belum ada desain khusus | — | Belum disetujui | Frontend Registry Aplikasi 4D.6 memakai design system existing; menunggu review manual |
| S10 | Belum ada desain khusus | — | Belum disetujui | Frontend Detail Aplikasi 4D.7 memakai design system dan pola S09; menunggu review manual |
| S11 | Belum ada desain khusus | — | Belum disetujui | Frontend Daftar Proyek 4D.9.1 memakai design system dan pola registry existing; menunggu review manual |
| S12 | Belum dimulai | — | — | — |
| S13 | Belum dimulai | — | — | — |
| S14 | Belum dimulai | — | — | — |
| S15 | Belum dimulai | — | — | — |
| S16 | Belum dimulai | — | — | — |
| S17 | Belum dimulai | — | — | — |
| S18 | Belum dimulai | — | — | — |
| S19 | Belum dimulai | — | — | — |
| S20 | Belum dimulai | — | — | — |
| S21 | Belum dimulai | — | — | — |
| S22 | Belum dimulai | — | — | — |
| S23 | Belum dimulai | — | — | — |
| S24 | Belum dimulai | — | — | — |
| S25 | Belum dimulai | — | — | — |
| S26 | Belum dimulai | — | — | — |
| S27 | Belum dimulai | — | — | — |
| S28 | Belum ada desain khusus | — | Belum disetujui | Frontend Persetujuan Saya 4D.8 memakai design system dan pola existing; menunggu review manual |
| S29 | Belum dimulai | — | — | — |
| S30 | Belum dimulai | — | — | — |
| S31 | Belum dimulai | — | — | — |
| S32 | Belum dimulai | — | — | — |
| S33 | Belum dimulai | — | — | — |
| S34 | Belum dimulai | — | — | — |
| S35 | Belum dimulai | — | — | — |

## Riwayat S02

| Versi | Status | Screen ID di Stitch | Artefak lokal / catatan |
|---|---|---|---|
| V1 | Archived | `d1823ef011c84a32a7793003d88690ab` | `screens/dashboard/` |
| V2 | Archived | `63d339c348c943a6b2fa906f897627ab` | `screens/dashboard/v2/` |
| V3 | Archived | `3b41925b194e44119a47ab9fa54e2f7e` | `screens/dashboard/v3/` |
| V4 | Archived | belum terkonfirmasi sebagai nomor versi | Stitch memuat screen `34eb9e023d054913978364782ed705b9` berjudul “IT Dashboard — V3 Refined”; jangan menyamakan dengan V4 tanpa bukti |
| V5 | Archived | `45c5b1f20cdd46098052291d65fbac3e` | Stitch, judul “IT Dashboard V5”; belum diekspor lokal |
| V6 | **Approved** | `970368a9a41e42de9e00593622582c27` | `screens/dashboard/v6/`: screenshot, HTML, metadata |

## Pemeriksaan V6 terhadap PRD dan S02

| Area | Hasil | Gap/tindak lanjut |
|---|---|---|
| Unit aktif, lock, fase, internal testing, UAT, inbox/backlog, CR, maintenance, timeline, FE/BE | Tercakup secara visual | Pertahankan komponen ini sebagai baseline, periksa data nyata dan izin saat implementasi |
| Filter dan semantik metrik | **Gap** | S02/PRD mensyaratkan periode, tim, as-of, definisi metrik dan drilldown sesuai izin. V6 tidak menampilkan filter/periode as-of; HTML demo memakai tautan `#`. |
| Trial 14 hari kerja | **Gap** | V6 menulis “Hari ke-8/14” dan “6 hari sisa”, tetapi tidak menampilkan deadline absolut, kalender kerja, mode/exception, atau pemisahan executed/pass/acceptance. Countdown harus dihitung server dan diberi label hari kerja. |
| Lifecycle, acceptance dan closure | **Gap** | Stepper berakhir di “Delivery”; keputusan acceptance, release state, dan closure/pelepasan lock belum dibedakan. Detail unit dan UAT harus mempertahankan gate tersebut. |
| Jadwal historis | **Gap** | V6 menampilkan committed dan forecast, tetapi baseline awal, revisi committed, actual, dan alasan varians belum tampak. Sediakan detail/drilldown sesuai PRD. |
| Readiness backlog | **Konflik contoh data** | PRJ-025/R1 diberi label Ready/Siap Mulai tetapi item scope approval untuk unit yang sama masih pending. Status ready tidak boleh mendahului gate yang wajib. Perbaiki data/label pada penggunaan berikutnya; visual V6 tetap approved. |
| CR pada trial | **Perlu klasifikasi** | CR-018 berisi tambahan ekspor PDF pada unit yang sedang trial. PRD menyatakan scope baru default menjadi ticket baru; CR pengecualian memerlukan approval kedua sisi, impact, baseline dan retest. Ringkasan V6 belum menjelaskan jalur keputusan. |
| Lock vs kapasitas | **Konflik istilah** | “100% Kapasitas Tim Terkunci” berpotensi menyamakan resource lock dengan jam kerja. Lock adalah izin memulai unit, bukan utilisasi; persentase workload harus dihitung terpisah. |
| Kapasitas per individu | **Sebagian** | FE/BE dan interupsi 6 jam terlihat, tetapi planned vs actual, reserve, absence, availability dan dampak forecast tidak terurai. Persentase 103% hanya contoh, bukan kebijakan lembur. |
| Ketepatan data demo | **Konflik contoh** | HTML menyebut “Senin, 22 Desember 2026”; tanggal itu jatuh pada **Selasa**. Timestamp relatif “hari ini/kemarin” perlu tanggal absolut sebagai acuan. |
| Role dan state | **Gap** | V6 hanya contoh IT Manager desktop. State kosong/loading/error, menu/objek menurut grant, mobile drawer, dark mode, keyboard/kontras, serta alternatif daftar timeline belum approved. |

Gap di atas adalah catatan dokumentasi, bukan permintaan mengubah PRD, business rules, atau screen V6. Halaman berikutnya wajib merujuk V6 dan DESIGN_SYSTEM.md sambil memenuhi spesifikasi produk.

## Pekerjaan berikutnya

1. Konfirmasi pemetaan arsip V4 bila diperlukan untuk traceability; V1–V5 tetap berstatus Archived.
2. Saat mendesain halaman berikutnya, gunakan komponen Approved V6 dan review komponen Proposed pada DESIGN_SYSTEM.md.
3. Saat ada instruksi desain/implementasi terpisah, selesaikan gap bisnis dan aksesibilitas di atas berdasarkan PRD dan spesifikasi; jangan menafsirkan dummy data V6 sebagai aturan.


## Batch 01 — Authentication

| Halaman | Versi | Status | Screen ID | Referensi |
|---|---|---|---|---|
| S01 Login | V1 | Approved visual baseline | 0face9cd7a95443a9dad2a65b4b3936d | Dashboard V6 Approved; Design System v1.0 |

Implementasi Tahap 4C.2 mempertahankan split layout desktop V1. Pada mobile panel ilustrasi disembunyikan. Alert sesi berakhir muncul hanya saat sesi berakhir atau mode uji state; validasi field, loading, error kredensial generik, redirect internal, dan dark mode adalah penyesuaian state/responsive. HTML Stitch tetap artefak visual, bukan sistem autentikasi production.

## Batch 02 — Request Management

Tiga screen berikut dihasilkan **masing-masing satu Draft V1** dalam project Stitch `8806546518692614361`, memakai Dashboard V6 (`970368a9a41e42de9e00593622582c27`) sebagai referensi visual. Tiap direktori memuat screenshot PNG, HTML dengan CSS tersemat, dan `metadata.json` berisi resource Stitch serta catatan review. Belum ada approval untuk ketiganya.

| Screen | Rute resmi | Screen ID Stitch | Artefak |
|---|---|---|---|
| S04 Daftar Permintaan | `/requests` | `8eacd097520b44dbb18e7721bd97f447` | `screens/requests/list/v1/` |
| S05 Buat Permintaan | `/requests/new` | `4684edf774e7409284e5b3818232aee2` | `screens/requests/create/v1/` |
| S06 Detail Permintaan | `/requests/[id]` | `fd1302a39ddb4506a949476006bd6633` | `screens/requests/detail/v1/` |

**Perbedaan scope/IA:** Istilah “Request Inbox” pada instruksi batch dipetakan ke S04 karena dipasangkan dengan “Daftar Permintaan.” `SCREEN_LIST.md` menetapkan S04 sebagai **My/Department Requests**, sedangkan **IT Request Inbox** adalah S07 (`/it/requests`) dengan izin/tindakan triase yang berbeda. S07 tetap Belum dimulai dan tidak dibuat pada batch ini. S06 menunjukkan contoh tindakan reviewer untuk menjelaskan detail sesuai permission, bukan pengganti S07.

### Gap dan pemeriksaan sebelum approval

| Area | Temuan pada Draft V1 | Acuan/tindak lanjut |
|---|---|---|
| Layout S04/S05 | Sidebar menutupi judul/filter/kolom awal S04 dan sisi kiri form S05 pada screenshot ekspor. | Perbaiki komposisi dan uji viewport desktop/mobile sebelum approval. |
| Data contoh antarhalaman | `REQ-1038` memiliki judul, pemohon, status administratif, dan ringkasan delivery berbeda pada S04 dan S06. | Samakan dataset sintetis; jangan jadikan contoh Stitch sebagai business rule. |
| Kebijakan lampiran S05 | Tampilan menyatakan batas **10 MB per file** dan format tertentu sebagai aturan tetap. | Batas/format harus mengikuti kebijakan resmi; jangan mengunci angka dari draft. |
| Izin dan gate tindakan | S04 menampilkan Tarik; S06 menampilkan Catat keputusan/Kembalikan item yang sudah mempunyai keputusan. | Periksa izin per objek, status, versi, dan konsekuensi sebelum tindakan aktif. Approval departemen dan scope/development tidak boleh terlewati. |
| Kebutuhan S05 | Contoh memakai profil IT Manager pada form requester, salah satu item belum lengkap, dan tanggal format AS. | Pastikan konteks role/grant, validasi submit server (≥1 item lengkap sesuai tipe), dan format tanggal Indonesia. Draft boleh belum lengkap. |
| State dan perilaku S06 | Footer HTML mengklaim loading/empty/error/stale-version aktif, tetapi screen statis tidak membuktikan perilaku itu. | Review state interaktif dan respons server pada tahap desain/implementasi yang berwenang. |
| Identitas visual | Draft memakai wordmark “IT Nexus” sementara baseline V6 menggunakan ITPM. | Selaraskan brand sebelum approval tanpa mengganti token visual V6. |

Komponen baru Batch 02 dicatat sebagai **Proposed** di `DESIGN_SYSTEM.md`. Gap di atas adalah hasil review desain, bukan perubahan PRD atau business rules.

### Revisi terarah Batch 02

V1 S04–S06 dipertahankan sebagai **arsip draft**. V2 masing-masing adalah revisi baru dan tetap **Draft**, bukan Approved. Semua direktori V2 berisi screenshot Stitch, HTML/CSS tersemat, dan metadata. Hasil verifikasi mengutamakan screenshot aktual, bukan klaim tekstual Stitch.

| Screen | V2 Stitch ID | Perbaikan terverifikasi | Gap tersisa |
|---|---|---|---|
| S04 `/requests` | `d60c365fca4c483cb93159c17efd6f57` | Wordmark ITPM.; judul, pemohon, status administratif dan keputusan REQ-1038 diselaraskan sebagian dengan S06. | Sidebar masih menutupi judul/filter/kolom awal pada screenshot. Aplikasi terkait REQ-1038 masih berbeda dari S06; tindakan Tarik dan izin objek perlu validasi. |
| S05 `/requests/new` | `0a4990c723cf482fbcde69e2ab7aca39` | Aturan lampiran 10 MB/format tetap dihapus; identitas pemohon dan format tanggal Indonesia; Draft dan Submit dibedakan; wordmark ITPM. | Sidebar masih menutupi bagian kiri atas form pada screenshot. Upload/validasi tetap contoh statis dan memerlukan guard server. |
| S06 `/requests/[id]` | `6d6be53b6c83448396894775ef45c00d` | Wordmark ITPM.; shell tidak overlap; Item A/B read-only, tindakan reviewer pada Item C pending; klaim footer tentang state otomatis dihapus. | Aktivitas terbaru masih menyebut keputusan “Perlu Revisi” untuk Item C yang pada panel utama berstatus Pending; riwayat revisinya belum dijelaskan. Izin/versi belum dapat dibuktikan oleh HTML. |

Satu percobaan edit korektif tambahan untuk shell S04 menghasilkan dua screen Stitch yang rusak (`5dc8cb764d32457e95ad837df74d9c24`, `4ff8d3a6db94409ea1061326b2793d35`). Keduanya **tidak diadopsi sebagai versi, tidak diekspor**, dan tidak dipakai sebagai referensi. Pola shell yang tampak benar pada S06/S07/S08 dicatat sebagai Proposed untuk diterapkan dan diuji lagi pada S04/S05; baseline V6 tidak diubah.

## Batch 03 — IT Request Inbox & Demand Management

`SCREEN_LIST.md` menetapkan **dua screen resmi** pada cakupan ini: S07 `/it/requests` dan S08 `/it/backlog`. Triase, analisis requirement, scope approval, dan readiness ditampilkan sebagai panel/tab/alur pada S07/S08 atau tautan ke detail S06 dan persetujuan S28 yang sudah ada di IA; tidak dibuat route/screen tambahan. S28 tetap Belum dimulai. S04 adalah daftar pemohon/departemen dan tidak digabung dengan S07. Keduanya dibuat satu Draft V1 per screen memakai project Stitch `8806546518692614361`, Dashboard V6 sebagai referensi visual, dan design system asset `assets/4809880688079782755`.

| Screen resmi | Nama | Route | Stitch Screen ID | Export | Status |
|---|---|---|---|---|---|
| S07 | IT Request Inbox / Kotak Masuk IT | `/it/requests` | `da58c776c64b47a1a407b1c3516971ba` | `screens/it-requests/inbox/v1/` | Draft V1 |
| S08 | Demand/Ready Backlog | `/it/backlog` | `551d8811284347f6b5dbac22041ec0ea` | `screens/it-requests/backlog/v1/` | Draft V1 |

### Pemeriksaan Batch 03 terhadap PRD dan spesifikasi

| Area | Hasil visual | Gap/tindak lanjut |
|---|---|---|
| S07 triase, claim, klasifikasi, keputusan per item, alasan, umur, riwayat dan tautan S06 | Tercakup; REQ-1038 memakai identitas inti yang selaras dengan S06. Sidebar tidak overlap. | Ambang KPI “>3 hari” adalah contoh, belum kebijakan resmi. Claim, akses lampiran, keputusan, dan konflik versi wajib dijaga server sesuai grant/status/versi. |
| S07 routing maintenance/emergency | Jalur dan alasan terlihat; penjelasan tidak otomatis membuat fitur/proyek/tugas. | Pastikan routing aktual mengikuti policy; darurat tidak menjadi bypass gate atau lock. |
| S08 Demand/Ready, analisis requirement, in/out scope, dependency, estimasi FE/BE, sign-off dan readiness gate | Tercakup pada tab Demand/panel evaluasi; Item A REQ-1038 diberi label belum Ready; sidebar tidak overlap. | Tab Ready dan seluruh transisi gate tidak tampak pada screenshot statis. Angka umur salah satu contoh tidak selaras dengan tanggal as-of; hitung dari kalender/policy efektif. |
| Persetujuan dan kapasitas | S08 menunjukkan Business Owner dan IT Manager menunggu persetujuan versi v2; estimasi awal FE/BE berupa rentang, tanpa committed date. | Keputusan approval harus untuk versi tepat dan persetujuan tidak dapat dibuktikan oleh HTML. Ketersediaan 1 FE/1 BE, dependency, WBS dan lock harus diverifikasi sebelum Ready/start. |
| Pola bersama | S07/S08 memakai shell desktop yang terlihat tidak overlap. | Dark mode, mobile 360px, empty/loading/error, keyboard, dan respons API belum ditampilkan atau diuji. |

Semua komponen Batch 03 yang baru tetap **Proposed** di `DESIGN_SYSTEM.md`. Tidak ada perubahan PRD, aturan bisnis, atau source code aplikasi.

## Tahap 4A/4B — Frontend Foundation & Dashboard S02

**Status visual S02:** IT Dashboard V6 tetap **Approved** sebagai referensi. **Status implementasi S02:** pratinjau frontend berbasis fixture sintetis **selesai untuk Tahap 4A/4B, perlu review pengguna**. Keduanya adalah status terpisah; implementasi ini tidak mengubah approval visual V6 atau status Proposed komponen lain. Route `/dashboard` tampil di `localhost:3000` tanpa backend saat `npm run dev`.

| Area | Hasil implementasi | Sisa gap / batas |
|---|---|---|
| Fondasi | Token semantik V6, Plus Jakarta Sans, light/dark foundation, shadcn button existing, card/badge/avatar/input/status, loading/empty/error, satu shell untuk workspace. | Dark mode belum Approved sebagai desain. Kontras mikrocopy dan audit screen reader lebih lanjut diperlukan. |
| Shell & navigasi | Sidebar desktop terpisah dari main, collapse; drawer mobile dengan Escape; active route; menu lain berlabel Segera dan non-interaktif. | Grant/permission bukan disimpulkan dari role demo; integrasi sesi backend belum dilakukan. |
| Dashboard | Summary, trial, active delivery, lifecycle, progress, internal testing, lock, jadwal, next action, FE/BE workload, timeline, perhatian, upcoming, inbox, backlog, operasi, aktivitas. | Drilldown/tindakan nyata menunggu halaman dan API tahap berikutnya; data berizin harus berasal dari backend. |
| Perbaikan gap V6 | Hari contoh dikoreksi ke Selasa; trial 14 hari kerja dari kalender fixture dengan deadline absolut; acceptance/release/closure eksplisit; baseline awal, committed, forecast terpisah; PRJ-025/R1 tidak diberi status Ready; resource lock terpisah dari utilisasi. | Kalender kerja, deadline, gate, lock, kapasitas, dan status otoritatif harus dihitung/divalidasi backend. Filter periode/tim hanya mencakup satu snapshot fixture. |
| Verifikasi | TypeScript, lint, build production lulus. HTTP `/dashboard` 200. Chrome CDP: desktop 1440px sidebar 256px dan main mulai x=256; collapse 78px; mobile 360px `scrollWidth=360`, drawer tertutup di x=-280 dan dapat dibuka/ditutup dengan Escape; dark background berubah; tidak ada browser error. | Pemeriksaan browser adalah visual/layout desktop dan mobile pada fixture ini, belum pengujian end-to-end atau lint aksesibilitas otomatis. |

Struktur, cara menjalankan, mekanisme fixture development-only, rencana integrasi REST, deviasi visual, dan batasan diuraikan di `README.md`. V6 Stitch HTML tidak disalin menjadi halaman statis; implementasi memakai komponen React yang dapat dipakai ulang. Tidak ada implementasi Login, Request Management, atau business logic backend pada tahap ini.


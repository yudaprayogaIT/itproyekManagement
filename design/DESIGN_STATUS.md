# Design Status

Baseline visual: **IT Dashboard V6 Approved** dan **DESIGN_SYSTEM.md Baseline v1.0**. Project Stitch: `8806546518692614361`. Approval pengguna berlaku untuk referensi visual; gap kesesuaian produk tetap tercatat. Halaman lain belum didesain.

| ID | Status | Versi/artefak | Review/approval | Catatan |
|---|---|---|---|---|
| S01 | Belum dimulai | — | — | — |
| S02 | Approved visual: V6 | screens/dashboard/v6/ | Disetujui pengguna pada 16 Des 2026 | Gap konten/perilaku di bawah tetap terbuka |
| S03 | Belum dimulai | — | — | — |
| S04 | Belum dimulai | — | — | — |
| S05 | Belum dimulai | — | — | — |
| S06 | Belum dimulai | — | — | — |
| S07 | Belum dimulai | — | — | — |
| S08 | Belum dimulai | — | — | — |
| S09 | Belum dimulai | — | — | — |
| S10 | Belum dimulai | — | — | — |
| S11 | Belum dimulai | — | — | — |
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
| S28 | Belum dimulai | — | — | — |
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


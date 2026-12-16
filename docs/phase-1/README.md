# IT Project & Request Management System

**Paket spesifikasi produk dan bisnis — Tahap 1**  
Versi 1.1-draft | 16 Desember 2026 | Internal perusahaan

Dokumentasi ini menjadi acuan review business owner, tim Software Development dan IT Manager sebelum desain UI/UX, ERD, API contract dan implementasi. Nama produk bersifat sementara. Sistem mengelola permintaan hingga penyerahan aplikasi, bukan sekadar task board.

## Cara membaca

| Dokumen | Isi |
|---|---|
| [01_PRODUCT_VISION](docs/01_PRODUCT_VISION.md) | Visi, masalah, persona, tujuan dan ukuran keberhasilan |
| [02_PRD](docs/02_PRD.md) | Spesifikasi produk utama, model domain, pengalaman pengguna dan keputusan |
| [03_PROJECT_SCOPE](docs/03_PROJECT_SCOPE.md) | Scope P0/P1/P2, batas sistem, rollout |
| [04_BUSINESS_RULES](docs/04_BUSINESS_RULES.md) | Aturan operasional, pengecualian dan konfigurasi |
| [05_WORKFLOW](docs/05_WORKFLOW.md) | State machine, gate, transisi dan skenario alternatif |
| [06_ROLE_PERMISSION_MATRIX](docs/06_ROLE_PERMISSION_MATRIX.md) | RBAC, data scope, action dan visibility |
| [07_FUNCTIONAL_REQUIREMENTS](docs/07_FUNCTIONAL_REQUIREMENTS.md) | Requirement teridentifikasi, prioritas, perilaku yang wajib tersedia |
| [08_NON_FUNCTIONAL_REQUIREMENTS](docs/08_NON_FUNCTIONAL_REQUIREMENTS.md) | Security, reliabilitas, performa, usability dan operasional |
| [09_ACCEPTANCE_CRITERIA](docs/09_ACCEPTANCE_CRITERIA.md) | Skenario Given/When/Then dan traceability |

## Prinsip sumber kebenaran

- PRD: tujuan, model konseptual dan pengalaman produk. Scope menentukan batas versi pertama.
- Business Rules dan Workflow menetapkan perilaku bisnis dan transisi. Permission Matrix menentukan siapa berwenang pada setiap tindakan. Ketiganya berlaku bersama.
- Functional Requirements (`FR-...`) dan Non-functional Requirements (`NFR-...`) harus diuji lewat acceptance criteria (`AC-...`). Jika ada konflik antardokumen, catat keputusan revisi; jangan menebak atau mengubah aturan secara diam-diam.
- Label P0 = wajib versi pertama; P1 = setelah MVP stabil; P2 = kandidat lanjutan. P0 bukan berarti semua fitur harus dibuat dalam satu sprint.
- Aturan trial 14 hari kerja, strict default untuk kelalaian user, dua developer, dan pemisahan request/feature/task merupakan fondasi. Detail kebijakan tambahan ditandai sebagai default desain/usulan di PRD §12.
- Dokumen masih draft untuk review perusahaan, bukan SOP resmi yang telah ditandatangani. Tidak ada data operasional aktual yang diklaim; semua contoh adalah simulasi.

## Riwayat revisi

**v1.1-draft — Change Request & Rework Control.** Mempertahankan keputusan v1.0 (khususnya 14 hari kerja, strict/flexible trial, single active delivery unit, dua developer dan maintenance lane). Menambah BR-SC-09–20 dan BR-RP-05, FR/AC-68–74 (P0), E2E-15–18, serta memperbarui PRD, scope, workflow, matrix permission dan NFR terkait. ID lama tetap. Total: 74 FR (67 P0, 5 P1, 2 P2), 77 business rules, 28 NFR dan 18 E2E. 

Kebijakan hold review 5 hari kerja dan detail keputusan redesign adalah default desain yang masih perlu pengesahan. Tidak ada auto-unlock saat hold, tidak ada auto-accept saat trial habis. Scope change tidak boleh menimpa histori maupun menghitung sunk effort dua kali. Tidak ada kode atau database schema baru dalam paket ini.

## Urutan kerja

Review dan sahkan keputusan bisnis → finalisasi Tahap 1 → information architecture/UI → ERD/schema/API/security architecture → WBS implementasi FE/BE dan test plan teknis → implementasi → internal testing → user trial → acceptance/closure. Pilihan platform standalone/modul dan technology stack belum dikunci.

## Aturan bagi coding agent

Jangan membuat kode produksi dari paket ini tanpa tahap desain teknis. Jangan hardcode dua orang, 14 hari, satu cabang, approval chain, atau daftar status ke UI saja. Terapkan gate, permission, data scope, transisi, kalender dan audit di backend. Jangan menganggap timeout sebagai UAT passed atau izin release. Jangan menambah P1/P2 diam-diam ke P0. Setiap implementasi dan test harus merujuk ID requirement. Seluruh operasi kritis (approval, start, close, lock, expiry) harus atomic/idempotent sesuai rancangan teknis.

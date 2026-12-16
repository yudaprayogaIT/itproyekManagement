# Screen Specifications

Acuan: SCREEN_LIST.md dan Information Architecture Tahap 2 §2–4. Ini kebutuhan informasi dan komponen untuk persiapan desain, bukan penetapan aturan baru. Tindakan selalu mengikuti permission, state, dan validasi server.

| ID | Komponen / interaksi | Informasi yang harus tampak |
|---|---|---|
| S01 | Form login, pesan error sesi, pengalihan aman | Identitas, status sesi, tujuan redirect yang sah |
| S02 | Filter periode/tim, KPI, unit aktif, antrean tindakan, kapasitas, maintenance | Status unit/lock, backlog, risiko, UAT, CR; ringkasan sesuai role |
| S03 | Daftar pekerjaan pribadi, tab tugas/review/UAT/approval | Penugasan, deadline, blocker, tindakan yang diizinkan |
| S04 | Daftar, filter, pencarian, status terpisah | Request sendiri/departemen, keputusan item, ringkasan delivery |
| S05 | Form bertahap, item berulang, checklist, simpan draft, submit | Jenis/aplikasi atau nama usulan, origin, owner/PIC, konsep, item, kriteria penerimaan, lampiran |
| S06 | Header, tab Overview/Items/Concept/Approval/Related Delivery/Discussion/History | Status administratif, keputusan dan alasan per item, versi, relasi feature/unit, jadwal yang sah |
| S07 | Inbox, filter/claim, panel review per item, tindakan keputusan | Kelengkapan konsep, duplikasi, mapping, alasan, riwayat reviewer |
| S08 | Tab Demand/Ready, filter dan antrean planning | Readiness gap, prioritas, aging, estimasi, status gate |
| S09 | Daftar registry, filter, ringkasan operasi | Aplikasi, owner, criticality, modul, maintenance ringkas |
| S10 | Tab Overview/Modules & Features/Projects/Releases/Operations | Identitas aplikasi, ownership, histori delivery dan operasi |
| S11 | Portfolio list, filter, ringkasan parent/unit | Tujuan proyek, unit, outcome, kesehatan, target dan status |
| S12 | Form proyek dari request diterima atau proposal internal | Sumber, sponsor, tujuan, aplikasi, scope awal dan otorisasi |
| S13 | Header parent, daftar unit/release, permintaan terkait | Tujuan, agregasi delivery, outcome per unit, status parent |
| S14 | Header gate/lock; tab Overview/Scope/Features/Technical/Tasks/Timeline/Quality/Changes/Release/History | Baseline dan versi, requirement, WBS/estimasi, dependency, jadwal, test, trial, CR, keputusan dan audit |
| S15 | Detail registry, versi, relasi dan test coverage | Aplikasi/modul, requirement, scope per unit, histori versi, test terkait |
| S16 | List/board, filter unit/kategori/assignee, aksi sesuai izin | Task, status, effort, dependency, blocker, due date |
| S17 | Header, checklist, log kerja, review, relasi | Deliverable, assignee, estimasi/aktual, evidence, test dan blocker |
| S18 | Gantt dengan legenda dan alternatif tabel/daftar | Parent/unit/fase, baseline awal, committed, forecast, aktual, dependency, kalender kerja |
| S19 | Grid kapasitas/kalender, filter tim/orang/periode, warning | FE/BE per individu, reserve, absensi, alokasi, lock, overload dan override |
| S20 | Wizard proposal/impact/disposition/schedule/approval/apply | Diff versi, requirement/task terdampak, effort remaining/rework, asumsi unknown, persetujuan versi tepat |
| S21 | Antrean internal test, trial, triage; filter/deadline | Build, hasil test, trial hampir habis, feedback dan tanggung jawab |
| S22 | Header deadline hari kerja, daftar case, feedback, signoff | Build/lingkungan, akses, hasil per case, evidence, feedback, acceptance dan status trial |
| S23 | Detail feedback, klasifikasi, fix/retest/convert | Expected/actual, reproduksi, waktu, severity, build retest, relasi task atau ticket baru |
| S24 | Antrean maintenance, filter severity/aplikasi, jalur emergency | Dampak, status, assignee, aging, workaround, gangguan aktif |
| S25 | Header insiden, timeline, task/log, verifikasi, closure | Kronologi, severity, aplikasi/versi, interruption, dampak kapasitas, resolusi |
| S26 | Daftar/timeline ringkasan published dengan filter | Proyek/release yang dipublikasikan, tanggal dan tingkat kepastian yang aman |
| S27 | Filter periode/as-of/dimensi, tab metrik dan drilldown | Demand, delivery, kapasitas, quality, operations, rework; definisi dan denominator |
| S28 | Inbox approval, preview versi, approve/return/reject | Objek, scope, perubahan, approver berwenang, alasan dan versi tepat |
| S29 | Daftar read/unread, filter, deep link | Jenis peristiwa, waktu, ringkasan sesuai izin, tujuan tindakan |
| S30 | Pengelolaan cabang/departemen/tim/member/delegasi | Struktur, keanggotaan, keahlian, rentang delegasi |
| S31 | Pengelolaan user/role/grant/scope | Identitas, peran, batas data dan otorisasi |
| S32 | Editor hari/jam/exception dan preview snapshot | Kalender kerja, pengecualian, dampak perhitungan tanggal |
| S33 | Daftar versi policy, draft/effective, detail/override | Mode dan batas kebijakan, versi, alasan, tanggal berlaku |
| S34 | Daftar/editor template dan kategori | Template technical work/test, kategori, status pemakaian |
| S35 | Pencarian audit read-only, filter dan detail masked | Actor, waktu, objek, aksi, alasan, versi, detail sesuai izin |

## Pola bersama

- Shell: sidebar sesuai grant, topbar, breadcrumb, notifikasi, profil; detail unit punya navigasi parent dan tab. Filter, tab, rentang tanggal, dan view dapat di-bookmark.
- Daftar: pencarian/filter, pagination, status dengan teks+ikon, empty/loading/error/permission state. Pada mobile gunakan kartu atau kolom yang menyusut tanpa menyembunyikan keputusan penting.
- Form/tindakan: label nyata, validasi per field dan ringkasan error, indikasi perubahan belum tersimpan, konflik versi, konfirmasi konsekuensi. Gate yang gagal menjelaskan alasan dan langkah berikutnya; approval/lock/closure tidak optimistis.
- Data: gunakan contoh sintetis, bedakan 0/unknown/N/A, tampilkan zona waktu dan tanggal absolut. Jangan menampilkan attachment atau detail objek di luar izin. Timeline memiliki tampilan daftar.
- Detail proses dan pengecualian tetap merujuk ke Tahap 1 v1.1, terutama workflow, business rules, dan role permission matrix.


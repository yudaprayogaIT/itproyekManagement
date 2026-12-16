# 01 — Product Vision

Versi 1.1-draft | 16 Desember 2026

## 1. Latar belakang

Perusahaan memiliki beberapa cabang, departemen dan aplikasi internal. Permintaan aplikasi baru, penambahan fitur, integrasi, perubahan proses dan perbaikan bug berkompetisi atas kapasitas IT. Tim Software Development saat ini hanya dua orang: satu Frontend Developer untuk web dan mobile, satu Backend Developer untuk database, backend dan API/integrasi. Tim ERP dan Hardware berada di luar tim tersebut. Tidak ada QA, software support atau maintenance specialist khusus; kedua developer juga menangani analisis, testing, release, troubleshooting dan maintenance sesuai tanggung jawab masing-masing.

Satu request sering berisi banyak fitur, tetapi terlihat kecil karena hanya dihitung sebagai satu ticket. Pengembangan dianggap selesai ketika coding selesai, padahal pengujian user, perbaikan dan penerimaan membutuhkan waktu. Developer berpindah proyek sebelum proyek lama stabil, sehingga timeline terganggu. Laporan manual tidak cukup menjelaskan kapasitas atau sumber keterlambatan.

## 2. Problem statements

| ID | Masalah | Dampak | Respons produk |
|---|---|---|---|
| PB-01 | Permintaan tanpa kanal dan owner jelas | Duplikasi, komitmen informal | Portal, delegasi, audit |
| PB-02 | Konsep bisnis tidak lengkap | Iterasi tanpa akhir | Readiness gate, revision |
| PB-03 | Satu request disamakan satu fitur | Scope dan estimasi menyesatkan | Request item, feature, requirement, WBS |
| PB-04 | Semua dianggap mendesak | Prioritas berubah tanpa dasar | Triage, scoring, approval |
| PB-05 | Dua spesialis dianggap interchangeable | Overcommitment | Capacity per individu dan dependency |
| PB-06 | Coding selesai dianggap proyek selesai | QA dan UAT tidak terjadwal | Internal test, trial, closure |
| PB-07 | Feedback terlambat dan scope creep | Timeline pekerjaan baru berantakan | Trial deadline, feedback classification, change control |
| PB-08 | Bug existing tidak terlihat | Beban maintenance tidak terukur | Maintenance lane, interruption, work log |
| PB-09 | Jadwal awal ditimpa | Laporan tidak objektif | Baseline, revision dan forecast |
| PB-10 | Manajemen hanya melihat jumlah ticket | Kompleksitas dan kapasitas tidak terlihat | Portfolio, KPI, benefit dan delay analysis |
| PB-11 | Dokumentasi menyita waktu | Developer makin sedikit waktu coding | Input sekali, rekap otomatis, template |
| PB-12 | Konsep berubah setelah development dimulai | Pekerjaan yang sudah selesai bisa tidak berlaku, proyek lain tertunda dan histori kontribusi hilang | Change Request, rework disposition, impact analysis dan baseline versi baru |

## 3. Visi

Menjadi pusat pengelolaan kebutuhan, proyek dan pekerjaan IT perusahaan yang mengendalikan permintaan, memastikan kesiapan bisnis, menjaga kualitas delivery, melindungi fokus developer, dan menghasilkan laporan manajemen yang dapat ditelusuri.

**Value proposition:** satu permintaan dapat dipecah secara transparan menjadi banyak fitur dan pekerjaan teknis; jadwal tidak dianggap selesai sampai unit delivery melewati pengujian dan closure yang benar. User mendapatkan kepastian proses, IT mendapatkan kendali kapasitas, dan manajemen mendapatkan gambaran objektif.

## 4. Persona dan kebutuhan

| Persona | Tujuan | Yang harus terlihat |
|---|---|---|
| Origin user/cabang | Menyampaikan kebutuhan lewat jalur departemen | Status yang diizinkan, feedback terkait |
| Requester resmi | Menggabungkan kebutuhan dan mengajukan konsep | Request items, revision, keputusan dan jadwal |
| Business PIC | Menjawab pertanyaan, mengatur UAT | Scope, acceptance criteria, test cases, deadline |
| Business Owner/atasan | Menyetujui kebutuhan, scope dan penerimaan | Dampak, prioritas bisnis, perubahan scope, hasil UAT |
| Frontend Developer | Menyelesaikan UI/UX, web/mobile dan pengujian | Task, dependency API, workload, interruption |
| Backend Developer | Menyelesaikan schema, logic, API dan integrasi | Technical design, task, dependency, workload |
| IT Reviewer/Project Lead | Triage, estimasi, kontrol scope dan jadwal | Backlog, readiness, lock, risk, acceptance |
| IT Manager | Menentukan prioritas, jadwal, exception | Portfolio, kapasitas, dev vs maintenance, risiko |
| Executive | Melihat kontribusi, target dan keterbatasan | Ringkasan periodik, trend, benefit, baseline variance |
| System Admin | Mengelola konfigurasi dan akses | Organization, policy, audit, master data |

Role dapat dirangkap. Role adalah tanggung jawab, bukan kebutuhan penambahan jabatan.

## 5. Tujuan dan non-tujuan

Tujuan P0: semua permintaan resmi tercatat; scope disepakati; estimasi berdasarkan pekerjaan; satu unit development aktif per tim secara default; testing dan trial terukur; maintenance memiliki jalur sendiri; jadwal dan keputusan dapat diaudit; dashboard dasar dapat menjawab status dan kapasitas.

Non-tujuan: menggantikan GitLab, CI/CD, ERP, HRIS, chat perusahaan atau seluruh proses hardware; mengawasi aktivitas komputer developer; mewajibkan AI; otomatis memberikan janji delivery berdasarkan nomor antrean.

## 6. Ukuran keberhasilan

| ID | Metrik | Definisi dan target awal usulan |
|---|---|---|
| KPI-01 | Request coverage | Request tercatat / seluruh permintaan yang diketahui; target 100%, denominator memerlukan audit kanal luar |
| KPI-02 | Scope compliance | Unit development standar yang dimulai dengan baseline disetujui / seluruh unit standar yang dimulai; 100% |
| KPI-03 | Technical readiness | Unit standar dengan WBS, estimasi dan PIC / unit standar yang dimulai; 100% |
| KPI-04 | Lock compliance | Start tanpa lock valid atau override / seluruh start; 0 |
| KPI-05 | Test compliance | Unit standar yang membuka trial setelah internal test lulus / seluruh pembukaan trial; 100% |
| KPI-06 | Trial accountability | Trial selesai dengan outcome eksplisit / seluruh trial yang mencapai resolusi; 100% |
| KPI-07 | Audit coverage | Perubahan baseline resmi dan override yang memiliki actor, waktu, alasan / seluruh perubahan tersebut; 100% |
| KPI-08 | Maintenance visibility | Interupsi tercatat / seluruh interupsi yang diketahui; target 100% |
| KPI-09 | Admin overhead | Target median pencatatan rutin ≤15 menit/orang/hari, tidak termasuk analisis dan planning yang memang pekerjaan produktif |
| KPI-10 | Management reporting | Laporan periode dapat dihitung dari histori sistem tanpa rekap manual status proyek |
| KPI-11 | Controlled scope changes | Material change yang diterapkan dengan approval versi dan impact lengkap / seluruh material change yang diterapkan; target 100% |
| KPI-12 | Rework visibility | CR applied dengan disposition dan estimasi pekerjaan terdampak / seluruh CR applied yang berdampak pada pekerjaan; target 100% |

Target ini usulan untuk pilot, bukan data performa saat ini. On-time delivery, lead time, defect rate dan business benefit ditetapkan baseline setelah data cukup. Tidak memakai jumlah task sebagai ranking produktivitas individu.

## 7. Prinsip desain

1. Controlled demand: penerimaan request berbeda dari janji pengerjaan.
2. Scope transparency: satu request bukan satu pekerjaan.
3. Realistic capacity: FE dan BE tidak diasumsikan saling menggantikan.
4. Protected development: lock sampai closure atau pengecualian resmi; bug kritis tetap dapat ditangani.
5. Shared accountability: user memiliki konsep dan acceptance; IT memiliki solusi teknis dan kualitas.
6. Historical truth: baseline dan histori tidak dihapus untuk mempercantik KPI.
7. Lightweight governance: jalur sederhana untuk pekerjaan kecil, template dan otomatisasi untuk mengurangi administrasi.
8. Safe delivery: trial kedaluwarsa tidak setara penerimaan ataupun izin production.

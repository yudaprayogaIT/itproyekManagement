# ITPM Fullstack Next.js — Tahap 4D.3

Fondasi Next.js App Router, Dashboard S02, Login S01, daftar permintaan S04, formulir S05, dan detail permintaan S06. Dashboard V6 dan Login V1 adalah baseline visual Approved. S04–S06 V2 tetap Draft. Login dan permission preview hanya simulasi development.

## Menjalankan pratinjau

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000/login`. Root mengarah ke `/dashboard`, lalu workspace mengarahkan pengguna tanpa session ke Login. Database belum diperlukan. PowerShell yang memblokir `npm.ps1` dapat memakai `npm.cmd run dev`.

Gunakan akun sintetis berikut untuk mencoba Login pada development:

```text
Email: demo@demo.com
Kata sandi: demo123
```

Kredensial uji ada di `data_dummy/auth.json`. Setelah login, buka `/requests` dari sidebar. Coba tab **Permintaan Saya** dan **Permintaan Departemen**, pencarian REQ-1038, filter, urutan, dan pagination. Tombol **Buat Permintaan** membuka `/requests/new`. Coba simpan draf belum lengkap, lanjutkan draf dari daftar, lalu kirim permintaan lengkap. Coba form login kosong, email/kata sandi salah, tombol lihat kata sandi, dan menu pengguna → **Keluar**. Buka `/login?reason=expired` untuk melihat state sesi berakhir; alert tidak tampil secara default. Refresh workspace mempertahankan session selama masa berlaku 30 menit. Tujuan `next` hanya menerima route workspace internal yang tersedia (`/dashboard`, `/requests`, `/requests/new`); URL eksternal kembali ke Dashboard.

Fixture sintetis di `data_dummy/` hanya dipakai saat `NODE_ENV=development`. Build production menampilkan state penjelas pada Login dan tidak mengizinkan session preview. Cookie session preview bersifat HttpOnly dan ditandatangani oleh proses development, tanpa password atau bearer token di localStorage. Ini bukan autentikasi atau izin akses nyata. Menu halaman yang belum dibuat tetap berlabel **Segera** dan tidak dapat diklik.

## Arsitektur fullstack

Satu aplikasi Next.js App Router berada di root repository, dengan satu `package.json`, `package-lock.json`, dan instalasi dependencies. UI yang sudah ada tetap di `src/app/`, `src/features/`, dan `src/components/`. REST API berikutnya menggunakan `src/app/api/v1/`; logika domain di `src/server/modules/`, akses database di `src/server/database/`, dan autentikasi serta otorisasi di `src/server/security/`. Schema dan migrasi PostgreSQL/Prisma kelak berada di `prisma/`. Folder server dan Prisma dibuat saat implementasinya disetujui.

Route Handlers hanya menjadi adapter HTTP; business logic dan validasi workflow berada di modul server. Kode client membaca data backend melalui REST `/api/v1`, tidak mengimpor modul server atau mengakses database. API tetap dapat digunakan aplikasi mobile dan integrasi eksternal. Fixture sintetis tetap di `data_dummy/` dan hanya tersedia saat development.

## Struktur aplikasi

| Lokasi                                | Fungsi                                                                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `src/app/(workspace)/layout.tsx`      | Satu AppShell untuk semua halaman workspace                                                                            |
| `src/components/layout/app-shell.tsx` | Sidebar, topbar, breadcrumb, drawer mobile, tema                                                                       |
| `src/config/workspace-routes.ts`      | Metadata route, active navigation, dan breadcrumb berdasarkan pathname                                                 |
| `src/types/workspace.ts`              | Tipe bersama pengguna pratinjau dan navigasi                                                                           |
| `src/lib/data-access.ts`              | Satu batas baca data workspace dan Dashboard                                                                           |
| `src/lib/preview-auth.ts`             | Session preview bertanda tangan dan validasi redirect                                                                  |
| `src/app/login/`                      | Login S01, form dan action preview                                                                                     |
| `src/app/(workspace)/dashboard/`      | Route S02, loading, dan error boundary                                                                                 |
| `src/app/(workspace)/requests/`       | Route daftar S04, loading, dan error boundary                                                                          |
| `src/app/(workspace)/requests/new/`   | Route S05 dan server action preview Draft/Submit                                                                        |
| `src/features/dashboard/`             | Tampilan, filter, tipe snapshot, dan fungsi presentasi Dashboard                                                       |
| `src/features/requests/`              | Tipe request, turunan status item, dan tampilan daftar S04                                                             |
| `src/components/ui/`                  | Komponen UI yang dapat dipakai ulang                                                                                   |
| `data_dummy/requests.json`            | Satu fixture entitas request, item, versi, origin, katalog nama, dan delivery summary untuk S04 serta layar berikutnya |
| `data_dummy/request-access.json`      | Cakupan baca dan kemampuan akun preview; bukan permission production                                                   |
| `data_dummy/*.json`                   | Fixture sintetis Dashboard, pengguna, navigasi, dan login                                                              |
| `src/app/globals.css`                 | Token semantik light/dark dan layout shell                                                                             |

Route baru kelak menambahkan label pada `workspace-routes.ts`. Breadcrumb mengikuti pathname; segmen dinamis yang belum punya label khusus menampilkan nilai segmennya. Konfigurasi menu pratinjau masih berada di `data_dummy/navigation.json` karena navigasi nyata nantinya bergantung pada sesi dan hak akses dari backend.

## Tahap 4D.2 — S05 Buat Permintaan

S05 memakai AppShell dan token visual yang sudah ada. Form memisahkan identitas, konsep, item berulang, serta tinjauan. Draft boleh belum lengkap; Submit memeriksa jenis/aplikasi, origin, owner/PIC, konsep, seluruh item, dan routing policy preview. S04 membuka S05 dan menampilkan hasil Draft/Submit setelah navigasi maupun reload. Draf preview yang dibuat pada tahap ini dapat dilanjutkan melalui tautan pada baris S04; draf fixture lama tidak memiliki data formulir untuk diedit. Tindakan keputusan item belum dibuat.

## Tahap 4D.3 — S06 Detail Permintaan

Route `/requests/[id]` menampilkan tujuh tab: Ringkasan, Item Kebutuhan, Konsep, Persetujuan, Pengembangan Terkait, Diskusi, dan Riwayat. S04 membuka detail permintaan dalam cakupan preview; submit S05 menuju detail hasilnya. Detail membaca sumber fixture yang sama melalui `src/lib/data-access.ts`, termasuk formulir dari draft/submit preview selama proses development aktif. REQ-1038 memiliki rincian sintetis tambahan untuk contoh; fixture lain menampilkan state kosong jika datanya belum tersedia. Permintaan di luar cakupan dan ID yang tidak ada menampilkan not-found yang sama.

Detail hanya untuk baca. Data fixture tidak menyediakan audit lengkap, diskusi, atau relasi pengembangan terverifikasi. S06 tidak mengarang persetujuan, aktivitas reviewer, jadwal, maupun tindakan mutasi. Review item, approval, diskusi, dan lampiran unduhan menunggu permission, validasi versi, dan penyimpanan backend. Desain S06 V2 tetap Draft; contoh riwayat Item C pada desain tidak dipakai karena tidak konsisten dengan status item aktif. Mulai tahap ini, implementasi tidak menghasilkan artefak desain atau screenshot baru; referensi lama tetap disimpan.

`data_dummy/requests.json` tetap satu sumber fixture request: katalog, 12 request awal, dan `routing_policy` sintetis untuk departemen/cabang dan jenis yang tersedia. `data_dummy/request-access.json` mengaktifkan pembuatan draf untuk akun demo. Perubahan selama preview disimpan dalam memori proses development melalui `src/lib/data-access.ts`, tanpa mengubah JSON sumber atau memakai database. Data bertahan saat navigasi dan reload browser, tetapi hilang ketika proses server development dimulai ulang; penyimpanan ini hanya berlaku untuk satu proses lokal dan bukan penyimpanan production. ID request/item berupa UUID baru, kode REQ bertambah dari fixture, dan versi bertambah setiap kali draf disimpan atau disubmit.

Lampiran hanya menyimpan **nama berkas** pada preview; isi berkas tidak diunggah atau disimpan. Submit menempatkan permintaan pada status administratif menunggu persetujuan departemen sesuai routing policy fixture, dengan keputusan item `PENDING` dan delivery `NOT_PLANNED`. Submit membuat referensi antrean approval **pratinjau** untuk versi dan approver yang sesuai, tanpa keputusan approval. Submit tidak membuat scope, proyek, development, atau jadwal committed. Integrasi REST, otorisasi, upload, dan persistensi production tetap pekerjaan tahap berikutnya.

## Integrasi backend berikutnya

Saat integrasi REST disetujui, ganti login action dengan `POST /api/v1/auth/login`, pembacaan session dengan `GET /api/v1/auth/me`, dan logout action dengan `POST /api/v1/auth/logout`. Modul server harus menyediakan cookie session yang aman, CSRF, Origin check, rate limit, dan otorisasi. Ubah pembacaan data di `src/lib/data-access.ts` menjadi request REST. Pertahankan kontrak DTO yang disepakati atau hasilkan dari OpenAPI. TanStack Query sudah tersedia untuk kebutuhan data jarak jauh yang interaktif.

Untuk S04, ganti `getRequestsData` pada batas data access yang sama dengan `GET /api/v1/requests` saat API tersedia. Server harus menerapkan scope, filter, sorting, pagination, dan permission secara otoritatif. Fixture S04 memuat 12 request dengan field `state`, `current_version.items[].decision`, dan `delivery_summary` terpisah. Agregasi keputusan item dihitung dari item; tidak disimpan sebagai status administratif baru. REQ-1038 memakai aplikasi POS Kasir Cabang, Jaka Sembungwati, serta tiga item sesuai konsep S06. Penerimaan item untuk analisis tidak menyatakan scope approved atau jadwal committed.

## Batas pratinjau

- Perhitungan trial, approval, kapasitas, readiness, dan resource lock saat ini hanya presentasi fixture. Nilai otoritatif harus berasal dari backend.
- Filter periode/tim memiliki pilihan “Semua” dan satu nilai fixture; keduanya menampilkan snapshot yang sama.
- Dark theme adalah fondasi Proposed, belum approval visual. State mobile, keyboard, dan kontras perlu review produk lanjutan.
- Integrasi backend belum dibuat. Tindakan review/approval pada S06 tetap tidak tersedia sampai ada guard backend.

## Tahap 4D.4 — S07 Kotak Masuk IT

Route `/it/requests` menampilkan antrean triase IT tersendiri dari S04, dengan pencarian, filter tahap/keputusan/tipe/departemen/umur, urutan umur, pagination, panel item, dan tautan ke detail S06. Data dibaca dari fixture permintaan yang sama melalui `src/lib/data-access.ts`; cakupan inbox pratinjau ditetapkan di `data_dummy/request-access.json`. Draf, permintaan yang masih menunggu persetujuan departemen, penolakan, dan pembatalan tidak masuk antrean. Status SUBMITTED saja tidak membuktikan approval versi aktif; jumlah siap ditinjau hanya menghitung approval versi aktif yang terbukti atau jalur yang tidak mewajibkannya. Umur memakai hari kalender dan tanggal as-of fixture tanpa ambang overdue yang belum disahkan.

Klaim, klasifikasi jalur, dan keputusan per item ditampilkan nonaktif sampai backend menyediakan authorization, validasi workflow/versi, serta persistence. Fixture belum menyediakan penugasan reviewer, jalur, audit lengkap, maupun bukti persetujuan untuk semua versi aktif; nilai tersebut tidak diasumsikan. S07 V1 tetap Draft dan review visual dilakukan manual oleh pengguna.

## Tahap 4D.5 — S08 Demand & Backlog

Route `/it/backlog` memisahkan Demand dari antrean triase S07. Demand menampilkan item yang diterima untuk analisis, pencarian/filter, umur sejak pengajuan, panel requirement, draft scope, prioritas, estimasi awal FE/BE, serta bukti readiness yang masih kurang. Tab Ready kosong karena fixture belum memuat unit dengan approval scope, WBS, dan gate readiness terverifikasi. Contoh draft analisis dari desain S08 V1 ditambahkan pada item REQ-1038 di fixture request yang sama, tanpa menyatakan scope approved atau jadwal committed.

Tindakan analisis, sign-off, prioritas, readiness, dan jadwal tetap nonaktif sampai backend menyediakan izin, approval versi tepat, validasi workflow/lock, dan persistence. S08 V1 tetap Draft; review visual dilakukan manual oleh pengguna.

## Tahap 4D.6 — S09 Registry Aplikasi

Route `/applications` menampilkan aplikasi yang diizinkan pada pratinjau dengan pencarian, filter siklus hidup/kritikalitas/owner, owner bisnis dan teknis, serta jumlah permintaan terkait dalam cakupan. Metadata sintetis ditambahkan ke katalog aplikasi pada fixture request existing. Data modul, release, dan tiket pemeliharaan belum tersedia; registry menandainya sebagai belum terhubung. Tambah/edit aplikasi tetap nonaktif sampai backend tersedia; tautan detail membuka S10.

Hitungan Ready S02 dan S08 berasal dari proyeksi backlog yang sama melalui `src/lib/data-access.ts`: 0 unit Ready terverifikasi. Contoh dashboard yang sebelumnya menyatakan Ready tanpa bukti unit dihapus; item Demand dashboard berasal dari fixture request yang sama. Tidak dibuat approval scope atau WBS fiktif. S09 belum memiliki desain khusus di `design/screens/`; implementasi memakai design system dan komponen existing untuk review manual.

## Tahap 4D.6A — Stabilisasi frontend dan konsistensi data

S02, S04, S07, dan S08 memakai request berizin dari satu fixture melalui `src/lib/data-access.ts`. Jumlah permintaan Dashboard mengikuti cakupan S04; jumlah inbox dan kebutuhan review IT mengikuti cakupan/state S07; Demand dihitung per item yang diterima untuk analisis dan belum direncanakan; Ready berasal dari unit dengan bukti gate S08 (saat ini 0). Detail S06 memakai identitas request yang sama. Baris request dan proyek lama yang tidak ada di sumber data terkait dihapus dari fixture Dashboard. Timestamp as-of pratinjau dipakai bersama dan umur dihitung menurut hari kalender Asia/Jakarta. KPI persentase tanpa pembagi ditampilkan N/A; contoh kapasitas, trial, lock, dan operasi tetap data sintetis, bukan bukti backend.

Audit terhadap Phase 2 API Specification menyisakan gap integrasi: form preview hanya menyimpan `origin_branch_ids` dan routing satu departemen, sedangkan API memerlukan pasangan `branch_id`/`department_id` per origin; `requesting_department_id` tetap field terpisah. `acceptance_criteria` form masih teks tunggal, sedangkan API memakai array. Tanggal form DD/MM/YYYY perlu dikonversi menjadi tanggal lokal `YYYY-MM-DD` beserta zona waktu yang jelas; instant API memakai ISO 8601 UTC. Preview belum menerapkan `If-Match`/`row_version`, idempotency, approval terhadap versi target dan hash, atau validasi izin serta workflow otoritatif. Semua itu menunggu REST/backend; aksi approval, triase, scope approval, readiness, dan resource lock tetap nonaktif.

## Tahap 4D.7 — S10 Detail Aplikasi

Route `/applications/[id]` dibuka dari Registry S09 dan menampilkan identitas, lifecycle, kritikalitas, owner, lima tab IA, serta permintaan terkait yang berada dalam cakupan preview. Detail di luar izin atau tidak ada memakai not-found yang sama; loading dan error mempunyai state sendiri. Referensi module, feature, release, dan operation belum tersedia; referensi proyek diturunkan dari registry S11 sesuai cakupan preview tanpa menggandakan entitas. S10 tetap hanya baca; REST, otorisasi objek, dan rincian entitas menunggu backend. Review visual dilakukan manual; status approval desain tidak berubah.

## Tahap 4D.8 — S28 Persetujuan Saya

Route `/approvals` menampilkan antrean pending dan riwayat keputusan yang ditugaskan kepada akun aktif, dengan pencarian/filter, detail versi request, item kebutuhan, dan tombol keputusan yang nonaktif. `data_dummy/approvals.json` menyimpan referensi approval ke request/versi existing; isi request tetap pada fixture request. Submit S05 membuat referensi pending hanya di memori development. Dua request fixture berstatus `DEPT_APPROVAL` ditugaskan sesuai routing kepada Rina dan Doni; akun demo IT Manager tidak memiliki tugas approval dan melihat empty state, tanpa impersonasi atau grant baru. Status request tidak dipakai sebagai bukti approval versi aktif; approval lama tidak membuka triase. Dashboard menghitung approval pending yang ditugaskan pada akun aktif dari proyeksi S28. Keputusan, delegasi, validasi hash/versi, dan histori otoritatif menunggu REST/backend.

## Tahap 4D.9.1 — S11 Daftar Proyek

Pemeriksaan Foundation & Intake: route dan fixture S04–S10/S28 sudah memakai satu batas data access, tetapi approval, scope, readiness, serta izin objek belum otoritatif. **Temuan 4D.9.1:** contoh unit aktif `PRJ-024/R1` di Dashboard belum memiliki entitas project/unit kanonis; rekonsiliasinya dicatat pada 4D.9.1A di bawah.

Route `/projects` menampilkan proyek induk dalam cakupan preview dengan pencarian, filter, urutan, pagination, dan ringkasan unit. `data_dummy/projects.json` menjadi sumber proyek dan unit yang terpisah, terhubung ke aplikasi dan satu item request yang diterima untuk analisis melalui ID. Contoh proyek bisnis berada pada Penjajakan; contoh inisiatif internal IT masih Draf. Keduanya belum memiliki bukti scope, WBS, progress, jadwal committed, atau outcome; UI menampilkan N/A/belum tersedia. Entry point S12/S13 diaktifkan pada tahap berikutnya; tindakan transaksinya tetap memerlukan backend.

## Tahap 4D.9.1A — Konsistensi Data Proyek

Audit terbatas `dashboard.json`, `projects.json`, `requests.json`, dan registry aplikasi menunjukkan `PRJ-024/R1` hanya contoh Dashboard, tanpa proyek induk, sponsor, sumber demand, unit, atau bukti gate kanonis. Contoh tersebut ditandai ilustrasi nonoperasional pada S02; status, progress, jadwal, dan lock contoh tidak menjadi metrik registry. S02 menghitung unit aktif dan menampilkan identitas, status, unit, progress, serta jadwal dari proyeksi `projects.json` melalui shared data access yang sama dengan S11. Tab Proyek S10 menampilkan proyek terkait berdasarkan application ID dan grant proyek; tanpa relasi berizin tetap empty state. Relasi fixture saat ini unik dan tidak yatim; tidak ada bukti untuk menaikkan PRJ-024/R1 menjadi proyek operasional.

Dependency S12/S13: backend harus mengotorisasi sumber proyek (item demand yang diterima beserta versi/approval tepat, atau proposal internal yang disetujui), sponsor dan cakupan objek, relasi request/item/aplikasi, serta pembentukan delivery unit. Backend juga harus memvalidasi versi, workflow, izin, scope/WBS, jadwal, progress, readiness, dan status agregat sebelum menyimpan atau menampilkan nilai otoritatif. DTO Phase 2 belum menyediakan proyeksi lengkap untuk bukti tersebut di preview; aksi transaksi dan validasi production belum diaktifkan.

## Tahap 4D.9.2 — S12 Buat Proyek

Route `/projects/new` membuka form calon proyek dari S11 untuk akun preview yang memiliki cakupan proyek dan aplikasi. Item Demand dipilih per item eligible dari proyeksi S08; inisiatif internal IT tidak memerlukan request user. Validasi memeriksa sumber, aplikasi, owner, calon sponsor, akun IT, dan referensi item sesuai cakupan. Ringkasan input dan error tersedia, tetapi Simpan Draf dan Buat Proyek nonaktif: fixture belum memiliki proposal internal yang disetujui, otorisasi sumber/sponsor, atau jalur draft proyek. Tidak ada mutasi `projects.json`/request, unit baru, scope approved, jadwal committed, readiness, atau lock.

Dependency S13 dan backend: kontrak calon input menyimpan ID request/item/versi secara terpisah dari proyek dan unit. Backend perlu memverifikasi approval proposal internal atau sumber Demand yang berwenang, grant objek, sponsor, versi item, relasi aplikasi, dan aturan workflow sebelum membuat proyek induk; S13 harus membaca proyek/unit kanonis serta outcome agregat dari API berizin. Preview belum menyediakan DTO approval proyek atau penyimpanan draft proyek.

## Tahap 4D.9.3 — S13 Detail Proyek

Route `/projects/[id]` menampilkan parent project yang berada dalam grant preview, dengan tab Ringkasan, Unit Pengembangan, Permintaan Terkait, dan Ringkasan Pengembangan sesuai IA. S11 dan tab Proyek S10 menautkan ID proyek kanonis ke S13. Detail memakai `projects.json` melalui shared data access yang sama dengan S02/S10/S11; unit, request, dan item ditautkan melalui ID, sedangkan feature, latar belakang, tujuan, prioritas, progress, jadwal committed, dan outcome tampil belum tersedia saat fixture tidak memiliki bukti. Status parent tidak disimpulkan dari jumlah atau satu status unit. Proyek di luar grant memakai not-found yang sama dengan ID tidak dikenal.

Dependency S14: detail unit memerlukan otorisasi objek, scope/version dan approval, WBS/plan, jadwal, quality/trial, acceptance/closure, progress evidence, serta lock yang divalidasi backend. Aksi kelola proyek tetap nonaktif.

## Tahap 4D.10.1 — S14 Detail Unit Pengembangan

Route `/projects/[id]/units/[unitId]` dan link S13 memakai unit kanonis di `projects.json` melalui shared data access, dengan 404 seragam bagi ID salah atau di luar grant proyek. Sepuluh tab mengikuti IA. Readiness diproyeksikan dari bukti versi aktif dan tujuh gate; fixture saat ini belum memuat scope, plan, jadwal, lock, QA, acceptance, release, atau closure sehingga seluruh gate belum terverifikasi. Status parent dan unit tetap terpisah, progress N/A, forecast/committed belum tersedia, serta tindakan transaksi dan route S15–S23 nonaktif. Tidak ada perubahan fixture unit atau status approval visual.

Catatan spesifikasi saat 4D.10.1: BR-PL-01 dan IA membedakan Ready Backlog non-penjadwalan dari start gate committed schedule, sedangkan BR-SC-06 saat itu memasukkan kalender/phase/jadwal dan approval ke Definition of Ready. Dependency S15: registry Feature dan pemetaan request item → feature → requirement versi → scope unit harus berizin dan kanonis; approval tepat versi, WBS, estimasi, jadwal, QA, trial, CR, lock, dan closure masih memerlukan API serta validasi backend.

## Tahap 4D.10.1A — Readiness Rule Alignment

BR-SC-06 dan BR-PL-01 diselaraskan menjadi tiga gate tanpa status lifecycle baru: Ready for Scheduling untuk masuk Ready Backlog berdasarkan scope aktif dan technical plan; Schedule Commitment untuk memeriksa kapasitas, kalender/fase, dependency, konflik dan approval Manager sebelum jadwal committed; Ready to Start Development untuk memeriksa ulang bukti aktif, committed schedule, blocker, tanggal dan availability sebelum memperoleh lock claim atomik. Estimasi FE/BE, forecast, committed schedule dan lock claim tetap data berbeda. S14 sekarang menampilkan tiga kelompok gate dan status lock terpisah; fixture tanpa bukti tetap belum terverifikasi. S08, S13, S18, dan S19 mempertahankan semantik yang sama tanpa screen baru. Phase 1 Workflow/FR/AC serta Phase 2 IA/ERD/API/Traceability diperbarui; backend harus mengekspos versi input dan hasil gate secara berizin serta menegakkan validasi saat transaksi.

## Tahap 4D.10.2 — S15 Feature Management

Route `/features/[id]` membaca registry Feature kanonis di `data_dummy/features.json` melalui shared data access. S10 menampilkan Module dan Feature dari sumber tersebut; S13 dan S14 menautkan Feature melalui `scope_features` pada versi scope unit yang valid dalam grant proyek. Dua scope contoh berstatus DRAFT dan bukan pointer baseline aktif, sehingga tidak ada scope approved, requirement version, acceptance criteria, progress, task, test, CR, atau release yang diklaim. S15 membedakan pemetaan Request Item langsung dari item sumber proyek; fixture belum memiliki `source_review_id` untuk pemetaan langsung. Aksi transaksi dan entry point S16–S23 nonaktif. Dependency S16–S19: backend berizin perlu menyediakan task/version dan link requirement, WBS baseline serta work log untuk progress; test/build/acceptance untuk coverage; schedule committed/forecast dan resource assignment/lock claim untuk timeline/workload. Fixture dan tiga readiness gate 4D.10.1A tidak diubah.

## Pemeriksaan

```bash
npx tsc --noEmit
npm run lint
npm run test:functional
npm run build
```

Build mungkin membutuhkan akses internet untuk mengambil Plus Jakarta Sans melalui `next/font/google`. Pada PowerShell yang memblokir `.ps1`, gunakan `npx.cmd` dan `npm.cmd`.

Tangkapan verifikasi browser sebelumnya ada di `design/implementation/dashboard/dashboard-desktop-cdp.png` dan `design/implementation/dashboard/dashboard-mobile-cdp.png`. Keduanya adalah artefak implementasi lokal, bukan desain V6 yang Approved.

Tangkapan implementasi Tahap 4C.2 ada di `design/implementation/login/login-desktop.png`, `login-mobile.png`, `login-mobile-dark.png`, dan `dashboard-auth-desktop.png`. Screenshot Login adalah hasil aplikasi lokal; baseline Approved tetap artefak S01 V1 di `design/screens/auth/login/v1/`.

Tangkapan implementasi S04 ada di `design/implementation/requests/list/requests-desktop.png`, `requests-mobile.png`, dan `requests-mobile-dark.png`. Screenshot ini adalah hasil aplikasi lokal untuk review, bukan perubahan status desain S04 menjadi Approved.

Tangkapan implementasi S05 ada di `design/implementation/requests/create/`: `create-desktop-light.png`, `create-desktop-dark.png`, `create-mobile-light.png`, dan `create-mobile-dark.png`. Screenshot ini adalah hasil aplikasi lokal, bukan perubahan status desain S05 menjadi Approved.

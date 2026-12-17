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

Lampiran hanya menyimpan **nama berkas** pada preview; isi berkas tidak diunggah atau disimpan. Submit menempatkan permintaan pada status administratif menunggu persetujuan departemen sesuai routing policy fixture, dengan keputusan item `PENDING` dan delivery `NOT_PLANNED`. Submit tidak membuat approval, scope, proyek, development, atau jadwal committed secara otomatis. Integrasi REST, otorisasi, upload, dan persistensi production tetap pekerjaan tahap berikutnya.

## Integrasi backend berikutnya

Saat integrasi REST disetujui, ganti login action dengan `POST /api/v1/auth/login`, pembacaan session dengan `GET /api/v1/auth/me`, dan logout action dengan `POST /api/v1/auth/logout`. Modul server harus menyediakan cookie session yang aman, CSRF, Origin check, rate limit, dan otorisasi. Ubah pembacaan data di `src/lib/data-access.ts` menjadi request REST. Pertahankan kontrak DTO yang disepakati atau hasilkan dari OpenAPI. TanStack Query sudah tersedia untuk kebutuhan data jarak jauh yang interaktif.

Untuk S04, ganti `getRequestsData` pada batas data access yang sama dengan `GET /api/v1/requests` saat API tersedia. Server harus menerapkan scope, filter, sorting, pagination, dan permission secara otoritatif. Fixture S04 memuat 12 request dengan field `state`, `current_version.items[].decision`, dan `delivery_summary` terpisah. Agregasi keputusan item dihitung dari item; tidak disimpan sebagai status administratif baru. REQ-1038 memakai aplikasi POS Kasir Cabang, Jaka Sembungwati, serta tiga item sesuai konsep S06. Penerimaan item untuk analisis tidak menyatakan scope approved atau jadwal committed.

## Batas pratinjau

- Perhitungan trial, approval, kapasitas, readiness, dan resource lock saat ini hanya presentasi fixture. Nilai otoritatif harus berasal dari backend.
- Filter periode/tim memiliki pilihan “Semua” dan satu nilai fixture; keduanya menampilkan snapshot yang sama.
- Dark theme adalah fondasi Proposed, belum approval visual. State mobile, keyboard, dan kontras perlu review produk lanjutan.
- S07, S08, dan integrasi backend belum dibuat. Tindakan review/approval pada S06 tetap tidak tersedia sampai ada guard backend.

## Pemeriksaan

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Build mungkin membutuhkan akses internet untuk mengambil Plus Jakarta Sans melalui `next/font/google`. Pada PowerShell yang memblokir `.ps1`, gunakan `npx.cmd` dan `npm.cmd`.

Tangkapan verifikasi browser sebelumnya ada di `design/implementation/dashboard/dashboard-desktop-cdp.png` dan `design/implementation/dashboard/dashboard-mobile-cdp.png`. Keduanya adalah artefak implementasi lokal, bukan desain V6 yang Approved.

Tangkapan implementasi Tahap 4C.2 ada di `design/implementation/login/login-desktop.png`, `login-mobile.png`, `login-mobile-dark.png`, dan `dashboard-auth-desktop.png`. Screenshot Login adalah hasil aplikasi lokal; baseline Approved tetap artefak S01 V1 di `design/screens/auth/login/v1/`.

Tangkapan implementasi S04 ada di `design/implementation/requests/list/requests-desktop.png`, `requests-mobile.png`, dan `requests-mobile-dark.png`. Screenshot ini adalah hasil aplikasi lokal untuk review, bukan perubahan status desain S04 menjadi Approved.

Tangkapan implementasi S05 ada di `design/implementation/requests/create/`: `create-desktop-light.png`, `create-desktop-dark.png`, `create-mobile-light.png`, dan `create-mobile-dark.png`. Screenshot ini adalah hasil aplikasi lokal, bukan perubahan status desain S05 menjadi Approved.

# ITPM Frontend — Tahap 4C.2

Fondasi Next.js App Router, Dashboard S02, dan Login S01. Dashboard V6 dan Login V1 adalah baseline visual Approved. Login preview pada tahap ini hanya simulasi development; desain Dashboard tidak diubah.

## Menjalankan pratinjau

```bash
cd frontend
npm run dev
```

Buka `http://localhost:3000/login`. Root mengarah ke `/dashboard`, lalu workspace mengarahkan pengguna tanpa session ke Login. Backend dan database belum diperlukan. PowerShell yang memblokir `npm.ps1` dapat memakai `npm.cmd run dev`.

Gunakan akun sintetis berikut untuk mencoba Login pada development:

```text
Email: demo@itpm.test
Kata sandi: Preview123!
```

Kredensial uji ada di `data_dummy/auth.json`. Coba form kosong, email/kata sandi salah, tombol lihat kata sandi, dan menu pengguna → **Keluar**. Buka `/login?reason=expired` untuk melihat state sesi berakhir; alert tidak tampil secara default. Refresh Dashboard mempertahankan session selama masa berlaku 30 menit. Tujuan `next` hanya menerima route workspace internal yang tersedia (`/dashboard`); URL eksternal kembali ke Dashboard.

Fixture sintetis di `data_dummy/` hanya dipakai saat `NODE_ENV=development`. Build production menampilkan state penjelas pada Login dan tidak mengizinkan session preview. Cookie session preview bersifat HttpOnly dan ditandatangani oleh proses development, tanpa password atau bearer token di localStorage. Ini bukan autentikasi atau izin akses nyata. Menu halaman yang belum dibuat tetap berlabel **Segera** dan tidak dapat diklik.

## Struktur frontend

| Lokasi | Fungsi |
|---|---|
| `src/app/(workspace)/layout.tsx` | Satu AppShell untuk semua halaman workspace |
| `src/components/layout/app-shell.tsx` | Sidebar, topbar, breadcrumb, drawer mobile, tema |
| `src/config/workspace-routes.ts` | Metadata route, active navigation, dan breadcrumb berdasarkan pathname |
| `src/types/workspace.ts` | Tipe bersama pengguna pratinjau dan navigasi |
| `src/lib/data-access.ts` | Satu batas baca data workspace dan Dashboard |
| `src/lib/preview-auth.ts` | Session preview bertanda tangan dan validasi redirect |
| `src/app/login/` | Login S01, form dan action preview |
| `src/app/(workspace)/dashboard/` | Route S02, loading, dan error boundary |
| `src/features/dashboard/` | Tampilan, filter, tipe snapshot, dan fungsi presentasi Dashboard |
| `src/components/ui/` | Komponen UI yang dapat dipakai ulang |
| `data_dummy/*.json` | Semua data sintetis Dashboard, pengguna, navigasi, dan login |
| `src/app/globals.css` | Token semantik light/dark dan layout shell |

Route baru kelak menambahkan label pada `workspace-routes.ts`. Breadcrumb mengikuti pathname; segmen dinamis yang belum punya label khusus menampilkan nilai segmennya. Konfigurasi menu pratinjau masih berada di `data_dummy/navigation.json` karena navigasi nyata nantinya bergantung pada sesi dan hak akses dari backend.

## Integrasi backend berikutnya

Saat integrasi REST disetujui, ganti login action dengan `POST /api/v1/auth/login`, pembacaan session dengan `GET /api/v1/auth/me`, dan logout action dengan `POST /api/v1/auth/logout`. Backend harus menyediakan cookie session yang aman, CSRF, Origin check, rate limit, dan otorisasi. Ubah pembacaan data di `src/lib/data-access.ts` menjadi request REST. Pertahankan kontrak DTO yang disepakati atau hasilkan dari OpenAPI. TanStack Query sudah tersedia untuk kebutuhan data jarak jauh yang interaktif.

## Batas pratinjau

- Perhitungan trial, approval, kapasitas, readiness, dan resource lock saat ini hanya presentasi fixture. Nilai otoritatif harus berasal dari backend.
- Filter periode/tim memiliki pilihan “Semua” dan satu nilai fixture; keduanya menampilkan snapshot yang sama.
- Dark theme adalah fondasi Proposed, belum approval visual. State mobile, keyboard, dan kontras perlu review produk lanjutan.
- Halaman selain Dashboard dan Login serta integrasi backend belum dibuat.

## Pemeriksaan

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Build mungkin membutuhkan akses internet untuk mengambil Plus Jakarta Sans melalui `next/font/google`. Pada PowerShell yang memblokir `.ps1`, gunakan `npx.cmd` dan `npm.cmd`.

Tangkapan verifikasi browser sebelumnya ada di `design/implementation/dashboard/dashboard-desktop-cdp.png` dan `design/implementation/dashboard/dashboard-mobile-cdp.png`. Keduanya adalah artefak implementasi lokal, bukan desain V6 yang Approved.

Tangkapan implementasi Tahap 4C.2 ada di `design/implementation/login/login-desktop.png`, `login-mobile.png`, `login-mobile-dark.png`, dan `dashboard-auth-desktop.png`. Screenshot Login adalah hasil aplikasi lokal; baseline Approved tetap artefak S01 V1 di `design/screens/auth/login/v1/`.

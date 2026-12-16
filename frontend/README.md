# ITPM Frontend — Tahap 4A/4B

Fondasi Next.js App Router dan implementasi Dashboard S02. Referensi visual: `design/screens/dashboard/v6/` dan `design/DESIGN_SYSTEM.md` Baseline v1.0. Aplikasi frontend terpisah dari backend; tahap ini hanya menampilkan **fixture sintetis** di mode development.

## Menjalankan pratinjau

```bash
cd frontend
npm run dev
```

Buka `http://localhost:3000`; root mengarahkan ke `/dashboard`. Backend dan database tidak diperlukan. Bila PowerShell memblokir `npm.ps1`, jalankan `npm.cmd run dev` atau gunakan terminal Command Prompt. Pastikan port 3000 tidak digunakan aplikasi lain.

Pratinjau fixture **hanya aktif jika `NODE_ENV=development`**. Build production menampilkan state penjelas tanpa data mock. Ini bukan autentikasi dan tidak memberikan izin akses nyata. Tidak ada mutasi atau koneksi backend pada halaman ini. Menu lain diberi label **Segera** dan tidak dapat diklik.

## Struktur

| Lokasi | Fungsi |
|---|---|
| `src/app/(workspace)/layout.tsx` | Satu shell untuk halaman workspace |
| `src/components/layout/app-shell.tsx` | Sidebar, topbar, active route, collapse, drawer mobile, toggle tema |
| `src/app/(workspace)/dashboard/` | Route S02, loading dan error boundary |
| `src/features/dashboard/dashboard-view.tsx` | Komposisi section dashboard dan visualisasi data |
| `src/features/dashboard/filters.tsx` | Kontrol periode/tim pada fixture tunggal |
| `src/features/dashboard/types.ts` | Tipe DTO pratinjau |
| `src/features/dashboard/presentation.ts` | Format tanggal, hitung hari kerja dari kalender fixture, ringkasan kapasitas |
| `src/features/dashboard/data.ts` | Satu batas baca data untuk mock; kelak diganti REST client |
| `src/components/ui/` | Button existing, card, badge, avatar, input, status, loading/empty/error |
| `data_dummy/*.json` | Snapshot dashboard, pengguna demo, dan menu pratinjau |
| `src/app/globals.css` | Token semantik light/dark dan layout shell |

## Integrasi backend berikutnya

Ganti isi `getDashboardPreview` dengan data access berbasis REST `/api/v1` dan sesi backend sesuai Technical Architecture Tahap 2. Pertahankan tipe DTO/kontrak yang disepakati atau hasilkan dari OpenAPI; validasi dan otorisasi tetap di backend. TanStack Query yang sudah tersedia dipakai saat interaksi data jarak jauh benar-benar dibutuhkan. Perhitungan trial, approval, kapasitas, readiness, dan resource lock saat ini **hanya presentasi fixture**; nilai otoritatif harus berasal dari backend. Jangan mengirim mutasi mock ke backend.

## Deviasi dan gap

- Komposisi, warna, tipografi, shell, dan urutan section mengikuti Dashboard V6. Stepper menampilkan **Acceptance** serta **Release & Closure** secara eksplisit agar tidak menyamakan Development selesai dengan proyek selesai.
- Tanggal hari pada V6 dikoreksi menjadi **Selasa, 22 Desember 2026**. Trial memakai daftar 14 hari kerja sintetis, dengan 25 Desember sebagai pengecualian kalender contoh; backend kelak menghitung kalender policy yang berlaku.
- Ready Backlog hanya menghitung PRJ-026/R1. PRJ-025/R1 tetap Demand karena scope approval belum selesai. Resource lock ditampilkan terpisah dari utilisasi FE/BE.
- Filter periode/tim memiliki pilihan “Semua” dan satu nilai fixture; keduanya menampilkan snapshot yang sama karena data contoh hanya memuat satu periode dan satu tim. Filter lintas data nyata menunggu API.
- Sumber data berizin, otorisasi, gate, tanggal committed/forecast, audit, dan status trial belum terhubung ke backend. Dark theme adalah fondasi **Proposed**, belum approval visual. State mobile, keyboard dan kontras perlu review produk lanjutan.
- Navigasi seluruh IA belum diimplementasikan; halaman selain Dashboard tetap diberi label belum tersedia. Tidak ada Login atau Request Management pada tahap ini.

## Pemeriksaan

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Build membutuhkan akses internet satu kali untuk mengunduh Plus Jakarta Sans melalui `next/font/google`, lalu Next.js membundel font secara lokal. Pada mesin Windows dengan PowerShell yang memblokir skrip `.ps1`, gunakan `npx.cmd` dan `npm.cmd`.

Tangkapan verifikasi browser tersedia di `design/implementation/dashboard/dashboard-desktop-cdp.png` (1440px) dan `design/implementation/dashboard/dashboard-mobile-cdp.png` (360px). Keduanya adalah hasil implementasi lokal, bukan artefak desain V6 yang Approved.

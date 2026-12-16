# Design Brief — ITPM

Status visual: **IT Dashboard V6 Approved**; **Design System Baseline v1.0**. [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) dan [artefak V6](screens/dashboard/v6/) menjadi referensi visual utama untuk halaman berikutnya. Tahap 1 v1.1 tetap sumber aturan produk; Tahap 2 tetap sumber IA dan spesifikasi teknis.

## Produk dan pengguna

IT Project & Request Management System mengelola permintaan pengembangan dan maintenance, kesiapan dan prioritas, kapasitas, delivery, internal testing, User Trial, acceptance, closure, serta laporan historis. Satu request dapat memiliki banyak item; proyek dapat memiliki beberapa delivery unit. Pengguna mencakup origin user, requester resmi, Business Owner, Business PIC, developer, IT Reviewer/Lead, IT Manager, executive, dan System Admin. FE/BE adalah keahlian/alokasi; hak akses mengikuti grant, scope data, state, dan otorisasi objek.

## Kebutuhan desain

- Gunakan hirarki dan visualisasi V6 untuk membuat informasi penting cepat dipahami: unit aktif, gate berikutnya, pekerjaan yang butuh keputusan, kapasitas per individu, serta dampak maintenance dan emergency.
- Pisahkan status administratif request, keputusan per item, dan status delivery. Bedakan parent project dari delivery unit; tampilkan baseline, committed, forecast, dan aktual sesuai izin dan konteks.
- Request dan UAT harus nyaman di mobile; review, planning, timeline dan laporan mengutamakan efisiensi desktop. Detail dan interaksi mengikuti [SCREEN_SPECIFICATIONS.md](SCREEN_SPECIFICATIONS.md).

## Navigasi dan karakter visual

Satu shell dengan menu sesuai grant. IA mengelompokkan Workspace, Permintaan, Demand, Delivery, Quality, Operations, Portfolio, Registry, dan Settings; penempatan menu dapat menyesuaikan V6 tanpa mengubah route atau permission. Breadcrumb, tab dan deep link mengikuti IA Tahap 2.

Karakter visual **modern expressive SaaS**: lime green, charcoal, muted teal, white surfaces, rounded modules, minimal borders, data visualization yang jelas, dan Plus Jakarta Sans seperti V6. Pertahankan komposisi yang hangat dan kuat, bukan template dashboard enterprise generik. Nilai warna, tipografi, spacing, komponen approved, serta komponen proposed ada di [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Light mode V6 approved; dark mode masih memerlukan rancangan dan review.

## Batasan UI/UX

- Visual approval V6 tidak mengesahkan contoh data atau mengubah business rules. Gate, lock, CR, trial default 14 hari kerja, acceptance, dan release mengikuti Tahap 1.
- Requested date dan antrean bukan janji delivery. Tanggal kerja, kapasitas, progress, dan metrik berasal dari sistem; unknown, N/A dan nol berbeda.
- Ringkasan publik hanya memuat data yang berizin. Status selalu memakai teks dan ikon selain warna.
- Fokus keyboard, label, pesan kesalahan, kontras, target sentuh, serta alternatif daftar untuk timeline harus disediakan saat mendesain state berikutnya.
- Gunakan data demo sintetis. Jangan mengirim dokumen internal atau data perusahaan ke Stitch.
- Gap yang ditemukan pada V6 dicatat di [DESIGN_STATUS.md](DESIGN_STATUS.md) dan harus diselesaikan pada desain detail/implementasi yang berwenang tanpa mengubah visual baseline diam-diam.

## Rujukan

- `docs/phase-1/docs/02_PRD.md`, `06_ROLE_PERMISSION_MATRIX.md`
- `docs/phase-2/itpm_stage2/docs/10_INFORMATION_ARCHITECTURE.md`, `11_UI_UX_GUIDELINES.md`
- `design/screens/dashboard/v6/`, `design/DESIGN_SYSTEM.md`


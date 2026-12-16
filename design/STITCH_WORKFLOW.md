# Stitch Workflow

Baseline visual: [IT Dashboard V6](screens/dashboard/v6/) **Approved** dan [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) **Baseline v1.0**. V1–V5 adalah arsip. Halaman S03–S35 belum didesain. Approval V6 berlaku untuk bahasa visual, bukan pembenaran otomatis atas semua contoh data atau aturan bisnis.

## 1. Prepare

Untuk satu halaman yang diminta, baca barisnya di SCREEN_SPECIFICATIONS.md dan bagian Tahap 1/Tahap 2 yang relevan. Mulai dari visual V6 dan token Approved di DESIGN_SYSTEM.md. Tandai komponen tanpa referensi V6 sebagai Proposed dan siapkan state, role, scope, permission, data sintetis, serta gap yang terkait. Prompt hanya berisi kebutuhan terpilih yang aman; jangan unggah dokumen internal.

## 2. Generate

Gunakan project Stitch yang sama dan buat hanya halaman yang diminta, satu screen pada satu waktu. Jangan membuat varian atau loop otomatis tanpa instruksi. Jangan menimpa artefak approved atau versi terdahulu. Simpan screenshot, HTML/CSS, metadata (project/screen ID, sumber, versi, status) di direktori versi halaman tersebut.

## 3. Review

Bandingkan hasil dengan V6 dan DESIGN_SYSTEM.md untuk visual, dengan SCREEN_SPECIFICATIONS.md dan Tahap 1/Tahap 2 untuk konten dan perilaku. Periksa hirarki, navigasi, gate, tanggal, lock, role/scope, state kosong/loading/error, aksesibilitas, mobile dan tema yang relevan. Catat hasil dan gap di DESIGN_STATUS.md. Contoh data Stitch bukan sumber kebenaran aturan.

## 4. Revision

Perbaiki screen yang diminta berdasarkan temuan, simpan versi terpisah dan ulangi review. Jika temuan bertentangan dengan PRD/business rules, catat gap dan eskalasikan keputusan produk; jangan mengubah PRD atau aturan secara sepihak. Komponen Proposed baru dapat menjadi Approved setelah contoh visualnya mendapat approval.

## 5. Approval

Catat screen ID dan versi yang disetujui, sumber keputusan, tanggal, serta artefak. Hanya versi Approved menjadi referensi visual; versi lama Archived. Approval visual tidak menghapus gap konten dan tidak berlaku otomatis ke halaman lain. Saat ini V6 adalah referensi utama dan Design System Baseline v1.0.

## 6. Implementation handoff

Hanya setelah instruksi implementasi terpisah: petakan desain Approved ke route, komponen, state, API, permission dan validasi. Selesaikan gap bisnis terhadap spesifikasi resmi. Jangan mengimplementasikan artefak Stitch mentah sebagai aplikasi. Deviasi visual atau aturan harus dicatat dan disetujui oleh pihak berwenang.

## Status

Belum dimulai → Draft/Generated → In review → Revision needed → Approved → Implemented. Rejected dan Archived mempertahankan riwayat versi; Blocked mencatat penyebab dan owner. Perbarui registry halaman dan riwayat versinya pada setiap keputusan.


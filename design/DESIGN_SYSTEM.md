# ITPM Design System — Baseline v1.0

Status: **Approved visual baseline** derived from [IT Dashboard V6](screens/dashboard/v6/it-dashboard-v6.png) and its [Stitch HTML](screens/dashboard/v6/it-dashboard-v6.html). Approval applies to V6's visual language and patterns shown below. Business behavior remains governed by Tahap 1 v1.1 and Tahap 2. Values marked **Proposed** have no direct V6 example and require review when the relevant screen is designed.

## Design philosophy and visual identity — Approved

Modern expressive SaaS: strong friendly typography, high contrast charcoal, vivid lime used sparingly as the focal accent, muted teal for a large summary surface, white working surfaces over a soft gray canvas, rounded modules, minimal borders, and purposeful data visualization. Keep a clear visual hierarchy: greeting and action summary → active development → capacity/timeline → operational lists. Use room for scanning; do not compress every module into one viewport. Avoid generic blue enterprise dashboards, decorative gradients, and dense tables for summary content.

The approved artifact is a **desktop design**. Its Stitch screenshot is 2560 × 4696 pixels; the HTML uses a centered `max-w-[1280px]` content region and responsive classes. Pixel dimensions of the screenshot are not a mandated CSS viewport.

## Terminologi UI — Pengembangan

Dalam konteks manajemen proyek TI, gunakan **pengembangan** untuk label UI yang merujuk pada *delivery*. Jangan gunakan **pengiriman** sebagai terjemahan harfiah. Standar untuk halaman berikutnya:

| Istilah lama pada UI/desain | Label UI |
|---|---|
| Pengiriman Aktif | Pengembangan Aktif |
| Timeline Pengiriman | Timeline Pengembangan |
| Pengiriman Mendatang | Rencana Pengembangan Berikutnya |
| Delivery Unit | Unit Pengembangan |
| Delivery Terkait / Related Delivery | Pengembangan Terkait |
| Delivery Summary / Ringkasan Pengiriman | Ringkasan Pengembangan |

Sesuaikan kalimat di sekitar label agar alami. Rencana atau tanggal estimasi pengembangan tidak berarti sudah ada jadwal yang dikomitmenkan; sebutkan status estimasi dan komitmen secara terpisah. Standar ini hanya untuk copy yang terlihat pengguna. Nama entitas seperti **Tim IT Delivery**, kunci fixture, tipe, enum, kontrak API, dan aturan bisnis tetap mengikuti sumbernya.

## Color tokens

| Token | Actual V6 value | Usage | Status |
|---|---|---|---|
| Canvas | `#F5F5F7` | page background, nested list surfaces | Approved |
| Surface | `#FFFFFF` | sidebar, cards, controls | Approved |
| Charcoal | `#1C211F` | primary text, selected nav, dark timeline, primary button | Approved |
| Lime | `#D9FC52` | brand mark, countdown, active timeline highlight | Approved |
| Muted teal | `#749591` | summary banner, timeline neutral, workload segment | Approved |
| Emerald | `#21DF9A` | ready/timeline and testing accents | Approved |
| Development green | `#94B948` | workload development segment | Approved |
| Completed step green | `#88B04B` | lifecycle completed nodes and line | Approved |
| Warning coral | `#DE7A61` | emergency and overload emphasis | Approved |
| Warning text | `#C8533B` / `#C86D3B` | overdue and forecast variance | Approved |
| Success surface/text | `#E3F5EE` / `#147A53` | ready and completed status | Approved |
| Warning surface/text | `#F3EAD3` / `#7A6329` | attention/approval status | Approved |
| Danger surface | `#FCECE8` | emergency row | Approved |
| Avatar surface | `#DCE9E2`, `#E5ECE6` | initials avatars | Approved |
| Dark theme equivalents | not shown in V6 | light/dark parity required by AGENTS.md | Proposed |

V6 also uses Tailwind `gray-100`, `gray-200`, `gray-400`, `gray-500`, `gray-600`, and `gray-700` for separators and secondary text. Convert these to semantic tokens during implementation; verify contrast, especially gray-400 on white.

## Typography — Approved

Font: **Plus Jakarta Sans**, loaded in V6 with weights **400, 500, 600, 700, 800**. Body and labels use the same family. The brand uses `text-xl font-extrabold tracking-tight`; greeting uses `text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15]`; section headings use `text-lg font-bold` or `text-xl font-bold`. Navigation/body uses `text-sm` (14px) with medium or semibold weight. Metadata and small captions use `text-xs` (12px); eyebrow/status microcopy uses `text-[11px]` (11px). Numeric summary uses `text-lg` and countdown `text-2xl font-extrabold`. Prefer 14px or larger for essential information; 11–12px is supplementary only.

## Spacing, radius, shadows and borders — Approved

V6 uses a Tailwind spacing rhythm: main `space-y-6` and grid `gap-6` (24px); card `p-6` (24px); sidebar `p-5` (20px); nested rows `p-3.5` (14px) or `p-4` (16px). Main horizontal padding `px-6 md:px-8` (24/32px). Visible radii: main cards **20px**, action card **18px**, nested tiles **14–16px**, sidebar items `rounded-xl` (12px), pills `rounded-full`. Use `shadow-sm` and mostly `border-gray-100/80`; nested borders are limited. Avoid heavy outlines and deep shadows.

## Application shell and navigation — Approved

Sidebar: `md:w-64` (256px), white, right divider, grouped WORKSPACE / PROJECT / OPERATIONS, with utility links at bottom. Active item is charcoal with white text and a lime icon; inactive items use gray icons/text and subtle hover background. Top navigation is a slim row with round search and notification controls and an initials avatar/profile. Main content uses `max-w-[1280px]`, centered, and 24px vertical section gaps. Menu visibility must still follow grants and scope; V6 is an IT Manager example, not an all-role menu contract.

## Component patterns

| Component | V6 visual reference / guidance | Status |
|---|---|---|
| Buttons | Charcoal pill CTA with white text; white circular icon controls with faint border/shadow; hover shade. Maintain visible focus and disabled reason. | Approved visual; focus/disabled Proposed |
| Inputs | Search appears as icon button only; text input fields are absent. Use white surface, readable labels/errors and semantic focus tokens when designed. | Proposed |
| Select/dropdown | Dark timeline header shows a pill-shaped unit-count selector; full open menu absent. | Approved closed trigger; open menu Proposed |
| Status indicators | Text plus color via rounded pills or dots; ready mint, attention sand, emergency coral, active charcoal/lime. Never rely on color alone. | Approved |
| Cards | White large rounded modules with soft shadow and sparse border; one muted-teal summary banner, one charcoal timeline surface. Nested row surfaces use canvas gray. | Approved |
| Tables | No full table appears. For data-heavy screens use the same typography and restrained separators; row density and sticky behavior require review. | Proposed |
| Progress indicators | Circular summary rings, lifecycle nodes, and segmented horizontal capacity bars. Label numerator/denominator and legend. | Approved |
| Project lifecycle stepper | Four horizontal V6 steps: Development, Internal Testing, User Trial, Delivery; completed green, active charcoal/lime, future gray. Preserve business gates, acceptance and closure in detailed screens. | Approved visual; complete state model Proposed |
| Workload visualization | One FE and one BE row, initials avatar, percentage, 12px segmented bar, legend for Development/Testing/Maintenance/Emergency/Available. Do not treat roles as interchangeable. | Approved visual |
| Timeline visualization | Charcoal panel with date ticks, horizontal unit bars, explicit legend for commitment/forecast vs estimates. Add accessible list alternative and dependency clarity on future screens. | Approved visual; fallback Proposed |
| Avatar | 32–36px circular initials on pale sage, bold text. | Approved |
| Empty state | No example in V6. Use concise explanation, next action, and visual language of the approved shell. | Proposed |
| Loading state | No example in V6. Skeletons should preserve layout and avoid false numbers. | Proposed |
| Error state | No example in V6. Use readable error text, retry/next action and accessible announcement. | Proposed |
| Modal/drawer | No example in V6. Reuse surface, typography, radius, focus behavior; critical commands need explicit context and confirmation. | Proposed |

## Responsive design — Partially Approved

The HTML uses `md:flex-row` for shell, `lg:grid-cols-12` for content, `grid-cols-1` below large breakpoints, and `sm:grid-cols-3` in the summary banner. These responsive class choices are in V6. A proper mobile drawer, collapsing navigation behavior, timeline list fallback, and 360px layouts are **Proposed** because the approved artifact is desktop only. Do not infer mobile approval from the presence of responsive CSS.

## Accessibility and iconography

**Approved visual:** outline SVG icons with `currentColor`, about 16px in navigation and top controls, consistent with Lucide-style strokes; search/notification buttons have `aria-label`; navigation has `aria-label`; brand graphic is decorative. **Proposed behavior:** keyboard focus, skip link, semantic progress labels, visible focus ring, accessible status announcements, contrast fixes for low-contrast microcopy, minimum mobile hit targets, and a text/list alternative for the timeline. Review with keyboard, screen reader, contrast checker and both themes.

## Usage rule

Every subsequent screen must start from V6's visual language and these approved tokens/patterns, while taking its own content, permission, states and business rules from the relevant specifications. Proposed components must be reviewed and promoted only after a screen demonstrating them is approved. Do not copy V6 sample data as product truth.


## S01 Login — Approved V1 visual baseline

Login V1 di [screens/auth/login/v1/](screens/auth/login/v1/) disetujui sebagai baseline implementasi S01. Approval ini mencakup bahasa visual S01; perilaku autentikasi production tetap mengikuti spesifikasi keamanan dan backend. Implementasi menambahkan state validasi, loading dan error, serta responsivitas dan dark mode.

| Komponen | Rujukan Draft V1 | Status / pemeriksaan berikutnya |
|---|---|---|
| Split-screen auth shell | Form putih di kiri, panel ilustrasi charcoal di kanan; `md:flex-row`, panel kanan tersembunyi di bawah `md` | Approved V1; mobile memakai form satu kolom |
| Brand mark di halaman publik | Logo lime dan wordmark ITPM. dengan Plus Jakarta Sans | Approved V1 |
| Auth input | Email dan kata sandi berlabel, `rounded-xl`, fokus ring, autocomplete; form lebar terkontrol | Approved V1; validasi per field ditambahkan |
| Password visibility | Tombol ikon mata dengan `aria-label` dan `aria-pressed` | Approved V1; state show/hide ditambahkan |
| Auth alert | Pesan sesi berakhir generik dengan `role=alert` pada surface merah muda | Approved V1; hanya tampil bila relevan, pesan kredensial tetap generik |
| Submit/loading | Tombol charcoal dengan aksen lime; HTML demo mengubah teks ke “Memproses...” sementara | Approved V1; loading mengikuti request preview dan mencegah submit berulang |
| Ilustrasi proyek abstrak | Motif stepper, timeline, dan bar kapasitas tanpa data perusahaan | Approved V1; dekoratif dan disembunyikan dari assistive technology |
| Redirect setelah login | Tidak divisualkan dalam screenshot | Perilaku preview membatasi tujuan ke route internal yang tersedia; production menunggu backend |

HTML Stitch adalah artefak desain, bukan implementasi autentikasi. Dark mode S01 menggunakan token semantik aplikasi dan perlu review visual produk terpisah sebelum dianggap baseline visual baru.

## Batch 02 — komponen Request Management untuk review (Proposed)

S04–S06 Draft V1 memakai identitas dan token **Approved** Dashboard V6. Pola di bawah baru muncul pada draft Request Management dan tetap **Proposed** sampai mendapat approval. Pola ini tidak mengubah Baseline v1.0 maupun aturan bisnis.

| Komponen | Pola Draft V1 / kebutuhan review | Status |
|---|---|---|
| Daftar permintaan dan filter | Pencarian, filter administratif dan cakupan sendiri/departemen, baris dengan keputusan item serta Ringkasan Pengembangan terpisah. Tabel perlu kolom dan tindakan sesuai izin objek; pola baris mobile belum terlihat. | Proposed |
| Tiga dimensi status | Bedakan status administratif, agregasi keputusan item, dan Ringkasan Pengembangan. Label teks wajib menyertai warna; jangan menyamakan penerimaan analisis dengan persetujuan scope/development. | Proposed |
| Form permintaan bertahap | Pengelompokan identitas/konteks, konsep, item berulang, dan lampiran dengan required marker, helper text, validasi per field serta ringkasan error. Simpan Draft dan Submit memiliki gate berbeda. | Proposed |
| Item permintaan berulang | Kontrol jenis, aplikasi yang ada atau nama usulan, origin, owner/PIC, kebutuhan dan kriteria penerimaan mengikuti tipe dan PRD. Tambah/hapus item harus menjaga data yang belum tersimpan. | Proposed |
| Lampiran dan bukti | Area unggah, nama file, progres/gagal unggah, dan akses sesuai izin. Batas ukuran/format tidak boleh ditetapkan dari contoh Stitch sebelum kebijakan resmi diputuskan. | Proposed |
| Readiness dan routing preview | Checklist kelengkapan dan petunjuk jalur approval departemen bila kebijakan memerlukannya; preview tidak berarti approval sudah terjadi. | Proposed |
| Detail bertab | Overview, Items, Concept, Approval, Pengembangan Terkait, Discussion, History; pertahankan konteks request saat berpindah tab dan tampilkan state kosong/loading/error. | Proposed |
| Keputusan per item | Kartu keputusan dan alasan dengan reviewer, versi, serta tindakan yang muncul hanya saat status, izin, dan versi mengizinkan. Keputusan setiap item tetap independen. | Proposed |
| Riwayat approval dan aktivitas | Timeline aktor, waktu, keputusan, alasan dan versi objek. Aksi approval/return/reject perlu konfirmasi dan validasi server sebelum status berubah. | Proposed |

S04 dan S05 memperlihatkan sidebar yang menimpa konten utama pada screenshot. Perbaikan layout dan pemeriksaan responsive diperlukan sebelum komponen tersebut dapat diangkat menjadi Approved. HTML hasil Stitch adalah artefak visual statis; izin, state, unggah, dan gate server belum terbukti.

## Batch 03 — komponen IT Request Inbox dan Demand (Proposed)

S07 dan S08 Draft V1 memakai token **Approved** V6. Komponen dan perilaku berikut **Proposed**; belum ada approval visual baru. Pola ini tidak mengganti baseline v1.0.

| Komponen | Pola dan batas pemakaian | Status |
|---|---|---|
| Shell halaman kerja reusable | S06/S07/S08 menunjukkan sidebar putih di kolom tersendiri dan konten kanan `minmax(0,1fr)` tanpa overlap pada screenshot desktop. Menu aktif dan akses mengikuti grant. Terapkan pada S04/S05 setelah diuji pada viewport yang relevan. | Proposed untuk reuse; visual sidebar V6 tetap Approved |
| Inbox triase split view | Daftar permintaan berumur/status klaim di kiri dan panel review item terpilih di kanan; paginasi, pencarian, dan filter tidak menyamakan S07 dengan daftar pemohon S04. Pada layar sempit panel menjadi alur detail berurutan. | Proposed |
| Claim dan keputusan per item | Klaim hanya bila belum diklaim dan reviewer berwenang. Item yang sudah diputuskan read-only; tindakan item pending memerlukan alasan dan pemeriksaan status/versi server. | Proposed |
| Klasifikasi jalur | Pilihan jalur pengembangan standar, tugas cepat, internal IT, maintenance, atau emergency dengan alasan dan riwayat. Pilihan hanya routing triase; tidak memulai developer atau melewati gate. | Proposed |
| Ringkasan umur permintaan | Tanggal absolut, zona waktu, dan umur dengan label hari kerja/kalender. Ambang overdue mengikuti policy efektif, bukan angka contoh pada draft. | Proposed |
| Tab Demand/Ready | Demand berisi item diterima untuk analisis; Ready hanya untuk item yang memenuhi gerbang. Keduanya tetap terpisah dari jadwal committed dan unit development aktif. | Proposed |
| Panel kelengkapan requirement dan scope | Checklist konsep, ID requirement, alur, aturan bisnis, in/out scope, acceptance criteria, impact, dependency dan pemetaan fitur; kekurangan bukti ditampilkan sebagai tindakan berikutnya. | Proposed |
| Persetujuan versi tepat | Ringkasan Business Owner dan IT Manager untuk versi scope yang sama; tautan ke S28; status keputusan dan alasan ditampilkan dengan audit trail. Tidak ada update optimistis. | Proposed |
| Estimasi beban awal FE/BE | Rentang jam per satu developer FE dan satu developer BE dengan ketidakpastian, terpisah dari kapasitas tersedia dan committed schedule. | Proposed |
| Readiness gate | Status terkunci menjelaskan bukti yang belum lengkap, dependency, WBS/estimasi dan approval yang kurang. Warna Ready hanya setelah gate server lulus. | Proposed |

S04/S05 V2 masih menunjukkan overlap pada screenshot Stitch meskipun revisi HTML mengklaim shell yang benar. Jadikan screenshot dan pengujian viewport sebagai syarat review, dan jangan menaikkan shell reusable ke Approved berdasarkan klaim generator saja. Perilaku mobile, dark mode, fokus keyboard, state kosong/loading/error, serta guard server masih perlu desain/pemeriksaan terpisah.


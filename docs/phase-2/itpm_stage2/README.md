# IT Project & Request Management — Tahap 2

Versi 2.0-draft | 16 Desember 2026 | Dasar: Tahap 1 v1.1

Paket spesifikasi desain teknis, bukan source code aplikasi. Keputusan Tahap 4D.0: satu aplikasi fullstack Next.js di root repository dengan modular monolith; keputusan dua aplikasi sebelumnya telah digantikan. Tidak ada Golang. PRD v1.1 tetap menjadi sumber aturan bisnis; kode status dan FR mengacu dokumen tersebut. Jika konflik, jangan implementasikan asumsi diam-diam; catat keputusan dan revisi kontrak.

## Dokumen

| File | Isi |
|---|---|
| [10_INFORMATION_ARCHITECTURE](docs/10_INFORMATION_ARCHITECTURE.md) | Menu, halaman, akses, navigasi, skenario |
| [11_UI_UX_GUIDELINES](docs/11_UI_UX_GUIDELINES.md) | Design system, layout dan screen specification |
| [12_ERD](docs/12_ERD.md) | Model relasi per domain, lifecycle |
| [13_DATABASE_SCHEMA](docs/13_DATABASE_SCHEMA.md) | Kamus data, constraint, transaksi, indeks |
| [14_SYSTEM_ARCHITECTURE](docs/14_SYSTEM_ARCHITECTURE.md) | Satu fullstack Next.js, worker, deployment, contract |
| [15_API_SPECIFICATION](docs/15_API_SPECIFICATION.md) | REST API, command dan payload, error, otorisasi |
| [16_SECURITY_SPECIFICATION](docs/16_SECURITY_SPECIFICATION.md) | Threat model, authorization, session, attachment, operasi |
| [17_TRACEABILITY](docs/17_TRACEABILITY.md) | Pemetaan FR v1.1 ke desain, verifikasi dan urutan build |

## Ketentuan

- Satu repository, satu package.json, lockfile, build, dan deployment Next.js. Modul server memiliki DB, autentikasi, business rules, dan worker; UI memakai REST /api/v1.
- Usulan teknis: TypeScript, App Router, PostgreSQL, Prisma, Zod, TanStack Query, Tailwind/shadcn, MinIO atau S3-compatible private storage, job queue berbasis PostgreSQL. Redis tidak wajib. Docker Compose + Nginx. Pilih versi stabil yang kompatibel dan pin saat implementasi; belum diuji instalasi.
- Scope awal Software Development, multi-cabang/departemen, single company; 14 hari kerja, strict/flexible, tanpa auto-pass, resource lock, CR rework tetap berlaku.
- Dokumen ini tidak menyertakan aplikasi berjalan, prototipe HTML, migration SQL lengkap atau OpenAPI executable; schema dan REST contract adalah spesifikasi untuk implementasi berikutnya. Dokumen perlu review sebelum coding. Keputusan yang belum disepakati: SSO, kalender aktual, batas file, retensi, target RPO/RTO, nama aplikasi, kebijakan exception dan infrastruktur.

## Cara membaca

Baca PRD v1.1 terlebih dahulu, lalu 10–11, 12–13, 14–16, dan 17. Implementasi bertahap menurut dependency, bukan membuat seluruh tabel/halaman sekaligus. Jangan menambah workflow atau role yang tidak diperlukan. Validasi acceptance criteria Tahap 1 pada setiap increment.

<div align="center">
  <img src="./public/logo.jpeg" alt="Logo Cetiya Aryavamsa" width="88" />

  <h1>Website Cetiya Aryavamsa</h1>

  <p><strong>Wadah Kebajikan &amp; Pembinaan Dhamma</strong></p>

  <p>
    Portal digital resmi Cetiya Aryavamsa untuk informasi, kegiatan, berita, galeri,<br />
    serta penyaluran dana kebajikan yang transparan.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white" alt="Docker" />
  </p>
</div>

---

## Tentang Proyek

Website Cetiya Aryavamsa terdiri dari dua area:

1. **Website publik** — dapat diakses tanpa login: beranda, agenda kegiatan, berita,
   galeri, dan program donasi.
2. **Dashboard internal** — hanya untuk pengguna terautentikasi sesuai role.

Sistem memiliki empat role: `ADMIN`, `BENDAHARA`, `MUDA_MUDI`, dan `USER`.
Registrasi publik selalu menghasilkan role `USER`; role lain hanya dapat diberikan admin.

Donasi **tidak menggunakan payment gateway**. Umat melakukan transfer atau memindai QR
resmi, lalu mengunggah bukti transfer. Bendahara memverifikasi secara manual sebelum
donasi dianggap sah dan tercatat sebagai pemasukan.

## Fitur Utama

| Area          | Fitur                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Publik**    | Beranda & profil cetiya, agenda kegiatan + detail, berita + detail, galeri, program donasi + detail, tombol WhatsApp     |
| **USER**      | Profil, pengajuan donasi + unggah bukti, riwayat dan status donasi                                                       |
| **MUDA_MUDI** | Kelola konten: kegiatan, berita, dan galeri (draft → published)                                                          |
| **BENDAHARA** | Verifikasi donasi, pencatatan pemasukan & pengeluaran, kategori keuangan, laporan keuangan                               |
| **ADMIN**     | Manajemen pengguna & role, program donasi, metode pembayaran, pengaturan website, audit log                              |

Beberapa mekanisme penting:

- **Toggle donasi** — admin dapat menonaktifkan fitur donasi melalui `website_settings`
  (`feature_donation_enabled`). Tautan donasi disembunyikan dan halaman `/donasi`
  menampilkan pemberitahuan beserta kontak WhatsApp; riwayat donasi pengguna tetap tersedia.
- **Empty state** — seluruh halaman publik menampilkan keterangan minimalis ketika data
  belum tersedia, bukan data contoh.
- **Verifikasi aman** — verifikasi berjalan atomik lewat RPC `verify_donation` dan
  menolak verifikasi ganda.
- **Audit log** — aktivitas penting dicatat dan dibersihkan otomatis setelah 30 hari.

## Tech Stack

| Teknologi              | Versi  | Fungsi                                             |
| ---------------------- | ------ | -------------------------------------------------- |
| Next.js                | 16.4   | App Router, Server Components & Server Actions      |
| React                  | 19.3   | Antarmuka pengguna                                  |
| TypeScript             | 5      | Pengetikan statis                                   |
| Tailwind CSS           | 4      | Styling dan design token                            |
| Supabase JS & SSR      | 2.x    | Auth, PostgreSQL, Storage, dan sesi server          |
| Zod                    | 4.6    | Validasi input di server                            |
| Lucide React           | 1.x    | Ikon                                                |
| Sonner                 | 2.x    | Notifikasi toast                                    |
| Docker                 | -      | Deployment produksi (output standalone)             |

## Arsitektur

```mermaid
flowchart LR
  U[Pengunjung / Umat] --> N[Next.js 16 App Router]
  A[Admin / Bendahara / Muda-mudi] --> N
  N -->|Server Components & Server Actions| S[Supabase]
  S --> AU[Auth]
  S --> DB[(PostgreSQL + RLS)]
  S --> ST[Storage]
```

- Server Components digunakan secara default; Client Components hanya untuk interaksi.
- Logika bisnis dan akses data dipisahkan per domain di `src/lib/*`.
- Validasi server-side memakai Zod; otorisasi berlapis: proxy → server action → RLS.
- `src/proxy.ts` menyegarkan sesi Supabase pada setiap request.

```text
src/
├── app/                     # Rute App Router
│   ├── page.tsx             # Beranda publik
│   ├── kegiatan/ berita/ galeri/ donasi/
│   ├── login/ register/ forgot-password/ reset-password/
│   ├── auth/callback/       # OAuth & reset password
│   └── dashboard/           # profil, donasi, konten, keuangan, admin
├── components/              # UI per domain (landing, donation, dashboard, layout, ui)
├── lib/                     # Server actions & akses data per domain
└── types/database.ts
schemas/                     # Migrasi SQL 01–06
supabase/email-templates/    # Template email Auth
public/images/               # Aset gambar
```

## Memulai

**Prasyarat:** Node.js 20+, npm, dan project Supabase.

1. Clone dan instal dependensi:

   ```bash
   git clone https://github.com/coderdestroyer/web-cetiya-aryavamsa.git
   cd web-cetiya-aryavamsa
   npm install
   ```

2. Siapkan environment:

   ```bash
   cp .env.example .env
   ```

   Isi seluruh variabel pada tabel [Environment Variables](#environment-variables).

3. Jalankan migrasi database melalui **SQL Editor Supabase**, berurutan:

   ```text
   schemas/01_initial_schema.sql
   schemas/02_add_user_status.sql
   schemas/03_website_settings.sql
   schemas/04_audit_logs_retention.sql
   schemas/05_financial_categories.sql
   schemas/06_link_event_campaign.sql
   ```

   Migrasi mencakup tabel, enum, RLS, trigger profil otomatis, fungsi `verify_donation`,
   serta bucket `donation-proofs` (privat) dan `content-media` (publik).

4. Konfigurasi Supabase Auth:
   - Site URL: `http://localhost:3000`
   - Redirect URL: `http://localhost:3000/auth/callback`
   - Aktifkan provider Google bila ingin login dengan Google.
   - Sesuaikan template email dari `supabase/email-templates/`.

5. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000). Untuk memeriksa koneksi
   Supabase, buka `/test-connection`.

6. Buat admin pertama — daftar melalui `/register`, lalu jalankan di SQL Editor:

   ```sql
   UPDATE public.profiles
   SET role = 'ADMIN'
   WHERE id = (SELECT id FROM auth.users WHERE email = 'email-anda@contoh.com');
   ```

## Environment Variables

| Variabel                        | Wajib        | Lingkup        | Keterangan                                                        |
| ------------------------------- | ------------ | -------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Ya           | Client & Server| URL project Supabase                                              |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya           | Client & Server| Anon/publishable key untuk akses publik                           |
| `SUPABASE_SERVICE_ROLE_KEY`     | Ya (admin)   | Server saja    | Operasi admin (buat/nonaktifkan pengguna); jangan pernah diekspos |
| `NEXT_PUBLIC_SITE_URL`          | Tidak        | Server         | Base URL untuk tautan reset password; fallback ke origin request  |

## Scripts

| Perintah            | Fungsi                                    |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Development server (Turbopack)            |
| `npm run build`     | Build produksi (output standalone)        |
| `npm run start`     | Menjalankan hasil build                   |
| `npm run lint`      | Pemeriksaan ESLint                        |
| `npx tsc --noEmit`  | Pemeriksaan tipe TypeScript               |

> Belum tersedia automated test maupun pipeline CI. Pengujian dilakukan manual
> mengikuti alur pada PRD.

## Alur Donasi

```mermaid
stateDiagram-v2
  [*] --> PENDING_VERIFICATION: Umat transfer + unggah bukti
  PENDING_VERIFICATION --> VERIFIED: Bendahara memverifikasi
  PENDING_VERIFICATION --> REJECTED: Bukti tidak valid
  PENDING_VERIFICATION --> CANCELLED: Dibatalkan
  VERIFIED --> [*]: Tercatat sebagai pemasukan
```

- Bukti transfer disimpan di bucket privat; hanya pemilik, bendahara, dan admin
  yang dapat melihatnya.
- Hanya donasi `VERIFIED` yang menambah `current_amount` program dan masuk pemasukan.
- Status `PENDING_VERIFICATION` dan `REJECTED` tidak dihitung sebagai pemasukan.

## Deployment

Build dan jalankan dengan Docker:

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=... \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY=... \
  -t cetiya-aryavamsa .

docker run -d --name cetiya-aryavamsa --env-file .env -p 3000:3000 cetiya-aryavamsa
```

Atau menggunakan Compose:

```bash
docker compose up -d --build
```

Checklist produksi:

- Pastikan RLS aktif pada seluruh tabel (sudah termasuk dalam migrasi).
- Arahkan Site URL dan redirect Auth ke domain produksi.
- Simpan `SUPABASE_SERVICE_ROLE_KEY` hanya di server.
- Jadwalkan `SELECT public.clean_expired_audit_logs();` untuk retensi audit log.
- Aktifkan backup database Supabase.

## Troubleshooting

| Gejala                         | Penyebab                              | Solusi                                                                 |
| ------------------------------ | ------------------------------------- | ---------------------------------------------------------------------- |
| Gagal terhubung ke Supabase    | Env salah atau typo                   | Periksa URL dan anon key, lalu buka `/test-connection`                 |
| `relation ... does not exist`  | Migrasi belum dijalankan              | Jalankan `schemas/01`–`06` secara berurutan                            |
| Upload bukti transfer gagal    | Bucket atau policy belum ada          | Pastikan migrasi `01` dijalankan dan path diawali user ID              |
| Redirect login/Google gagal    | Redirect URL belum terdaftar          | Tambahkan `<domain>/auth/callback` di pengaturan Auth Supabase         |
| Menu dan halaman donasi hilang | Toggle donasi nonaktif                | Aktifkan di `/dashboard/admin/pengaturan`                              |
| Halaman menampilkan data kosong| Belum ada konten berstatus PUBLISHED  | Tambahkan konten melalui dashboard                                     |

## Kontribusi

- Gunakan branch `feat/...`, `fix/...`, atau `chore/...`; jangan push langsung ke `main`.
- Sebelum mengajukan PR, jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build`,
  lalu uji manual alur yang terdampak.
- Perubahan database harus berupa migrasi baru; jangan mengubah migrasi yang sudah diterapkan.
- Perubahan pada modul keuangan wajib menjaga integritas transaksi dan audit log.

Dibangun untuk Cetiya Aryavamsa. Terima kasih kepada pengurus, Muda-Mudi, Bhikkhu Sangha
dan Pandita, serta seluruh umat yang mendukung pengembangan portal ini.

Informasi kontak resmi tersedia di footer website dan dapat diperbarui melalui
`/dashboard/admin/pengaturan`.

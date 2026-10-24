# Product Requirements Document (PRD)

# Website Cetiya — Informasi, Kegiatan, Donasi, dan Keuangan

**Versi:** 1.0  
**Status:** Development Draft  
**Platform:** Web responsif  
**Bahasa utama:** Bahasa Indonesia  
**Target pengguna:** Pengunjung umum, umat/donatur, muda-mudi, bendahara, dan admin

---

# 1. Ringkasan Produk

Website Cetiya adalah platform digital resmi yang digunakan untuk:

- Menyampaikan informasi mengenai Cetiya.
- Mempublikasikan kegiatan dan event.
- Mempublikasikan berita dan pengumuman.
- Menampilkan dokumentasi kegiatan.
- Memfasilitasi donasi.
- Memverifikasi donasi secara manual.
- Mengelola pencatatan keuangan.
- Menyediakan dashboard internal berdasarkan role.

Website terdiri dari dua area utama:

1. **Website publik**, yang dapat diakses tanpa login.
2. **Dashboard internal**, yang hanya dapat diakses pengguna terautentikasi sesuai role.

Sistem memiliki empat role:

- `ADMIN`
- `BENDAHARA`
- `MUDA_MUDI`
- `USER`

Donasi tidak menggunakan payment gateway pihak ketiga.

Pengguna melakukan transfer secara mandiri melalui rekening atau QR resmi yang ditampilkan website, kemudian mengunggah bukti transfer.

Bendahara memeriksa transaksi tersebut secara manual sebelum donasi dinyatakan berhasil.

---

# 2. Tujuan Produk

## 2.1 Tujuan Utama

Website harus:

1. Menjadi pusat informasi resmi Cetiya.
2. Mempermudah publikasi kegiatan dan event.
3. Mempermudah publikasi berita dan pengumuman.
4. Menyediakan dokumentasi kegiatan.
5. Mempermudah umat atau pengguna memberikan donasi.
6. Menyediakan mekanisme verifikasi donasi yang aman.
7. Membantu bendahara mengelola pemasukan dan pengeluaran.
8. Menyediakan laporan keuangan yang terstruktur.
9. Membatasi akses berdasarkan role.
10. Menyediakan riwayat aktivitas penting untuk kebutuhan audit.

---

# 3. Teknologi

## 3.1 Frontend

- Next.js
- App Router
- React
- TypeScript
- Tailwind CSS

## 3.2 Backend

Backend utama menggunakan Supabase.

Layanan yang digunakan:

- Supabase Auth
- Supabase PostgreSQL
- Supabase Storage
- Row Level Security (RLS)

Next.js dapat menangani server-side logic yang diperlukan melalui Server Components, Server Actions, atau Route Handlers sesuai kebutuhan.

Tidak perlu membuat backend terpisah pada tahap awal selama kebutuhan dapat ditangani dengan aman menggunakan Next.js dan Supabase.

## 3.3 Prinsip Arsitektur

Gunakan:

- Server Components secara default.
- Client Components hanya jika dibutuhkan.
- TypeScript strict mode.
- Reusable components.
- Server-side validation.
- Row Level Security.
- Database migration.
- Environment variables.
- Least privilege access.

Pisahkan:

- UI.
- Business logic.
- Validation.
- Database access.
- Authorization.

---

# 4. Jenis Pengguna

Sistem memiliki lima kondisi pengguna.

## 4.1 Guest

Guest merupakan pengguna yang belum login.

Guest dapat:

- Melihat halaman publik.
- Melihat profil Cetiya.
- Melihat kegiatan.
- Melihat berita.
- Melihat galeri.
- Melihat informasi donasi.
- Login.
- Register.

Guest tidak dapat:

- Mengirim pengajuan donasi melalui sistem.
- Mengunggah bukti transfer.
- Mengakses dashboard.

---

# 5. Role

## 5.1 USER

Role default setelah registrasi.

User dapat:

- Login dan logout.
- Mengelola profil sendiri.
- Melihat informasi publik.
- Melihat program donasi.
- Mengajukan donasi.
- Mengunggah bukti transfer.
- Melihat status verifikasi.
- Melihat riwayat donasi miliknya sendiri.

User tidak dapat:

- Melihat donasi pengguna lain.
- Memverifikasi donasi.
- Mengubah status donasi.
- Mengakses data keuangan internal.
- Mengelola konten.
- Mengubah role.

---

## 5.2 MUDA_MUDI

Muda-mudi bertanggung jawab terhadap konten website.

Muda-mudi dapat:

- Mengakses dashboard konten.
- Membuat kegiatan.
- Mengedit kegiatan.
- Mengunggah gambar kegiatan.
- Mengelola berita.
- Mengelola pengumuman.
- Mengelola galeri.
- Menyimpan konten sebagai draft.
- Mempublikasikan konten sesuai izin yang diberikan.

Muda-mudi tidak dapat:

- Memverifikasi donasi.
- Melihat bukti transfer privat.
- Mengelola transaksi keuangan.
- Mengubah role pengguna.
- Mengelola konfigurasi sensitif.

---

## 5.3 BENDAHARA

Bendahara bertanggung jawab terhadap donasi dan keuangan.

Bendahara dapat:

- Mengakses dashboard keuangan.
- Melihat pengajuan donasi.
- Melihat bukti transfer.
- Memverifikasi donasi.
- Menolak donasi.
- Memberikan alasan penolakan.
- Melihat riwayat verifikasi.
- Mencatat pemasukan.
- Mencatat pengeluaran.
- Mengelola kategori transaksi.
- Melihat laporan keuangan.
- Memfilter laporan berdasarkan periode.

Bendahara tidak dapat:

- Mengubah role pengguna.
- Mengelola seluruh konfigurasi sistem.
- Mengakses fungsi administratif yang tidak berkaitan dengan keuangan.

---

## 5.4 ADMIN

Admin memiliki akses administratif tertinggi.

Admin dapat:

- Mengelola user.
- Mengubah role.
- Mengelola kegiatan.
- Mengelola berita.
- Mengelola galeri.
- Mengelola program donasi.
- Mengelola metode pembayaran.
- Mengelola rekening.
- Mengelola QR.
- Melihat donasi.
- Mengakses laporan keuangan.
- Mengelola pengaturan website.
- Melihat audit log.

Admin tetap harus mengikuti aturan keamanan dan audit.

Admin tidak boleh mengubah transaksi keuangan terverifikasi secara diam-diam.

---

# 6. Matriks Hak Akses

| Fitur                  | Guest | User  | Muda-mudi | Bendahara | Admin               |
| ---------------------- | ----- | ----- | --------- | --------- | ------------------- |
| Website publik         | Ya    | Ya    | Ya        | Ya        | Ya                  |
| Login                  | Ya    | Ya    | Ya        | Ya        | Ya                  |
| Profil sendiri         | Tidak | Ya    | Ya        | Ya        | Ya                  |
| Donasi                 | Tidak | Ya    | Tidak     | Lihat     | Kelola              |
| Riwayat donasi sendiri | Tidak | Ya    | Tidak     | -         | -                   |
| Verifikasi donasi      | Tidak | Tidak | Tidak     | Ya        | Sesuai kebijakan    |
| Kegiatan               | Lihat | Lihat | Kelola    | Lihat     | Kelola              |
| Berita                 | Lihat | Lihat | Kelola    | Lihat     | Kelola              |
| Galeri                 | Lihat | Lihat | Kelola    | Lihat     | Kelola              |
| Keuangan               | Tidak | Tidak | Tidak     | Kelola    | Akses administratif |
| User management        | Tidak | Tidak | Tidak     | Tidak     | Ya                  |
| Role management        | Tidak | Tidak | Tidak     | Tidak     | Ya                  |
| Pengaturan website     | Tidak | Tidak | Tidak     | Tidak     | Ya                  |
| Audit log              | Tidak | Tidak | Tidak     | Terbatas  | Ya                  |

Hak akses sebenarnya harus diverifikasi melalui server dan database.

Menyembunyikan tombol pada frontend bukan merupakan mekanisme keamanan.

---

# 7. Website Publik

## 7.1 Beranda

Beranda dapat menampilkan:

- Hero section.
- Sambutan atau deskripsi singkat Cetiya.
- Kegiatan terbaru.
- Kegiatan mendatang.
- Berita terbaru.
- Informasi donasi.
- Galeri terbaru.
- Call-to-action donasi.
- Informasi kontak.

---

# 8. Profil Cetiya

Halaman profil dapat berisi:

- Nama Cetiya.
- Tentang Cetiya.
- Sejarah.
- Visi dan misi.
- Alamat.
- Informasi kontak.
- Media sosial.
- Foto Cetiya.

Konten profil dapat dikelola oleh Admin.

---

# 9. Kegiatan / Event

## 9.1 Data Event

Setiap event minimal memiliki:

- ID.
- Judul.
- Slug.
- Deskripsi singkat.
- Deskripsi lengkap.
- Cover image.
- Tanggal mulai.
- Tanggal selesai jika diperlukan.
- Jam.
- Lokasi.
- Status.
- Author.
- Created at.
- Updated at.

## 9.2 Status Event

Gunakan status:

```text
DRAFT
PUBLISHED
ARCHIVED
```

Hanya event `PUBLISHED` yang boleh tampil kepada publik.

## 9.3 Halaman

```text
/kegiatan
/kegiatan/[slug]
```

---

# 10. Berita dan Pengumuman

Sistem menyediakan publikasi:

- Berita.
- Pengumuman.
- Informasi kegiatan.
- Informasi organisasi.

Data minimal:

- Judul.
- Slug.
- Ringkasan.
- Konten.
- Cover image.
- Author.
- Status.
- Published at.
- Created at.
- Updated at.

Status:

```text
DRAFT
PUBLISHED
ARCHIVED
```

Halaman:

```text
/berita
/berita/[slug]
```

---

# 11. Galeri

Galeri digunakan untuk dokumentasi kegiatan.

Data dapat mencakup:

- Judul.
- Deskripsi.
- Event terkait.
- Gambar.
- Tanggal kegiatan.
- Uploaded by.

Gambar disimpan menggunakan Supabase Storage.

---

# 12. Sistem Donasi

Donasi merupakan fitur utama website.

Sistem tidak menggunakan payment gateway.

Metode donasi:

1. Transfer rekening.
2. Scan QR/QRIS yang disediakan Cetiya.

Website hanya menyediakan informasi pembayaran.

Konfirmasi transaksi dilakukan melalui verifikasi manual.

---

# 13. Program Donasi

Admin dapat membuat program atau tujuan donasi.

Contoh:

- Operasional Cetiya.
- Renovasi.
- Kegiatan sosial.
- Perayaan hari besar.
- Dana kegiatan.
- Program khusus.

Program donasi memiliki:

- ID.
- Judul.
- Slug.
- Deskripsi.
- Gambar.
- Target opsional.
- Tanggal mulai.
- Tanggal selesai opsional.
- Status aktif.
- Created at.
- Updated at.

Jika target donasi ditampilkan, progress hanya dihitung dari donasi yang telah `VERIFIED`.

---

# 14. Alur Donasi

Alur:

```text
User Login
    ↓
Pilih Program Donasi
    ↓
Masukkan Nominal
    ↓
Sistem Menampilkan Rekening / QR
    ↓
User Melakukan Transfer
    ↓
Upload Bukti Transfer
    ↓
Kirim Pengajuan
    ↓
PENDING_VERIFICATION
    ↓
Bendahara Memeriksa
    ↓
┌───────────────────┐
│                   │
VERIFIED          REJECTED
│                   │
↓                   ↓
Masuk laporan     Alasan penolakan
keuangan          ditampilkan
```

Website tidak boleh menganggap upload bukti transfer sebagai konfirmasi bahwa uang telah diterima.

---

# 15. Data Pengajuan Donasi

Pengajuan minimal menyimpan:

- Donation ID.
- User ID.
- Campaign ID.
- Nominal.
- Payment method.
- Proof path.
- Status.
- User note opsional.
- Submitted at.
- Verified at.
- Verified by.

Nominal yang disimpan harus menggunakan tipe data database yang aman untuk nilai uang.

Hindari floating-point untuk nilai uang.

---

# 16. Status Donasi

Gunakan:

```text
PENDING_VERIFICATION
VERIFIED
REJECTED
CANCELLED
```

## PENDING_VERIFICATION

User telah mengirim bukti dan menunggu bendahara.

## VERIFIED

Bendahara telah mencocokkan transaksi dengan rekening penerima.

## REJECTED

Pengajuan ditolak.

Penolakan harus memiliki alasan.

## CANCELLED

Pengajuan dibatalkan melalui prosedur yang sah.

Riwayat perubahan status harus tetap dapat ditelusuri.

---

# 17. Verifikasi Donasi

Bendahara melihat antrean:

```text
Dashboard
→ Keuangan
→ Verifikasi Donasi
```

Informasi yang ditampilkan:

- Nomor referensi.
- Nama user.
- Program.
- Nominal.
- Tanggal pengajuan.
- Metode transfer.
- Bukti transfer.
- Status.

Bendahara dapat:

```text
VERIFIKASI
```

atau:

```text
TOLAK
```

Penolakan wajib memiliki alasan.

Setiap verifikasi menyimpan:

- Donation ID.
- Status sebelumnya.
- Status baru.
- Bendahara.
- Timestamp.
- Catatan/alasan.

---

# 18. Pencegahan Verifikasi Ganda

Sistem harus mencegah:

```text
Bendahara A membuka transaksi
Bendahara B membuka transaksi

Bendahara A → VERIFY
Bendahara B → VERIFY
```

Transaksi tidak boleh menghasilkan dua pencatatan pemasukan.

Gunakan mekanisme transaksi database, constraint, locking, atau pendekatan aman lainnya sesuai rancangan implementasi.

Operasi verifikasi dan pencatatan pemasukan harus konsisten.

---

# 19. Bukti Transfer

Bukti transfer merupakan data privat.

Gunakan bucket Supabase Storage privat.

Contoh:

```text
donation-proofs
```

Jangan gunakan bucket publik.

Akses hanya diberikan kepada:

- Pemilik bukti sesuai kebutuhan.
- Bendahara.
- Admin sesuai kebijakan.

Gunakan signed URL dengan masa berlaku terbatas jika diperlukan.

Validasi upload:

- MIME type.
- Ukuran file.
- Ekstensi.
- Ownership.
- Path.

Jangan mempercayai nama file dari pengguna.

---

# 20. Metode Pembayaran

Admin dapat mengelola metode pembayaran.

Data:

- Bank/provider.
- Nama pemilik rekening.
- Nomor rekening.
- QR image.
- Instruksi.
- Status aktif.

Contoh:

```text
Bank BCA
A/N Cetiya XXXXX
123456789
```

atau:

```text
QRIS Cetiya
[QR IMAGE]
```

Jika menggunakan QR statis, website tidak boleh mengklaim dapat mendeteksi pembayaran otomatis.

---

# 21. Sistem Keuangan

Keuangan dibagi menjadi:

```text
PEMASUKAN
PENGELUARAN
PENYESUAIAN
```

Donasi `VERIFIED` dapat menghasilkan transaksi pemasukan.

Donasi `PENDING_VERIFICATION` dan `REJECTED` tidak dihitung sebagai pemasukan.

---

# 22. Pencatatan Pengeluaran

Bendahara dapat mencatat pengeluaran.

Data:

- ID.
- Kategori.
- Deskripsi.
- Nominal.
- Tanggal.
- Bukti transaksi opsional.
- Created by.
- Created at.

Contoh:

```text
Kategori: Operasional
Deskripsi: Pembelian perlengkapan kegiatan
Nominal: Rp500.000
```

---

# 23. Laporan Keuangan

Dashboard dapat menampilkan:

- Total pemasukan.
- Total pengeluaran.
- Saldo berdasarkan catatan sistem.
- Donasi bulan ini.
- Donasi tahun ini.
- Jumlah pengajuan pending.
- Jumlah donasi verified.

Filter:

- Tanggal.
- Bulan.
- Tahun.
- Jenis transaksi.
- Program donasi.

---

# 24. Audit Log

Aktivitas sensitif harus dicatat.

Contoh:

```text
ADMIN mengubah role USER → BENDAHARA
BENDAHARA memverifikasi DONATION #123
BENDAHARA menolak DONATION #124
ADMIN mengubah rekening donasi
BENDAHARA membuat transaksi pengeluaran
```

Audit log minimal menyimpan:

- Actor.
- Action.
- Resource type.
- Resource ID.
- Timestamp.
- Metadata yang relevan dan aman.

Audit log tidak boleh menyimpan password, token, secret, atau data sensitif yang tidak diperlukan.

---

# 25. Authentication

Gunakan:

```text
Supabase Auth
```

Fitur:

- Register.
- Login.
- Logout.
- Session management.
- Password reset jika email authentication digunakan.

Registrasi publik selalu menghasilkan:

```text
USER
```

User tidak boleh memilih:

```text
ADMIN
BENDAHARA
MUDA_MUDI
```

ketika registrasi.

---

# 26. Authorization

Authorization menggunakan role.

Role:

```text
ADMIN
BENDAHARA
MUDA_MUDI
USER
```

Role harus berasal dari sumber database yang terpercaya.

Jangan mempercayai nilai seperti:

```json
{
  "role": "ADMIN"
}
```

yang dikirim browser sebagai bukti otorisasi.

---

# 27. Row Level Security

RLS wajib diterapkan pada tabel yang terekspos melalui Supabase API.

Contoh aturan konseptual:

## USER

```text
SELECT own donations
INSERT own donations
UPDATE hanya bagian yang diizinkan sebelum kondisi tertentu
```

## MUDA_MUDI

```text
Manage permitted content
No financial access
```

## BENDAHARA

```text
Read donation verification data
Perform authorized verification
Manage permitted financial records
```

## ADMIN

```text
Administrative access according to policy
```

RLS final harus dibuat melalui migration dan diuji untuk kasus akses yang diizinkan maupun ditolak.

---

# 28. Struktur Database Awal

Tabel yang direncanakan:

```text
profiles

events

posts

galleries
gallery_images

donation_campaigns
donations
donation_verifications

payment_methods

financial_transactions
financial_categories

audit_logs
```

Struktur final harus dibuat melalui database design sebelum migration diterapkan.

---

# 29. Relasi Utama

Konsep relasi:

```text
auth.users
   │
   └── profiles
          │
          ├── events
          ├── posts
          └── donations
                 │
                 ├── donation_campaigns
                 │
                 └── donation_verifications
                            │
                            └── verifier
```

Untuk keuangan:

```text
donations
    │
    └── financial_transactions
```

Pemasukan dari donasi harus dapat ditelusuri kembali ke donasi sumbernya.

---

# 30. Dashboard

Dashboard berbeda berdasarkan role.

## USER

Menampilkan:

- Ringkasan donasi.
- Donasi pending.
- Donasi verified.
- Riwayat donasi.

## MUDA_MUDI

Menampilkan:

- Jumlah kegiatan.
- Draft.
- Published.
- Berita.
- Galeri.

## BENDAHARA

Menampilkan:

- Donasi pending.
- Donasi verified.
- Pemasukan.
- Pengeluaran.
- Ringkasan keuangan.

## ADMIN

Menampilkan:

- User.
- Kegiatan.
- Konten.
- Donasi.
- Keuangan.
- Aktivitas sistem.

---

# 31. Struktur Halaman

## Public

```text
/
├── profil
├── kegiatan
│   └── [slug]
├── berita
│   └── [slug]
├── galeri
├── donasi
│   └── [slug]
├── login
└── register
```

## Dashboard

```text
/dashboard
├── profil
│
├── donasi
│   ├── baru
│   └── [id]
│
├── konten
│   ├── kegiatan
│   ├── berita
│   └── galeri
│
├── keuangan
│   ├── verifikasi
│   │   └── [id]
│   ├── pemasukan
│   ├── pengeluaran
│   └── laporan
│
└── admin
    ├── pengguna
    ├── program-donasi
    ├── metode-pembayaran
    ├── pengaturan
    └── audit-log
```

Route final boleh disesuaikan selama pemisahan domain dan hak akses tetap jelas.

---

# 32. UI/UX

Desain website harus:

- Bersih.
- Modern.
- Tenang.
- Mudah digunakan.
- Responsif.
- Tidak terlalu ramai.
- Cocok dengan identitas Cetiya.

Gunakan:

- Navigasi sederhana.
- Typography yang mudah dibaca.
- Whitespace yang cukup.
- Card untuk kegiatan.
- Status badge.
- Dashboard sidebar.
- Table untuk data administratif.
- Modal/dialog hanya jika benar-benar sesuai.
- Feedback setelah operasi.

Status harus memiliki teks yang jelas.

Jangan hanya menggunakan warna untuk membedakan status.

---

# 33. Responsive Design

Prioritaskan:

```text
Mobile
Tablet
Desktop
```

Halaman publik dan proses donasi harus nyaman digunakan melalui smartphone.

Dashboard minimal tetap usable pada tablet dan desktop serta menyediakan perilaku yang sesuai pada layar kecil.

---

# 34. Loading State

Setiap operasi asynchronous harus memiliki feedback.

Contoh:

```text
Mengirim...
Mengunggah...
Memverifikasi...
Menyimpan...
```

Gunakan skeleton atau indikator loading jika sesuai.

---

# 35. Error Handling

Error harus mudah dipahami.

Contoh:

```text
Bukti transfer gagal diunggah.
Silakan coba kembali.
```

Jangan menampilkan:

- Stack trace.
- Database error mentah.
- SQL.
- Token.
- Secret.
- Internal server information.

---

# 36. Empty State

Gunakan empty state yang jelas.

Contoh:

```text
Belum ada kegiatan yang dipublikasikan.
```

atau:

```text
Anda belum memiliki riwayat donasi.
```

---

# 37. Security Requirements

Wajib:

- Supabase RLS.
- Server-side authorization.
- Input validation.
- Secure file upload.
- Private Storage.
- Environment variables.
- Audit log.
- Safe error handling.
- Least privilege.

Dilarang:

- Hardcoded password.
- Hardcoded secret.
- Service-role/secret key pada browser.
- User-controlled role.
- Public donation proof.
- Client-only authorization.
- Menyimpan password secara manual.

---

# 38. Environment

Minimal gunakan:

```text
.env.local
```

Contoh variabel:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Secret server ditambahkan hanya jika memang diperlukan.

`.env.local` tidak boleh di-commit.

Sediakan:

```text
.env.example
```

tanpa kredensial asli.

---

# 39. SEO

Halaman publik harus memiliki metadata.

Minimal:

- Title.
- Description.
- Open Graph.
- Canonical URL jika relevan.

Event dan berita harus memiliki metadata dinamis.

---

# 40. Accessibility

Minimal:

- Semantic HTML.
- Alt text.
- Form labels.
- Keyboard navigation.
- Visible focus state.
- Accessible dialog.
- Kontras teks memadai.
- Pesan error yang dapat dipahami.

---

# 41. Performance

Gunakan:

- Next.js Image.
- Server Components.
- Pagination.
- Lazy loading jika sesuai.
- Optimized database query.
- Database index untuk query penting.

Hindari mengambil seluruh dataset jika hanya membutuhkan sebagian.

---

# 42. Testing

Minimal lakukan:

## Static checks

```text
ESLint
TypeScript
Production Build
```

## Functional testing

Uji:

```text
Register
Login
Logout

Role authorization

Create event
Edit event
Publish event

Create donation
Upload proof

Verify donation
Reject donation

Create expense

Financial report
```

---

# 43. Authorization Testing

Pengujian role wajib.

Contoh:

```text
USER
→ mencoba membuka dashboard admin
→ DENIED
```

```text
MUDA_MUDI
→ mencoba membuka bukti transfer
→ DENIED
```

```text
BENDAHARA
→ mencoba mengubah role
→ DENIED
```

```text
USER A
→ mencoba membuka donation USER B
→ DENIED
```

Jangan hanya menguji menu yang disembunyikan.

Uji akses langsung terhadap route dan operasi database.

---

# 44. Donation Testing

Uji:

```text
Valid donation
Invalid amount
Invalid file
Oversized file
Unauthorized upload
Duplicate submission
Duplicate verification
Rejected donation
Cancelled donation
```

---

# 45. Definition of Done

Sebuah fitur hanya dianggap selesai jika:

1. Requirement terpenuhi.
2. Authorization diterapkan.
3. RLS relevan tersedia.
4. Validation tersedia.
5. Error handling tersedia.
6. Loading state tersedia jika relevan.
7. Empty state tersedia jika relevan.
8. Responsive.
9. TypeScript berhasil.
10. Lint berhasil.
11. Test relevan berhasil.
12. Production build berhasil.
13. Tidak ada secret yang terekspos.
14. Perubahan penting didokumentasikan.

---

# 46. Development Phases

## Phase 1 — Foundation

- Repository audit.
- Next.js.
- TypeScript.
- Tailwind.
- Supabase configuration.
- Environment.
- AGENTS.md.
- AI Skills.

## Phase 2 — Database & Security

- Database schema.
- Migration.
- Profiles.
- Roles.
- RLS.
- Storage policies.

## Phase 3 — Authentication

- Register.
- Login.
- Logout.
- Session.
- Protected routes.
- Role authorization.

## Phase 4 — Public Website

- Homepage.
- Profile.
- Event.
- News.
- Gallery.

## Phase 5 — Content Management

- Event CRUD.
- News CRUD.
- Gallery CRUD.
- Publishing workflow.

## Phase 6 — Donation

- Campaign.
- Payment method.
- Donation form.
- Upload proof.
- Donation history.

## Phase 7 — Verification

- Verification queue.
- Verification detail.
- Approve.
- Reject.
- Verification history.

## Phase 8 — Finance

- Income.
- Expense.
- Categories.
- Financial dashboard.
- Reports.

## Phase 9 — Administration

- User management.
- Role management.
- Settings.
- Audit log.

## Phase 10 — QA & Deployment

- Security testing.
- Role testing.
- RLS testing.
- Responsive testing.
- Performance.
- Production build.
- Deployment.
- Backup strategy.

---

# 47. Prioritas MVP

Fitur MVP:

### P0 — Wajib

- Next.js foundation.
- Supabase.
- Authentication.
- Role authorization.
- RLS.
- Website publik.
- Event.
- News.
- Donation campaign.
- Rekening/QR.
- Donation submission.
- Private proof upload.
- Manual verification.
- Basic finance records.

### P1 — Penting

- Gallery.
- Dashboard statistics.
- Audit log.
- Financial filtering.
- Profile management.
- Better content workflow.

### P2 — Pengembangan Selanjutnya

- Export laporan.
- Email notification.
- Advanced analytics.
- Public donation statistics.
- Advanced CMS functionality.

---

# 48. Out of Scope MVP

Tidak termasuk MVP:

- Payment gateway.
- Automatic bank verification.
- Mobile application.
- AI verification of transfer proof.
- Payroll.
- Inventory.
- Multi-organization system.
- Automatic accounting integration.

Jangan mengimplementasikan fitur tersebut tanpa perubahan requirement.

---

# 49. Keputusan yang Harus Dikonfirmasi

Sebelum implementasi modul terkait, konfirmasi:

1. Apakah registrasi terbuka untuk umum?
2. Apakah muda-mudi boleh langsung publish?
3. Apakah publikasi membutuhkan approval admin?
4. Apakah satu donasi hanya memiliki satu bukti?
5. Apakah rejected donation dapat diperbaiki?
6. Apakah nama donatur boleh tampil publik?
7. Apakah nominal donasi boleh tampil publik?
8. Apakah target donasi digunakan?
9. Apakah terdapat beberapa rekening?
10. Apakah QR yang digunakan merupakan QRIS statis?
11. Apakah laporan membutuhkan PDF?
12. Apakah laporan membutuhkan Excel?
13. Apakah dibutuhkan email notification?
14. Apakah admin boleh melakukan verifikasi donasi?
15. Apakah admin boleh mencatat pengeluaran?
16. Apakah donasi offline/tunai juga perlu dicatat?
17. Siapa yang dapat melakukan koreksi terhadap transaksi terverifikasi?

Jangan membuat asumsi permanen untuk keputusan tersebut tanpa persetujuan.

---

# 50. Aturan untuk AI Coding Agent

AI harus membaca:

```text
AGENTS.md
docs/PRD.md
```

sebelum melakukan implementasi signifikan.

Jika tersedia, baca skill relevan pada:

```text
.agents/skills/
```

Untuk setiap tugas:

1. Baca requirement.
2. Periksa existing code.
3. Identifikasi role yang terlibat.
4. Identifikasi risiko keamanan.
5. Buat rencana singkat.
6. Implementasikan perubahan terkecil yang diperlukan.
7. Jangan mengubah modul tidak terkait.
8. Tambahkan validation.
9. Terapkan authorization.
10. Terapkan RLS jika relevan.
11. Tambahkan test.
12. Jalankan verification.
13. Laporkan hasil.

---

# 51. Aturan Perubahan Database

AI tidak boleh langsung melakukan perubahan database produksi.

Workflow:

```text
Requirement
    ↓
Schema Design
    ↓
Migration SQL
    ↓
Review
    ↓
Local/Development Testing
    ↓
Approval
    ↓
Apply Migration
```

Untuk perubahan berisiko tinggi, tampilkan migration untuk direview sebelum diterapkan.

---

# 52. Aturan Perubahan Keuangan

Data keuangan memiliki prioritas integritas tinggi.

AI tidak boleh:

- Menghapus transaksi terverifikasi secara langsung.
- Mengubah nominal tanpa audit.
- Mengubah status donasi secara sembarangan.
- Menghilangkan verification history.
- Menggunakan frontend sebagai satu-satunya security control.

Gunakan prosedur koreksi yang meninggalkan jejak.

---

# 53. Aturan Git

Gunakan perubahan kecil dan terfokus.

Contoh commit:

```text
feat(auth): setup Supabase authentication

feat(events): add event management

feat(donations): add donation submission

feat(finance): add donation verification

fix(auth): prevent unauthorized dashboard access

fix(donations): prevent duplicate verification
```

Jangan memasukkan:

```text
.env.local
secret
token
password
service-role key
```

ke Git.

---

# 54. Prinsip Pengembangan

Gunakan prinsip:

```text
Security First
Server Validation
Least Privilege
Small Changes
Test Before Completion
Audit Financial Actions
Keep Architecture Simple
```

Jangan membuat aplikasi lebih kompleks daripada kebutuhan aktual.

---

# 55. Hasil Akhir yang Diharapkan

Website Cetiya harus menjadi platform yang:

- Informatif.
- Mudah digunakan.
- Aman.
- Responsif.
- Mudah dipelihara.
- Memiliki pembagian role yang jelas.
- Mempermudah publikasi kegiatan.
- Mempermudah donasi.
- Mempermudah pekerjaan bendahara.
- Menyediakan pencatatan keuangan yang dapat ditelusuri.
- Melindungi bukti transfer dan data pribadi pengguna.
- Dapat dikembangkan lebih lanjut di masa depan.

---

# 56. Instruksi Awal Implementasi

Setelah membaca PRD ini, AI tidak boleh langsung membangun seluruh aplikasi.

Urutan pertama:

```text
1. Audit repository
2. Setup Next.js
3. Setup project structure
4. Setup Supabase client
5. Setup environment
6. Design database schema
7. Design role & RLS
8. Review schema
9. Implement authentication
10. Implement features incrementally
```

Setiap tahap harus diuji sebelum melanjutkan ke tahap berikutnya.

Jika terdapat requirement yang ambigu, AI harus meminta klarifikasi sebelum membuat keputusan bisnis atau keamanan yang sulit dibatalkan.

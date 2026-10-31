-- ==============================================================================
-- 05_FINANCIAL_CATEGORIES.SQL
-- Default seed categories for financial module and audit integrity
-- ==============================================================================

INSERT INTO public.financial_categories (name, type, description)
VALUES
  ('Donasi & Dana Kebajikan Umat', 'PEMASUKAN', 'Pemasukan dari verifikasi program donasi dan dana punna umat'),
  ('Kotak Amal Dhammasala', 'PEMASUKAN', 'Dana sukarela dari kotak amal kebajikan di ruang puja bakti Cetiya'),
  ('Dana Perayaan Hari Suci', 'PEMASUKAN', 'Dana khusus kegiatan hari suci Waisak, Asadha, Kathina, dan Magha Puja'),
  ('Dana Sukarela Langsung', 'PEMASUKAN', 'Pemasukan tunai atau transfer langsung tanpa melalui program donasi spesifik'),
  ('Operasional Dhammasala', 'PENGELUARAN', 'Biaya operasional harian, listrik, air, kebersihan, dan utilitas Cetiya'),
  ('Perawatan & Fasilitas Gedung', 'PENGELUARAN', 'Pemeliharaan altar, ruang meditasi, sound system, dan perbaikan fasilitas'),
  ('Perlengkapan Puja Bakti', 'PENGELUARAN', 'Pembelian lilin, dupa, bunga segar, minyak pelita, dan perlengkapan kebaktian'),
  ('Dana Bimbingan Dhamma & Sangha', 'PENGELUARAN', 'Dana punna untuk Bhikkhu Sangha dan Dharmaduta / penceramah Dhamma'),
  ('Kegiatan & Sosial Komunitas', 'PENGELUARAN', 'Pengeluaran untuk konsumsi bersama, baksos, dan kegiatan muda-mudi Cetiya')
ON CONFLICT DO NOTHING;

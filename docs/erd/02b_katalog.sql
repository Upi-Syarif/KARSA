-- KARSA: 02b_katalog.sql, katalog karya asli
-- Jalankan sesudah 01_skema.sql dan 02_data.sql (docker-compose.yml memasangnya berurutan).
-- Isi judul, ringkasan, analisis, dan foto dipindah apa adanya dari src/data/mockData.ts.
USE karsa;
-- Klien mysql di initdb memakai latin1; teks seed dikirim sebagai utf8mb4.
SET NAMES utf8mb4;

-- 1. Karya contoh fiktif di 02_data.sql tidak boleh tampil di katalog publik.
--    Statusnya diubah ke 'dihapus' (barisnya tetap ada, jadi laporan yang merujuknya tetap sah).
UPDATE karya SET status = 'dihapus' WHERE karya_id IN (1, 2, 3, 4, 5) AND status = 'disetujui';

-- Laporan contoh yang masih 'menunggu' semuanya menunjuk karya fiktif di atas (sudah 'dihapus'),
-- jadi ditutup sebagai selesai + hapus supaya tidak muncul sebagai laporan baru di halaman admin.
UPDATE laporan SET status = 'selesai', keputusan = 'hapus'
WHERE karya_id IN (1, 2, 3, 4, 5) AND status = 'menunggu';

-- 2. Lomba
INSERT INTO lomba (lomba_id, nama_lomba, penyelenggara, kategori, tingkat, tahun) VALUES
  (7, 'ASTRANAUTS 2026 Idea Track FIFGROUP', 'PT Astra International Tbk', 'BCC', 'nasional', 2026),
  (8, 'IT Centrum Startup Hackathon 2025', 'IT Centrum, Fakultas Teknologi Industri, Universitas Islam Indonesia', 'BPC', 'kampus', 2025),
  (9, 'Lomba Desain UI/UX Porsematik x Milad Informatika 2025', 'Jurusan Informatika, Universitas Islam Indonesia', 'BPC', 'kampus', 2025);

-- 3. Tim (foto_url sama dengan foto katalog di public/images)
INSERT INTO tim (tim_id, nama_tim, kampus, foto_url) VALUES
  (7, 'Yu Ai Ai',                  'Universitas Islam Indonesia', '/images/katalog-1.jpg'),
  (8, 'Hackathon UII',             'Universitas Islam Indonesia', '/images/katalog-2.jpg'),
  (9, 'Sumber Rejeki Makmur Jaya', 'Universitas Islam Indonesia', '/images/katalog-3.jpg');

-- 4. Akun pemenang: SATU akun per tim, sementara hanya Tim Yu Ai Ai yang punya.
INSERT INTO pengguna (pengguna_id, nama, email, kata_sandi_hash, peran, status_akun) VALUES
  (16, 'Muhammad Lutfi Syarif', 'lutfi.astranauts@karsa.test',
       '$2y$10$fGeY5hf5g.uKyOYmCrEPye6IFt28YR3hY/sOe4e0njx1wZBeUn3rG', 'pemenang', 'aktif');

INSERT INTO anggota_tim (tim_id, pengguna_id, peran_dalam_tim) VALUES
  (7, 16, 'ketua');

-- 5. Karya: disetujui, diunggah dan diverifikasi oleh admin (pengguna_id 1).
--    Waktu verifikasi disamakan dengan waktu unggah karena data dipindah dari mock.
INSERT INTO karya (karya_id, judul, peringkat, ringkasan, analisis_kemenangan, file_bukti, file_cuplikan,
                   link_pengumuman, izin_publikasi, status, alasan_penolakan,
                   tim_id, lomba_id, diunggah_oleh, diverifikasi_oleh, diunggah_pada, diverifikasi_pada) VALUES
  (9, 'FINATRA NEXUS: Solusi Berbasis Data untuk Ekosistem FIFGROUP', 'Best Finalist',
      'FINATRA NEXUS adalah solusi berbasis data yang memanfaatkan ekosistem dan jangkauan bisnis Astra untuk menemukan peluang nasabah baru sekaligus memperkuat retensi nasabah yang sudah ada.\n\nKarya ini dikembangkan Team Yu Ai Ai untuk ASTRANAUTS 2026 Idea Track FIFGROUP, dari ide awal sampai babak final.',
      'Terpilih sebagai Best Finalist di Idea Track FIFGROUP.\n\nIdenya berangkat dari aset yang sudah dimiliki Astra, yaitu ekosistem dan jangkauan bisnisnya, lalu diolah dengan pendekatan berbasis data untuk dua tujuan sekaligus: menambah nasabah baru dan menjaga nasabah lama tetap bertahan.',
      'sertifikat-best-finalist-astranauts-2026.pdf', NULL, NULL, 1, 'disetujui', NULL,
      7, 7, 1, 1, '2026-08-20 10:00:00', '2026-08-20 10:00:00'),
  (10, 'Ide Startup AI untuk Planet Berkelanjutan', 'Juara 2',
      'Karya untuk IT Centrum Startup Hackathon 2025 bertema "AI for Sustainable Planet: Smarter Materials, Cleaner Energy, and Zero Waste Innovation".\n\nTim menyusun ide startup berbasis AI di bidang keberlanjutan, lengkap dengan model bisnis, rencana keuangan, dan strategi bisnisnya.',
      'Meraih Juara 2 (Second Place) IT Centrum Startup Hackathon 2025.\n\nKarya ini dinilai unggul dari tiga sisi: inovasi, kelayakan, dan potensi bisnis.',
      'sertifikat-juara2-itc-hackathon-2025.pdf', NULL, NULL, 1, 'disetujui', NULL,
      8, 8, 1, 1, '2025-12-16 10:00:00', '2025-12-16 10:00:00'),
  (11, 'LoopIn: Aplikasi Zero Waste untuk Membangun Kebiasaan Berkelanjutan', 'Juara 2',
      'LoopIn adalah aplikasi yang berfokus pada zero waste. Tujuannya mendorong kebiasaan berkelanjutan dan meningkatkan kesadaran untuk mengurangi sampah, lewat desain yang berpusat pada pengguna.\n\nDibuat untuk Lomba Desain UI/UX Porsematik x Milad Informatika 2025.',
      'Meraih Juara 2 Lomba Desain UI/UX Porsematik x Milad Informatika 2025.\n\nKekuatannya ada di pendekatan user-centered design untuk masalah yang dekat dengan keseharian: kebiasaan mengurangi sampah.',
      'sertifikat-juara2-uiux-porsematik-2025.pdf', NULL, NULL, 1, 'disetujui', NULL,
      9, 9, 1, 1, '2025-11-20 10:00:00', '2025-11-20 10:00:00');

-- Tim baru belum punya slot: jadwal dibuka sendiri oleh pemenang lewat halaman Ruang Pemenang.

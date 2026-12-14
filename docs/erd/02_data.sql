-- KARSA: 02_data.sql, data dasar
-- Jalankan sesudah 01_skema.sql, pada basis data yang masih kosong, lalu 02b_katalog.sql.
-- Berisi akun admin, 5 akun user contoh, dan daftar topik konsultasi. Tim, lomba, karya, dan akun pemenang
-- asli ada di 02b_katalog.sql. (Data fiktif lama, yaitu tim 1-6, lomba 1-6, karya 1-8, akun pemenang 2-10,
-- beserta slot, konsultasi, dan laporannya, sudah dihapus; id 2-10 sengaja tidak dipakai lagi.)
-- Akun contoh di sini memakai kata sandi uji: karsa12345 (hash bcrypt). Hanya untuk lokal, jangan dipakai di server online.
USE karsa;

-- 1 admin (id 1), 5 user biasa (id 11-15)
INSERT INTO pengguna (pengguna_id, nama, email, kata_sandi_hash, peran, status_akun, dibuat_pada) VALUES
  (1,  'Admin KARSA',    'admin@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'admin',    'aktif', '2026-11-01 08:00:00'),
  (11, 'Intan Permata',  'intan@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-10 13:00:00'),
  (12, 'Rafi Maulana',   'rafi@karsa.test',    '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-10 13:30:00'),
  (13, 'Citra Anggraini','citra@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-11 14:00:00'),
  (14, 'Hafiz Ramadhan', 'hafiz@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-12 15:00:00'),
  (15, 'Wulan Sari',     'wulan@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-15 16:00:00');

-- Topik konsultasi yang bisa dipilih saat booking
INSERT INTO topik (topik_id, nama_topik) VALUES
  (1, 'Strategi dan ide'), (2, 'Keuangan'), (3, 'Presentasi'),
  (4, 'Tanya jawab juri'), (5, 'Riset pasar');

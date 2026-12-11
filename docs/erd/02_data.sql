-- KARSA: 02_data.sql, data contoh untuk P21
-- Jalankan sesudah 01_skema.sql, pada basis data yang masih kosong.
-- Semua nama orang, tim, dan lomba di sini fiktif (data uji, bukan data pemenang asli).
-- Semua akun contoh memakai kata sandi uji: karsa12345 (disimpan sebagai hash bcrypt). Jangan dipakai di server online.
USE karsa;

-- Urutan INSERT: induk lebih dulu (pengguna, tim, lomba, topik), baru anak (anggota_tim, karya, slot, konsultasi, laporan).

-- 1 admin, 9 pemenang (id 2-10), 5 user biasa (id 11-15)
INSERT INTO pengguna (pengguna_id, nama, email, kata_sandi_hash, peran, status_akun, dibuat_pada) VALUES
  (1,  'Admin KARSA',    'admin@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'admin',    'aktif', '2026-11-01 08:00:00'),
  (2,  'Raka Pratama',   'raka@karsa.test',    '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-02 09:00:00'),
  (3,  'Nadia Putri',    'nadia@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-02 09:05:00'),
  (4,  'Fajar Hidayat',  'fajar@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-02 09:10:00'),
  (5,  'Salsa Amelia',   'salsa@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-02 09:15:00'),
  (6,  'Dimas Aryo',     'dimas@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-03 10:00:00'),
  (7,  'Kirana Dewi',    'kirana@karsa.test',  '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-03 10:05:00'),
  (8,  'Yoga Saputra',   'yoga@karsa.test',    '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-03 10:10:00'),
  (9,  'Maya Lestari',   'maya@karsa.test',    '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-04 11:00:00'),
  (10, 'Bagas Wicaksono','bagas@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'pemenang', 'aktif', '2026-11-04 11:05:00'),
  (11, 'Intan Permata',  'intan@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-10 13:00:00'),
  (12, 'Rafi Maulana',   'rafi@karsa.test',    '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-10 13:30:00'),
  (13, 'Citra Anggraini','citra@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-11 14:00:00'),
  (14, 'Hafiz Ramadhan', 'hafiz@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-12 15:00:00'),
  (15, 'Wulan Sari',     'wulan@karsa.test',   '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user',     'aktif', '2026-11-15 16:00:00');

-- foto_url NULL pada tim yang belum mengunggah foto piala
INSERT INTO tim (tim_id, nama_tim, kampus, foto_url) VALUES
  (1, 'Tim Aksara',     'Universitas Contoh Satu',  '/foto/tim-aksara.jpg'),
  (2, 'Tim Lentera',    'Universitas Contoh Dua',   '/foto/tim-lentera.jpg'),
  (3, 'Tim Nusa Jaya',  'Universitas Contoh Tiga',  '/foto/tim-nusa-jaya.jpg'),
  (4, 'Tim Garuda Muda','Institut Contoh Empat',    '/foto/tim-garuda-muda.jpg'),
  (5, 'Tim Sinergi',    'Universitas Contoh Lima',  NULL),
  (6, 'Tim Bening',     'Universitas Contoh Enam',  NULL);

-- Lomba 6 sengaja belum punya karya
INSERT INTO lomba (lomba_id, nama_lomba, penyelenggara, kategori, tingkat, tahun) VALUES
  (1, 'Business Case Competition Nusantara', 'Himpunan Manajemen Contoh', 'BCC', 'nasional',      2025),
  (2, 'Business Plan Competition Kampus',    'BEM Fakultas Contoh',       'BPC', 'kampus',        2025),
  (3, 'Asia Business Case Challenge',        'Asia Student Forum',        'BCC', 'internasional', 2025),
  (4, 'Business Plan Wirausaha Muda',        'Yayasan Wirausaha Contoh',  'BPC', 'nasional',      2024),
  (5, 'Business Case Cup',                   'Himpunan Akuntansi Contoh', 'BCC', 'nasional',      2024),
  (6, 'Startup Pitch Competition',           'Inkubator Contoh',          'BPC', 'nasional',      2026);

-- Topik 5 (Riset pasar) sengaja belum pernah dipilih siapa pun
INSERT INTO topik (topik_id, nama_topik) VALUES
  (1, 'Strategi dan ide'), (2, 'Keuangan'), (3, 'Presentasi'),
  (4, 'Tanya jawab juri'), (5, 'Riset pasar');

-- Tabel jembatan: 9 baris
INSERT INTO anggota_tim (tim_id, pengguna_id, peran_dalam_tim) VALUES
  (1, 2, 'ketua'), (1, 3, 'anggota'),
  (2, 4, 'ketua'), (2, 5, 'anggota'),
  (3, 6, 'ketua'),
  (4, 7, 'ketua'), (4, 8, 'anggota'),
  (5, 9, 'ketua'),
  (6, 10, 'ketua');

-- Karya: status campuran. file_cuplikan dan link_pengumuman boleh NULL,
-- alasan_penolakan hanya terisi pada karya ditolak, diverifikasi_oleh/pada NULL pada karya menunggu.
INSERT INTO karya (karya_id, judul, peringkat, ringkasan, analisis_kemenangan, file_bukti, file_cuplikan,
                   link_pengumuman, izin_publikasi, status, alasan_penolakan,
                   tim_id, lomba_id, diunggah_oleh, diverifikasi_oleh, diunggah_pada, diverifikasi_pada) VALUES
  (1, 'Strategi Ekspansi Kedai Kopi Lokal', 'Juara 1', 'Ringkasan karya contoh 1.', 'Analisis kemenangan contoh 1.',
      'bukti/karya1.pdf', 'cuplikan/karya1.pdf', 'https://contoh.test/pengumuman/1', 1, 'disetujui', NULL,
      1, 1, 2, 1, '2026-11-05 10:00:00', '2026-11-06 09:00:00'),
  (2, 'Rencana Bisnis Pertanian Hidroponik', 'Juara 1', 'Ringkasan karya contoh 2.', 'Analisis kemenangan contoh 2.',
      'bukti/karya2.pdf', 'cuplikan/karya2.pdf', 'https://contoh.test/pengumuman/2', 1, 'disetujui', NULL,
      2, 2, 4, 1, '2026-11-05 11:00:00', '2026-11-06 09:30:00'),
  (3, 'Solusi Logistik Pulau Kecil', 'Juara 2', 'Ringkasan karya contoh 3.', 'Analisis kemenangan contoh 3.',
      'bukti/karya3.pdf', NULL, NULL, 1, 'disetujui', NULL,
      3, 3, 6, 1, '2026-11-06 08:00:00', '2026-11-07 10:00:00'),
  (4, 'Bisnis Daur Ulang Plastik Kreatif', 'Juara 1', 'Ringkasan karya contoh 4.', 'Analisis kemenangan contoh 4.',
      'bukti/karya4.pdf', 'cuplikan/karya4.pdf', 'https://contoh.test/pengumuman/4', 1, 'disetujui', NULL,
      4, 4, 7, 1, '2026-11-07 09:00:00', '2026-11-08 09:00:00'),
  (5, 'Strategi Pemasaran Fintech Mahasiswa', 'Juara 3', 'Ringkasan karya contoh 5.', 'Analisis kemenangan contoh 5.',
      'bukti/karya5.pdf', NULL, 'https://contoh.test/pengumuman/5', 1, 'disetujui', NULL,
      1, 5, 2, 1, '2026-11-08 10:00:00', '2026-11-09 08:30:00'),
  (6, 'Model Bisnis Wisata Desa', 'Harapan', 'Ringkasan karya contoh 6.', 'Analisis kemenangan contoh 6.',
      'bukti/karya6.pdf', NULL, NULL, 1, 'ditolak', 'Bukti juara belum terbaca jelas, mohon unggah ulang.',
      5, 1, 9, 1, '2026-11-09 13:00:00', '2026-11-10 08:00:00'),
  (7, 'Platform Edukasi Keuangan Remaja', 'Juara 3', 'Ringkasan karya contoh 7.', 'Analisis kemenangan contoh 7.',
      'bukti/karya7.pdf', NULL, NULL, 1, 'menunggu', NULL,
      6, 2, 10, NULL, '2026-11-28 15:00:00', NULL),
  (8, 'Rencana Distribusi Produk UMKM', 'Juara 2', 'Ringkasan karya contoh 8.', 'Analisis kemenangan contoh 8.',
      'bukti/karya8.pdf', NULL, NULL, 1, 'dihapus', NULL,
      4, 5, 7, 1, '2026-11-10 09:00:00', '2026-11-20 14:00:00');

-- Slot: tim 6 belum membuka slot; slot 3, 7, dan 10 belum dibooking
INSERT INTO slot (slot_id, tanggal, jam_mulai, jam_selesai, link_meeting, tim_id) VALUES
  (1,  '2026-12-05', '19:00:00', '19:30:00', 'https://meet.contoh.test/a1', 1),
  (2,  '2026-12-05', '20:00:00', '20:30:00', 'https://meet.contoh.test/a2', 1),
  (3,  '2026-12-12', '19:00:00', '19:30:00', 'https://meet.contoh.test/a3', 1),
  (4,  '2026-12-06', '16:00:00', '16:45:00', 'https://meet.contoh.test/b1', 2),
  (5,  '2026-12-07', '16:00:00', '16:45:00', 'https://meet.contoh.test/b2', 2),
  (6,  '2026-12-08', '19:30:00', '20:00:00', 'https://meet.contoh.test/c1', 3),
  (7,  '2026-12-09', '19:30:00', '20:00:00', 'https://meet.contoh.test/c2', 3),
  (8,  '2026-12-10', '18:00:00', '18:30:00', 'https://meet.contoh.test/d1', 4),
  (9,  '2026-12-11', '18:00:00', '18:30:00', 'https://meet.contoh.test/d2', 4),
  (10, '2026-12-13', '10:00:00', '10:30:00', 'https://meet.contoh.test/e1', 5);

-- Konsultasi: satu pertanyaan NULL, satu dibatalkan. User 15 belum pernah booking.
INSERT INTO konsultasi (konsultasi_id, pertanyaan, status, dibuat_pada, pengguna_id, slot_id, topik_id) VALUES
  (1, 'Bagaimana cara menyusun proyeksi keuangan tiga tahun?', 'terjadwal',  '2026-11-20 10:00:00', 11, 1, 2),
  (2, 'Apa yang paling dinilai juri di babak final?',           'terjadwal',  '2026-11-21 11:00:00', 12, 2, 4),
  (3, 'Bagaimana membuat slide yang tidak membosankan?',        'terjadwal',  '2026-11-22 12:00:00', 11, 4, 3),
  (4, 'Ide bisnis saya apakah sudah cukup unik?',               'dibatalkan', '2026-11-22 13:00:00', 13, 5, 1),
  (5, 'Cara menjawab pertanyaan juri soal risiko?',             'terjadwal',  '2026-11-23 14:00:00', 14, 6, 4),
  (6, NULL,                                                      'terjadwal',  '2026-11-24 15:00:00', 12, 8, 1),
  (7, 'Bagaimana menghitung harga pokok produksi?',             'terjadwal',  '2026-11-25 16:00:00', 13, 9, 2);

-- Laporan: tabel jembatan 8 baris. Status selesai wajib punya keputusan, menunggu wajib NULL.
INSERT INTO laporan (pengguna_id, karya_id, alasan, status, keputusan, dibuat_pada) VALUES
  (11, 8, 'Diduga menyalin karya lain',             'selesai',  'hapus',   '2026-11-15 09:00:00'),
  (12, 8, 'Isi analisis sama dengan karya lain',    'selesai',  'hapus',   '2026-11-15 10:00:00'),
  (13, 8, 'Diduga plagiat',                         'selesai',  'hapus',   '2026-11-16 09:00:00'),
  (11, 2, 'Analisis terlalu umum',                  'selesai',  'abaikan', '2026-11-18 09:00:00'),
  (12, 2, 'Data pasar tidak ada sumbernya',         'menunggu', NULL,      '2026-11-26 09:00:00'),
  (14, 3, 'Link pengumuman tidak bisa dibuka',      'menunggu', NULL,      '2026-11-27 09:00:00'),
  (13, 1, 'Foto tim tidak sesuai dengan juara',     'menunggu', NULL,      '2026-11-28 09:00:00'),
  (15, 5, 'Peringkat di pengumuman berbeda',        'menunggu', NULL,      '2026-11-29 09:00:00');

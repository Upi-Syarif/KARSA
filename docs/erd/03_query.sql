-- KARSA: 03_query.sql, query untuk halaman aplikasi (dijalankan setelah 01_skema.sql dan 02_data.sql)
-- Tanda ? adalah placeholder yang nanti diisi dari PHP. Di sini diisi nilai contoh agar bisa dijalankan langsung.
USE karsa;

-- Q1. Pertanyaan bisnis : Karya apa saja yang boleh tampil di katalog, dari yang terbaru?
--     Halaman / fitur   : Beranda, bagian katalog (kartu karya)
--     Jumlah baris      : 5
SELECT k.karya_id, k.judul, k.peringkat, t.nama_tim, t.kampus, l.nama_lomba, l.tahun
FROM karya k
JOIN tim t   ON t.tim_id = k.tim_id
JOIN lomba l ON l.lomba_id = k.lomba_id
WHERE k.status = 'disetujui'
ORDER BY l.tahun DESC, k.karya_id;

-- Q2. Pertanyaan bisnis : Siapa saja anggota tim pemilik karya nomor 1 (jalur karya > tim > anggota_tim > pengguna)?
--     Halaman / fitur   : Halaman detail karya, bagian "Tim pemenang"
--     Jumlah baris      : 2
SELECT p.nama, a.peran_dalam_tim, t.nama_tim
FROM karya k
JOIN tim t         ON t.tim_id = k.tim_id
JOIN anggota_tim a ON a.tim_id = t.tim_id
JOIN pengguna p    ON p.pengguna_id = a.pengguna_id
WHERE k.karya_id = 1
ORDER BY a.peran_dalam_tim DESC;

-- Q3. Pertanyaan bisnis : Slot konsultasi mana milik tim 1 yang masih kosong (belum dibooking)?
--     Halaman / fitur   : Halaman booking, daftar jam yang bisa dipilih
--     Jumlah baris      : 1
SELECT s.slot_id, s.tanggal, s.jam_mulai, s.jam_selesai
FROM slot s
LEFT JOIN konsultasi c ON c.slot_id = s.slot_id
WHERE s.tim_id = 1 AND c.konsultasi_id IS NULL
ORDER BY s.tanggal, s.jam_mulai;

-- Q4. Pertanyaan bisnis : Apa saja sesi konsultasi milik user nomor 11 beserta link meeting-nya?
--     Halaman / fitur   : Halaman "Sesi Saya"
--     Jumlah baris      : 2
SELECT c.konsultasi_id, t.nama_tim, tp.nama_topik, s.tanggal, s.jam_mulai, s.link_meeting, c.status
FROM konsultasi c
JOIN slot s   ON s.slot_id = c.slot_id
JOIN tim t    ON t.tim_id = s.tim_id
JOIN topik tp ON tp.topik_id = c.topik_id
WHERE c.pengguna_id = 11
ORDER BY s.tanggal, s.jam_mulai;

-- Q5. Pertanyaan bisnis : Karya mana yang karyanya masih menunggu keputusan admin?
--     Halaman / fitur   : Dashboard admin, antrean verifikasi karya
--     Jumlah baris      : 1
SELECT k.karya_id, k.judul, t.nama_tim, k.diunggah_pada
FROM karya k
JOIN tim t ON t.tim_id = k.tim_id
WHERE k.status = 'menunggu'
ORDER BY k.diunggah_pada;

-- Q6. Pertanyaan bisnis : Karya mana yang dilaporkan oleh lebih dari satu akun, dan berapa laporannya?
--     Halaman / fitur   : Dashboard admin, antrean laporan karya
--     Jumlah baris      : 2
SELECT k.karya_id, k.judul, COUNT(*) AS jumlah_laporan
FROM laporan r
JOIN karya k ON k.karya_id = r.karya_id
GROUP BY k.karya_id, k.judul
HAVING COUNT(*) > 1
ORDER BY jumlah_laporan DESC;

-- Q7. Pertanyaan bisnis : Tim mana yang belum membuka slot konsultasi sama sekali?
--     Halaman / fitur   : Dashboard admin, pengingat untuk pemenang
--     Jumlah baris      : 1
SELECT t.tim_id, t.nama_tim
FROM tim t
LEFT JOIN slot s ON s.tim_id = t.tim_id
WHERE s.slot_id IS NULL;

-- Q8. Pertanyaan bisnis : Berapa kali tiap topik dipilih dalam booking, termasuk topik yang belum pernah dipilih?
--     Halaman / fitur   : Dashboard admin, ringkasan topik; juga isi dropdown topik di form booking
--     Jumlah baris      : 5
SELECT tp.nama_topik, COUNT(c.konsultasi_id) AS jumlah_booking
FROM topik tp
LEFT JOIN konsultasi c ON c.topik_id = tp.topik_id
GROUP BY tp.topik_id, tp.nama_topik
ORDER BY jumlah_booking DESC, tp.nama_topik;

-- Q9. Pertanyaan bisnis : Akun user biasa mana yang belum pernah booking konsultasi?
--     Halaman / fitur   : Dashboard admin, daftar akun belum aktif memakai layanan
--     Jumlah baris      : 1
SELECT nama, email
FROM pengguna
WHERE peran = 'user'
  AND pengguna_id NOT IN (SELECT pengguna_id FROM konsultasi);

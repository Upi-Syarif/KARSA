-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: db
-- Waktu pembuatan: 16 Des 2026 pada 01.04
-- Versi server: 8.0.46
-- Versi PHP: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Basis data: `karsa`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `anggota_tim`
--

DROP TABLE IF EXISTS `anggota_tim`;
CREATE TABLE `anggota_tim` (
  `tim_id` int NOT NULL,
  `pengguna_id` int NOT NULL,
  `peran_dalam_tim` varchar(10) NOT NULL DEFAULT 'anggota'
) ;

--
-- Dumping data untuk tabel `anggota_tim`
--

INSERT INTO `anggota_tim` (`tim_id`, `pengguna_id`, `peran_dalam_tim`) VALUES
(7, 16, 'ketua'),
(8, 17, 'ketua'),
(9, 18, 'ketua');

-- --------------------------------------------------------

--
-- Struktur dari tabel `karya`
--

DROP TABLE IF EXISTS `karya`;
CREATE TABLE `karya` (
  `karya_id` int NOT NULL,
  `judul` varchar(200) NOT NULL,
  `peringkat` varchar(15) NOT NULL,
  `ringkasan` text NOT NULL,
  `analisis_kemenangan` text NOT NULL,
  `file_bukti` varchar(255) NOT NULL,
  `file_cuplikan` varchar(255) DEFAULT NULL,
  `link_pengumuman` varchar(255) DEFAULT NULL,
  `izin_publikasi` tinyint(1) NOT NULL,
  `status` varchar(10) NOT NULL DEFAULT 'menunggu',
  `alasan_penolakan` text,
  `tim_id` int NOT NULL,
  `lomba_id` int NOT NULL,
  `diunggah_oleh` int NOT NULL,
  `diverifikasi_oleh` int DEFAULT NULL,
  `diunggah_pada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `diverifikasi_pada` datetime DEFAULT NULL
) ;

--
-- Dumping data untuk tabel `karya`
--

INSERT INTO `karya` (`karya_id`, `judul`, `peringkat`, `ringkasan`, `analisis_kemenangan`, `file_bukti`, `file_cuplikan`, `link_pengumuman`, `izin_publikasi`, `status`, `alasan_penolakan`, `tim_id`, `lomba_id`, `diunggah_oleh`, `diverifikasi_oleh`, `diunggah_pada`, `diverifikasi_pada`) VALUES
(9, 'FINATRA NEXUS: Solusi Berbasis Data untuk Ekosistem FIFGROUP', 'Best Finalist', 'FINATRA NEXUS adalah solusi berbasis data yang memanfaatkan ekosistem dan jangkauan bisnis Astra untuk menemukan peluang nasabah baru sekaligus memperkuat retensi nasabah yang sudah ada.\n\nKarya ini dikembangkan Team Yu Ai Ai untuk ASTRANAUTS 2026 Idea Track FIFGROUP, dari ide awal sampai babak final.', 'Terpilih sebagai Best Finalist di Idea Track FIFGROUP.\n\nIdenya berangkat dari aset yang sudah dimiliki Astra, yaitu ekosistem dan jangkauan bisnisnya, lalu diolah dengan pendekatan berbasis data untuk dua tujuan sekaligus: menambah nasabah baru dan menjaga nasabah lama tetap bertahan.', 'sertifikat-best-finalist-astranauts-2026.pdf', NULL, NULL, 1, 'disetujui', NULL, 7, 7, 1, 1, '2026-08-20 10:00:00', '2026-08-20 10:00:00'),
(10, 'Ide Startup AI untuk Planet Berkelanjutan', 'Juara 2', 'Karya untuk IT Centrum Startup Hackathon 2025 bertema \"AI for Sustainable Planet: Smarter Materials, Cleaner Energy, and Zero Waste Innovation\".\n\nTim menyusun ide startup berbasis AI di bidang keberlanjutan, lengkap dengan model bisnis, rencana keuangan, dan strategi bisnisnya.', 'Meraih Juara 2 (Second Place) IT Centrum Startup Hackathon 2025.\n\nKarya ini dinilai unggul dari tiga sisi: inovasi, kelayakan, dan potensi bisnis.', 'sertifikat-juara2-itc-hackathon-2025.pdf', NULL, NULL, 1, 'disetujui', NULL, 8, 8, 1, 1, '2025-12-16 10:00:00', '2025-12-16 10:00:00'),
(11, 'LoopIn: Aplikasi Zero Waste untuk Membangun Kebiasaan Berkelanjutan', 'Juara 2', 'LoopIn adalah aplikasi yang berfokus pada zero waste. Tujuannya mendorong kebiasaan berkelanjutan dan meningkatkan kesadaran untuk mengurangi sampah, lewat desain yang berpusat pada pengguna.\n\nDibuat untuk Lomba Desain UI/UX Porsematik x Milad Informatika 2025.', 'Meraih Juara 2 Lomba Desain UI/UX Porsematik x Milad Informatika 2025.\n\nKekuatannya ada di pendekatan user-centered design untuk masalah yang dekat dengan keseharian: kebiasaan mengurangi sampah.', 'sertifikat-juara2-uiux-porsematik-2025.pdf', NULL, NULL, 1, 'disetujui', NULL, 9, 9, 1, 1, '2025-11-20 10:00:00', '2025-11-20 10:00:00');

-- --------------------------------------------------------

--
-- Struktur dari tabel `konsultasi`
--

DROP TABLE IF EXISTS `konsultasi`;
CREATE TABLE `konsultasi` (
  `konsultasi_id` int NOT NULL,
  `pertanyaan` text,
  `status` varchar(10) NOT NULL DEFAULT 'terjadwal',
  `dibuat_pada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `pengguna_id` int NOT NULL,
  `slot_id` int NOT NULL,
  `topik_id` int NOT NULL,
  `dibatalkan_oleh` varchar(10) DEFAULT NULL,
  `alasan_batal` text,
  `slot_aktif` int GENERATED ALWAYS AS (if((`status` = _utf8mb4'terjadwal'),`slot_id`,NULL)) VIRTUAL
) ;

--
-- Dumping data untuk tabel `konsultasi`
--

INSERT INTO `konsultasi` (`konsultasi_id`, `pertanyaan`, `status`, `dibuat_pada`, `pengguna_id`, `slot_id`, `topik_id`, `dibatalkan_oleh`, `alasan_batal`) VALUES
(8, 'Bagaimana cara menyusun pitch deck untuk Demo Day?', 'dibatalkan', '2026-12-13 09:44:16', 11, 11, 3, 'user', 'bentrok dengan jadwal rapat dadakan'),
(9, 'cara menyusun keuangan yang baik', 'dibatalkan', '2026-12-13 09:47:46', 11, 11, 2, 'pemenang', 'Tim berhalangan hadir');

-- --------------------------------------------------------

--
-- Struktur dari tabel `laporan`
--

DROP TABLE IF EXISTS `laporan`;
CREATE TABLE `laporan` (
  `pengguna_id` int NOT NULL,
  `karya_id` int NOT NULL,
  `alasan` varchar(255) NOT NULL,
  `status` varchar(10) NOT NULL DEFAULT 'menunggu',
  `keputusan` varchar(10) DEFAULT NULL,
  `dibuat_pada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ;

--
-- Dumping data untuk tabel `laporan`
--

INSERT INTO `laporan` (`pengguna_id`, `karya_id`, `alasan`, `status`, `keputusan`, `dibuat_pada`) VALUES
(11, 11, 'karya janggal dan tidak jelas', 'selesai', 'hapus', '2026-12-14 09:38:11'),
(22, 9, 'tidak jelas', 'selesai', 'abaikan', '2026-12-14 09:28:04');

-- --------------------------------------------------------

--
-- Struktur dari tabel `lomba`
--

DROP TABLE IF EXISTS `lomba`;
CREATE TABLE `lomba` (
  `lomba_id` int NOT NULL,
  `nama_lomba` varchar(150) NOT NULL,
  `penyelenggara` varchar(150) NOT NULL,
  `kategori` varchar(3) NOT NULL,
  `tingkat` varchar(15) NOT NULL,
  `tahun` smallint NOT NULL
) ;

--
-- Dumping data untuk tabel `lomba`
--

INSERT INTO `lomba` (`lomba_id`, `nama_lomba`, `penyelenggara`, `kategori`, `tingkat`, `tahun`) VALUES
(7, 'ASTRANAUTS 2026 Idea Track FIFGROUP', 'PT Astra International Tbk', 'BCC', 'nasional', 2026),
(8, 'IT Centrum Startup Hackathon 2025', 'IT Centrum, Fakultas Teknologi Industri, Universitas Islam Indonesia', 'BPC', 'kampus', 2025),
(9, 'Lomba Desain UI/UX Porsematik x Milad Informatika 2025', 'Jurusan Informatika, Universitas Islam Indonesia', 'BPC', 'kampus', 2025);

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengguna`
--

DROP TABLE IF EXISTS `pengguna`;
CREATE TABLE `pengguna` (
  `pengguna_id` int NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `kata_sandi_hash` varchar(255) NOT NULL,
  `peran` varchar(10) NOT NULL DEFAULT 'user',
  `status_akun` varchar(10) NOT NULL DEFAULT 'aktif',
  `dibuat_pada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ;

--
-- Dumping data untuk tabel `pengguna`
--

INSERT INTO `pengguna` (`pengguna_id`, `nama`, `email`, `kata_sandi_hash`, `peran`, `status_akun`, `dibuat_pada`) VALUES
(1, 'Admin KARSA', 'admin@karsa.test', '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'admin', 'aktif', '2026-11-01 08:00:00'),
(11, 'Intan Permata', 'intan@karsa.test', '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user', 'aktif', '2026-11-10 13:00:00'),
(12, 'Rafi Maulana', 'rafi@karsa.test', '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user', 'aktif', '2026-11-10 13:30:00'),
(13, 'Citra Anggraini', 'citra@karsa.test', '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user', 'aktif', '2026-11-11 14:00:00'),
(14, 'Hafiz Ramadhan', 'hafiz@karsa.test', '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user', 'aktif', '2026-11-12 15:00:00'),
(15, 'Wulan Sari', 'wulan@karsa.test', '$2y$10$PFEAFxAJGDD6jbjS.9Nq9Oe0Z8mXREjoNBcfR46SG8D65I6Zi/K7.', 'user', 'aktif', '2026-11-15 16:00:00'),
(16, 'Muhammad Lutfi Syarif', 'lutfi.astranauts@karsa.test', '$2y$10$fGeY5hf5g.uKyOYmCrEPye6IFt28YR3hY/sOe4e0njx1wZBeUn3rG', 'pemenang', 'aktif', '2026-12-13 02:36:54'),
(17, 'Perwakilan Tim Hackathon UII', 'hackathon.uii@karsa.test', '$2y$10$hSYjPGPBhMIuLN0ZTPZFCe0CSnMKaKyJgiC/cvNe6MZMJ3XRG1.WS', 'pemenang', 'aktif', '2026-12-14 09:22:20'),
(18, 'Perwakilan Tim Sumber Rejeki Makmur Jaya', 'sumber.rejeki@karsa.test', '$2y$10$tccF5ZkqoaFX6QnIWlDmNetvf3dDlAfHhMOVRf8ZVJUBnASYnEH9y', 'pemenang', 'aktif', '2026-12-14 09:22:20'),
(22, 'Muhammad Lutfi Syarif', 'shinbuyxd@gmail.com', '$2y$10$CceGlqWCU9JlxHzQZbF.UeQctt9AKshYO7CVTuT4q8qunPpCCv/g6', 'user', 'aktif', '2026-12-11 07:22:20');

-- --------------------------------------------------------

--
-- Struktur dari tabel `slot`
--

DROP TABLE IF EXISTS `slot`;
CREATE TABLE `slot` (
  `slot_id` int NOT NULL,
  `tanggal` date NOT NULL,
  `jam_mulai` time NOT NULL,
  `jam_selesai` time NOT NULL,
  `link_meeting` varchar(255) NOT NULL,
  `tim_id` int NOT NULL
) ;

--
-- Dumping data untuk tabel `slot`
--

INSERT INTO `slot` (`slot_id`, `tanggal`, `jam_mulai`, `jam_selesai`, `link_meeting`, `tim_id`) VALUES
(11, '2026-12-13', '19:00:00', '19:30:00', 'https://meet.google.com/xyz-uvwx-rst', 7);

-- --------------------------------------------------------

--
-- Struktur dari tabel `tim`
--

DROP TABLE IF EXISTS `tim`;
CREATE TABLE `tim` (
  `tim_id` int NOT NULL,
  `nama_tim` varchar(100) NOT NULL,
  `kampus` varchar(100) NOT NULL,
  `foto_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data untuk tabel `tim`
--

INSERT INTO `tim` (`tim_id`, `nama_tim`, `kampus`, `foto_url`) VALUES
(7, 'Yu Ai Ai', 'Universitas Islam Indonesia', '/images/katalog-1.jpg'),
(8, 'Hackathon UII', 'Universitas Islam Indonesia', '/images/katalog-2.jpg'),
(9, 'Sumber Rejeki Makmur Jaya', 'Universitas Islam Indonesia', '/images/katalog-3.jpg');

-- --------------------------------------------------------

--
-- Struktur dari tabel `topik`
--

DROP TABLE IF EXISTS `topik`;
CREATE TABLE `topik` (
  `topik_id` int NOT NULL,
  `nama_topik` varchar(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data untuk tabel `topik`
--

INSERT INTO `topik` (`topik_id`, `nama_topik`) VALUES
(2, 'Keuangan'),
(3, 'Presentasi'),
(5, 'Riset pasar'),
(1, 'Strategi dan ide'),
(4, 'Tanya jawab juri');

--
-- Indeks untuk tabel yang dibuang
--

--
-- Indeks untuk tabel `anggota_tim`
--
ALTER TABLE `anggota_tim`
  ADD PRIMARY KEY (`tim_id`,`pengguna_id`),
  ADD KEY `fk_anggota_tim_pengguna` (`pengguna_id`);

--
-- Indeks untuk tabel `karya`
--
ALTER TABLE `karya`
  ADD PRIMARY KEY (`karya_id`),
  ADD KEY `fk_karya_tim` (`tim_id`),
  ADD KEY `fk_karya_lomba` (`lomba_id`),
  ADD KEY `fk_karya_pengunggah` (`diunggah_oleh`),
  ADD KEY `fk_karya_pemverifikasi` (`diverifikasi_oleh`);

--
-- Indeks untuk tabel `konsultasi`
--
ALTER TABLE `konsultasi`
  ADD PRIMARY KEY (`konsultasi_id`),
  ADD UNIQUE KEY `uq_konsultasi_slot_aktif` (`slot_aktif`),
  ADD KEY `idx_konsultasi_slot` (`slot_id`),
  ADD KEY `fk_konsultasi_pengguna` (`pengguna_id`),
  ADD KEY `fk_konsultasi_topik` (`topik_id`);

--
-- Indeks untuk tabel `laporan`
--
ALTER TABLE `laporan`
  ADD PRIMARY KEY (`pengguna_id`,`karya_id`),
  ADD KEY `fk_laporan_karya` (`karya_id`);

--
-- Indeks untuk tabel `lomba`
--
ALTER TABLE `lomba`
  ADD PRIMARY KEY (`lomba_id`),
  ADD UNIQUE KEY `uq_lomba_nama_tahun` (`nama_lomba`,`tahun`);

--
-- Indeks untuk tabel `pengguna`
--
ALTER TABLE `pengguna`
  ADD PRIMARY KEY (`pengguna_id`),
  ADD UNIQUE KEY `uq_pengguna_email` (`email`);

--
-- Indeks untuk tabel `slot`
--
ALTER TABLE `slot`
  ADD PRIMARY KEY (`slot_id`),
  ADD UNIQUE KEY `uq_slot_tim_waktu` (`tim_id`,`tanggal`,`jam_mulai`);

--
-- Indeks untuk tabel `tim`
--
ALTER TABLE `tim`
  ADD PRIMARY KEY (`tim_id`);

--
-- Indeks untuk tabel `topik`
--
ALTER TABLE `topik`
  ADD PRIMARY KEY (`topik_id`),
  ADD UNIQUE KEY `uq_topik_nama` (`nama_topik`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `karya`
--
ALTER TABLE `karya`
  MODIFY `karya_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `konsultasi`
--
ALTER TABLE `konsultasi`
  MODIFY `konsultasi_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `lomba`
--
ALTER TABLE `lomba`
  MODIFY `lomba_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `pengguna`
--
ALTER TABLE `pengguna`
  MODIFY `pengguna_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `slot`
--
ALTER TABLE `slot`
  MODIFY `slot_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `tim`
--
ALTER TABLE `tim`
  MODIFY `tim_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT untuk tabel `topik`
--
ALTER TABLE `topik`
  MODIFY `topik_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `anggota_tim`
--
ALTER TABLE `anggota_tim`
  ADD CONSTRAINT `fk_anggota_tim_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`pengguna_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_anggota_tim_tim` FOREIGN KEY (`tim_id`) REFERENCES `tim` (`tim_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `karya`
--
ALTER TABLE `karya`
  ADD CONSTRAINT `fk_karya_lomba` FOREIGN KEY (`lomba_id`) REFERENCES `lomba` (`lomba_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_karya_pemverifikasi` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `pengguna` (`pengguna_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_karya_pengunggah` FOREIGN KEY (`diunggah_oleh`) REFERENCES `pengguna` (`pengguna_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_karya_tim` FOREIGN KEY (`tim_id`) REFERENCES `tim` (`tim_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `konsultasi`
--
ALTER TABLE `konsultasi`
  ADD CONSTRAINT `fk_konsultasi_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`pengguna_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_konsultasi_slot` FOREIGN KEY (`slot_id`) REFERENCES `slot` (`slot_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_konsultasi_topik` FOREIGN KEY (`topik_id`) REFERENCES `topik` (`topik_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `laporan`
--
ALTER TABLE `laporan`
  ADD CONSTRAINT `fk_laporan_karya` FOREIGN KEY (`karya_id`) REFERENCES `karya` (`karya_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_laporan_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`pengguna_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `slot`
--
ALTER TABLE `slot`
  ADD CONSTRAINT `fk_slot_tim` FOREIGN KEY (`tim_id`) REFERENCES `tim` (`tim_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

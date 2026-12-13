-- KARSA: Katalog Arsip Referensi Sharing Antar Juara
-- 01_skema.sql: skema relasional (MySQL 8.0.16 ke atas, agar CHECK ditegakkan)
-- Dijalankan dari basis data kosong. Urutan CREATE: induk lebih dulu.

CREATE DATABASE IF NOT EXISTS karsa DEFAULT CHARACTER SET utf8mb4;
USE karsa;

-- 1. pengguna (entitas kuat; role disimpan sebagai kolom peran)
CREATE TABLE pengguna (
  pengguna_id     INT          NOT NULL AUTO_INCREMENT,
  nama            VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL,
  kata_sandi_hash VARCHAR(255) NOT NULL,
  peran           VARCHAR(10)  NOT NULL DEFAULT 'user',
  status_akun     VARCHAR(10)  NOT NULL DEFAULT 'aktif',
  dibuat_pada     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (pengguna_id),
  UNIQUE KEY uq_pengguna_email (email),
  CONSTRAINT chk_pengguna_peran  CHECK (peran IN ('user', 'pemenang', 'admin')),
  CONSTRAINT chk_pengguna_status CHECK (status_akun IN ('aktif', 'nonaktif'))
) ENGINE=InnoDB;

-- 2. tim (pemenang bisa individu atau kelompok; individu = tim beranggota satu)
CREATE TABLE tim (
  tim_id   INT          NOT NULL AUTO_INCREMENT,
  nama_tim VARCHAR(100) NOT NULL,
  kampus   VARCHAR(100) NOT NULL,
  foto_url VARCHAR(255) NULL,
  PRIMARY KEY (tim_id)
) ENGINE=InnoDB;

-- 3. lomba (satu baris per edisi lomba)
CREATE TABLE lomba (
  lomba_id      INT          NOT NULL AUTO_INCREMENT,
  nama_lomba    VARCHAR(150) NOT NULL,
  penyelenggara VARCHAR(150) NOT NULL,
  kategori      VARCHAR(3)   NOT NULL,
  tingkat       VARCHAR(15)  NOT NULL,
  tahun         SMALLINT     NOT NULL,
  PRIMARY KEY (lomba_id),
  UNIQUE KEY uq_lomba_nama_tahun (nama_lomba, tahun),
  CONSTRAINT chk_lomba_kategori CHECK (kategori IN ('BCC', 'BPC')),
  CONSTRAINT chk_lomba_tingkat  CHECK (tingkat IN ('kampus', 'nasional', 'internasional')),
  CONSTRAINT chk_lomba_tahun    CHECK (tahun BETWEEN 2000 AND 2100)
) ENGINE=InnoDB;

-- 4. topik (daftar topik konsultasi yang bisa dipilih)
CREATE TABLE topik (
  topik_id   INT         NOT NULL AUTO_INCREMENT,
  nama_topik VARCHAR(60) NOT NULL,
  PRIMARY KEY (topik_id),
  UNIQUE KEY uq_topik_nama (nama_topik)
) ENGINE=InnoDB;

-- 5. anggota_tim (jembatan M:N pengguna dan tim; atribut relasi: peran_dalam_tim)
CREATE TABLE anggota_tim (
  tim_id          INT         NOT NULL,
  pengguna_id     INT         NOT NULL,
  peran_dalam_tim VARCHAR(10) NOT NULL DEFAULT 'anggota',
  PRIMARY KEY (tim_id, pengguna_id),
  CONSTRAINT chk_anggota_tim_peran CHECK (peran_dalam_tim IN ('ketua', 'anggota')),
  CONSTRAINT fk_anggota_tim_tim
    FOREIGN KEY (tim_id) REFERENCES tim (tim_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_anggota_tim_pengguna
    FOREIGN KEY (pengguna_id) REFERENCES pengguna (pengguna_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 6. karya
CREATE TABLE karya (
  karya_id            INT          NOT NULL AUTO_INCREMENT,
  judul               VARCHAR(200) NOT NULL,
  peringkat           VARCHAR(15)  NOT NULL,
  ringkasan           TEXT         NOT NULL,
  analisis_kemenangan TEXT         NOT NULL,
  file_bukti          VARCHAR(255) NOT NULL,
  file_cuplikan       VARCHAR(255) NULL,
  link_pengumuman     VARCHAR(255) NULL,
  izin_publikasi      TINYINT(1)   NOT NULL,
  status              VARCHAR(10)  NOT NULL DEFAULT 'menunggu',
  alasan_penolakan    TEXT         NULL,
  tim_id              INT          NOT NULL,
  lomba_id            INT          NOT NULL,
  diunggah_oleh       INT          NOT NULL,
  diverifikasi_oleh   INT          NULL,
  diunggah_pada       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diverifikasi_pada   DATETIME     NULL,
  PRIMARY KEY (karya_id),
  CONSTRAINT chk_karya_peringkat CHECK (peringkat IN ('Juara 1', 'Juara 2', 'Juara 3', 'Best Finalist', 'Harapan')),
  CONSTRAINT chk_karya_izin      CHECK (izin_publikasi = 1),
  CONSTRAINT chk_karya_status    CHECK (status IN ('menunggu', 'disetujui', 'ditolak', 'dihapus')),
  CONSTRAINT chk_karya_alasan    CHECK (status <> 'ditolak' OR alasan_penolakan IS NOT NULL),
  CONSTRAINT fk_karya_tim
    FOREIGN KEY (tim_id) REFERENCES tim (tim_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_karya_lomba
    FOREIGN KEY (lomba_id) REFERENCES lomba (lomba_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_karya_pengunggah
    FOREIGN KEY (diunggah_oleh) REFERENCES pengguna (pengguna_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_karya_pemverifikasi
    FOREIGN KEY (diverifikasi_oleh) REFERENCES pengguna (pengguna_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 7. slot (waktu konsultasi yang dibuka sebuah tim)
CREATE TABLE slot (
  slot_id      INT          NOT NULL AUTO_INCREMENT,
  tanggal      DATE         NOT NULL,
  jam_mulai    TIME         NOT NULL,
  jam_selesai  TIME         NOT NULL,
  link_meeting VARCHAR(255) NOT NULL,
  tim_id       INT          NOT NULL,
  PRIMARY KEY (slot_id),
  UNIQUE KEY uq_slot_tim_waktu (tim_id, tanggal, jam_mulai),
  CONSTRAINT chk_slot_jam CHECK (jam_selesai > jam_mulai),
  CONSTRAINT fk_slot_tim
    FOREIGN KEY (tim_id) REFERENCES tim (tim_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 8. konsultasi (booking). Satu slot paling banyak satu booking AKTIF (status 'terjadwal'),
--    ditegakkan lewat kolom bantu slot_aktif. Booking yang dibatalkan tetap tersimpan sebagai riwayat,
--    dan slot itu bisa dipesan ulang dengan baris baru.
CREATE TABLE konsultasi (
  konsultasi_id INT         NOT NULL AUTO_INCREMENT,
  pertanyaan    TEXT        NULL,
  status        VARCHAR(10) NOT NULL DEFAULT 'terjadwal',
  dibuat_pada   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  pengguna_id   INT         NOT NULL,
  slot_id       INT         NOT NULL,
  topik_id      INT         NOT NULL,
  -- Siapa yang membatalkan ('user' atau 'pemenang'); NULL selama sesi belum dibatalkan.
  dibatalkan_oleh VARCHAR(10) NULL,
  -- Alasan pembatalan: wajib bila dibatalkan pemenang, boleh kosong bila dibatalkan user.
  alasan_batal  TEXT        NULL,
  -- Berisi slot_id selama booking terjadwal, NULL setelah dibatalkan. UNIQUE mengabaikan NULL,
  -- jadi banyak baris dibatalkan boleh merujuk slot yang sama, tapi hanya satu yang terjadwal.
  slot_aktif    INT GENERATED ALWAYS AS (IF(status = 'terjadwal', slot_id, NULL)) VIRTUAL,
  PRIMARY KEY (konsultasi_id),
  UNIQUE KEY uq_konsultasi_slot_aktif (slot_aktif),
  KEY idx_konsultasi_slot (slot_id),
  CONSTRAINT chk_konsultasi_status CHECK (status IN ('terjadwal', 'dibatalkan')),
  CONSTRAINT chk_konsultasi_pembatal CHECK (dibatalkan_oleh IS NULL OR dibatalkan_oleh IN ('user', 'pemenang')),
  -- Sesi yang masih terjadwal tidak boleh punya pembatal. (Kebalikannya tidak dipaksa: baris dibatalkan
  -- di 02_data.sql dibuat sebelum kolom ini ada, jadi pembatalnya NULL.)
  CONSTRAINT chk_konsultasi_pembatal_status CHECK (dibatalkan_oleh IS NULL OR status = 'dibatalkan'),
  CONSTRAINT chk_konsultasi_alasan_pemenang CHECK (dibatalkan_oleh IS NULL OR dibatalkan_oleh <> 'pemenang' OR alasan_batal IS NOT NULL),
  CONSTRAINT fk_konsultasi_pengguna
    FOREIGN KEY (pengguna_id) REFERENCES pengguna (pengguna_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_konsultasi_slot
    FOREIGN KEY (slot_id) REFERENCES slot (slot_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_konsultasi_topik
    FOREIGN KEY (topik_id) REFERENCES topik (topik_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 9. laporan (jembatan M:N pengguna dan karya; PK gabungan = satu laporan per akun per karya)
CREATE TABLE laporan (
  pengguna_id INT          NOT NULL,
  karya_id    INT          NOT NULL,
  alasan      VARCHAR(255) NOT NULL,
  status      VARCHAR(10)  NOT NULL DEFAULT 'menunggu',
  keputusan   VARCHAR(10)  NULL,
  dibuat_pada DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (pengguna_id, karya_id),
  CONSTRAINT chk_laporan_status    CHECK (status IN ('menunggu', 'selesai')),
  CONSTRAINT chk_laporan_keputusan CHECK (keputusan IS NULL OR keputusan IN ('hapus', 'abaikan')),
  CONSTRAINT chk_laporan_selesai   CHECK (
    (status = 'menunggu' AND keputusan IS NULL) OR (status = 'selesai' AND keputusan IS NOT NULL)
  ),
  CONSTRAINT fk_laporan_pengguna
    FOREIGN KEY (pengguna_id) REFERENCES pengguna (pengguna_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_laporan_karya
    FOREIGN KEY (karya_id) REFERENCES karya (karya_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

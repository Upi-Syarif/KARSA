-- ============================================================
-- KARSA (Katalog Arsip Referensi Sharing Antar Juara)
-- Skema database dari ERD KARSA (PABW P19)
-- Dibuat untuk MySQL / MariaDB (XAMPP, phpMyAdmin)
-- ============================================================

CREATE DATABASE IF NOT EXISTS karsa
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE karsa;

-- Tabel induk dibuat lebih dulu supaya foreign key bisa merujuknya.

CREATE TABLE lomba (
  id_lomba      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_lomba    VARCHAR(150) NOT NULL,
  jenis         ENUM('BPC','BCC') NOT NULL,
  tahun         SMALLINT UNSIGNED NOT NULL,
  penyelenggara VARCHAR(150) NOT NULL,
  PRIMARY KEY (id_lomba)
) ENGINE=InnoDB;

CREATE TABLE pengguna (
  id_pengguna   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user','pemenang','admin') NOT NULL DEFAULT 'user',
  status_akun   ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  dibuat_pada   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pengguna),
  UNIQUE KEY uq_pengguna_email (email)
) ENGINE=InnoDB;

CREATE TABLE topik (
  id_topik   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_topik VARCHAR(100) NOT NULL,
  PRIMARY KEY (id_topik),
  UNIQUE KEY uq_topik_nama (nama_topik)
) ENGINE=InnoDB;

CREATE TABLE karya (
  id_karya            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_lomba            INT UNSIGNED NOT NULL,
  id_pemenang         INT UNSIGNED NOT NULL,
  id_verifikator      INT UNSIGNED NULL,
  judul               VARCHAR(200) NOT NULL,
  nama_tim            VARCHAR(150) NOT NULL,
  juara_ke            TINYINT UNSIGNED NOT NULL,
  ringkasan           TEXT NOT NULL,
  analisis_kemenangan TEXT NOT NULL,
  profil_tim          TEXT NOT NULL,
  berkas_cuplikan     VARCHAR(255) NOT NULL,
  berkas_bukti_juara  VARCHAR(255) NOT NULL,
  izin_publikasi      TINYINT(1) NOT NULL DEFAULT 0,
  status              ENUM('menunggu','disetujui','ditolak') NOT NULL DEFAULT 'menunggu',
  alasan_penolakan    TEXT NULL,
  dikirim_pada        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diverifikasi_pada   DATETIME NULL,
  PRIMARY KEY (id_karya),
  KEY idx_karya_lomba (id_lomba),
  KEY idx_karya_pemenang (id_pemenang),
  KEY idx_karya_verifikator (id_verifikator),
  CONSTRAINT fk_karya_lomba
    FOREIGN KEY (id_lomba) REFERENCES lomba (id_lomba),
  CONSTRAINT fk_karya_pemenang
    FOREIGN KEY (id_pemenang) REFERENCES pengguna (id_pengguna),
  CONSTRAINT fk_karya_verifikator
    FOREIGN KEY (id_verifikator) REFERENCES pengguna (id_pengguna)
) ENGINE=InnoDB;

CREATE TABLE slot (
  id_slot      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_karya     INT UNSIGNED NOT NULL,
  mulai        DATETIME NOT NULL,
  selesai      DATETIME NOT NULL,
  link_meeting VARCHAR(255) NOT NULL,
  PRIMARY KEY (id_slot),
  KEY idx_slot_karya (id_karya),
  CONSTRAINT fk_slot_karya
    FOREIGN KEY (id_karya) REFERENCES karya (id_karya)
) ENGINE=InnoDB;

CREATE TABLE booking (
  id_booking       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_slot          INT UNSIGNED NOT NULL,
  id_peserta       INT UNSIGNED NOT NULL,
  id_topik         INT UNSIGNED NOT NULL,
  pertanyaan_utama TEXT NULL,
  dibuat_pada      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_booking),
  UNIQUE KEY uq_booking_slot (id_slot),   -- satu slot hanya bisa dipesan satu kali
  KEY idx_booking_peserta (id_peserta),
  KEY idx_booking_topik (id_topik),
  CONSTRAINT fk_booking_slot
    FOREIGN KEY (id_slot) REFERENCES slot (id_slot),
  CONSTRAINT fk_booking_peserta
    FOREIGN KEY (id_peserta) REFERENCES pengguna (id_pengguna),
  CONSTRAINT fk_booking_topik
    FOREIGN KEY (id_topik) REFERENCES topik (id_topik)
) ENGINE=InnoDB;

<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// GET /pemenang/sesi.php (pemenang): semua sesi booking di jadwal tim sendiri.
// Berisi tanggal, jam, nama pemesan, topik, pertanyaan. Email pemesan TIDAK dikirim.
wajib_metode('GET');

[$pengguna, $tim] = wajib_pemenang_tim();

$stmt = db()->prepare(
    'SELECT k.konsultasi_id, k.status, k.pertanyaan, k.dibuat_pada, k.dibatalkan_oleh, k.alasan_batal,
            s.slot_id, s.tanggal, s.jam_mulai, s.jam_selesai, s.link_meeting,
            TIMESTAMP(s.tanggal, s.jam_mulai) <= NOW() AS sudah_mulai,
            TIMESTAMP(s.tanggal, s.jam_selesai) <= NOW() AS sudah_selesai,
            p.nama AS nama_pemesan, tp.nama_topik
     FROM konsultasi k
     JOIN slot s ON s.slot_id = k.slot_id
     JOIN pengguna p ON p.pengguna_id = k.pengguna_id
     JOIN topik tp ON tp.topik_id = k.topik_id
     WHERE s.tim_id = ?
       AND EXISTS (SELECT 1 FROM anggota_tim a WHERE a.tim_id = s.tim_id AND a.pengguna_id = ?)
     ORDER BY s.tanggal, s.jam_mulai, k.konsultasi_id'
);
$stmt->execute([$tim['tim_id'], $pengguna['pengguna_id']]);

$sesi = array_map(fn (array $b) => [
    'konsultasi_id' => (int) $b['konsultasi_id'],
    'status' => $b['status'],
    'pertanyaan' => $b['pertanyaan'],
    'dibuat_pada' => $b['dibuat_pada'],
    'dibatalkan_oleh' => $b['dibatalkan_oleh'],
    'alasan_batal' => $b['alasan_batal'],
    'slot_id' => (int) $b['slot_id'],
    'tanggal' => $b['tanggal'],
    'jam_mulai' => jam_pendek($b['jam_mulai']),
    'jam_selesai' => jam_pendek($b['jam_selesai']),
    'link_meeting' => $b['link_meeting'],
    'nama_pemesan' => $b['nama_pemesan'],
    'nama_topik' => $b['nama_topik'],
    'sudah_selesai' => (bool) (int) $b['sudah_selesai'],
    'bisa_dibatalkan' => $b['status'] === 'terjadwal' && !(int) $b['sudah_mulai'],
], $stmt->fetchAll());

kirim(200, ['sesi' => $sesi]);

<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// GET /pemenang/jadwal.php (pemenang): tim si pemenang dan semua jadwalnya beserta status
// (kosong / dipesan / sudah_lewat) dan pemesan aktif (nama, topik, pertanyaan; tanpa email).
wajib_metode('GET');

[$pengguna, $tim] = wajib_pemenang_tim();

$stmt = db()->prepare(
    SQL_JADWAL_TIM . '
    WHERE s.tim_id = ?
      AND EXISTS (SELECT 1 FROM anggota_tim a WHERE a.tim_id = s.tim_id AND a.pengguna_id = ?)
    ORDER BY s.tanggal, s.jam_mulai'
);
$stmt->execute([$tim['tim_id'], $pengguna['pengguna_id']]);

kirim(200, ['tim' => $tim, 'jadwal' => array_map('format_jadwal_tim', $stmt->fetchAll())]);

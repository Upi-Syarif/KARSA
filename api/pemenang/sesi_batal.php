<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /pemenang/sesi_batal.php (pemenang)  { konsultasi_id, alasan }: membatalkan sesi di jadwal tim sendiri.
// Alasan wajib (ditampilkan ke pemesan di Sesi Saya). Status menjadi 'dibatalkan', dibatalkan_oleh 'pemenang';
// riwayat tetap tersimpan dan jadwalnya bisa dipesan lagi.
wajib_metode('POST');

[$pengguna] = wajib_pemenang_tim();
$masukan = baca_json();
$id = id_body($masukan, 'konsultasi_id', 'Sesi tidak valid.');

$stmt = db()->prepare(
    'SELECT k.status, TIMESTAMP(s.tanggal, s.jam_mulai) <= NOW() AS sudah_mulai,
            EXISTS (SELECT 1 FROM anggota_tim a WHERE a.tim_id = s.tim_id AND a.pengguna_id = ?) AS milik
     FROM konsultasi k
     JOIN slot s ON s.slot_id = k.slot_id
     WHERE k.konsultasi_id = ?'
);
$stmt->execute([$pengguna['pengguna_id'], $id]);
$sesi = $stmt->fetch();

if ($sesi === false) {
    kirim(404, ['pesan' => 'Sesi tidak ditemukan.']);
}
if (!(int) $sesi['milik']) {
    kirim(403, ['pesan' => 'Sesi ini ada di jadwal tim lain.']);
}
if ($sesi['status'] !== 'terjadwal') {
    kirim(409, ['pesan' => 'Sesi ini sudah dibatalkan.']);
}
if ((int) $sesi['sudah_mulai']) {
    kirim(409, ['pesan' => 'Sesi yang sudah dimulai tidak bisa dibatalkan.']);
}

// Alasan dicek setelah kepemilikan, supaya sesi tim lain tetap dijawab 403.
$alasan = trim((string) ($masukan['alasan'] ?? ''));
if ($alasan === '') {
    kirim(422, ['pesan' => 'Tulis alasan pembatalan untuk pemesan.', 'galat' => ['alasan' => 'Alasan wajib diisi.']]);
}
if (mb_strlen($alasan) > 500) {
    kirim(422, ['pesan' => 'Alasan maksimal 500 karakter.', 'galat' => ['alasan' => 'Maksimal 500 karakter.']]);
}

$stmt = db()->prepare(
    "UPDATE konsultasi SET status = 'dibatalkan', dibatalkan_oleh = 'pemenang', alasan_batal = ?
     WHERE konsultasi_id = ? AND status = 'terjadwal'"
);
$stmt->execute([$alasan, $id]);

kirim(200, ['pesan' => 'Sesi dibatalkan.']);

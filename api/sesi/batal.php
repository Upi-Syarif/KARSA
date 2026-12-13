<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /sesi/batal.php (user)  { konsultasi_id, alasan? }: membatalkan sesi milik sendiri yang belum dimulai.
// Barisnya tetap ada (status 'dibatalkan', dibatalkan_oleh 'user') sebagai riwayat; alasan boleh kosong.
// Jadwalnya terbuka lagi untuk peserta lain.
wajib_metode('POST');

$pengguna = wajib_peran(['user']);
$masukan = baca_json();
$id = id_body($masukan, 'konsultasi_id', 'Sesi tidak valid.');
$alasan = trim((string) ($masukan['alasan'] ?? ''));
if (mb_strlen($alasan) > 500) {
    kirim(422, ['pesan' => 'Alasan maksimal 500 karakter.', 'galat' => ['alasan' => 'Maksimal 500 karakter.']]);
}

$stmt = db()->prepare(
    'SELECT k.status, k.pengguna_id, TIMESTAMP(s.tanggal, s.jam_mulai) <= NOW() AS sudah_mulai
     FROM konsultasi k
     JOIN slot s ON s.slot_id = k.slot_id
     WHERE k.konsultasi_id = ?'
);
$stmt->execute([$id]);
$sesi = $stmt->fetch();

// Sesi milik orang lain dijawab sama dengan sesi yang tidak ada.
if ($sesi === false || (int) $sesi['pengguna_id'] !== $pengguna['pengguna_id']) {
    kirim(404, ['pesan' => 'Sesi tidak ditemukan.']);
}
if ($sesi['status'] !== 'terjadwal') {
    kirim(409, ['pesan' => 'Sesi ini sudah dibatalkan.']);
}
if ((int) $sesi['sudah_mulai']) {
    kirim(409, ['pesan' => 'Sesi yang sudah dimulai tidak bisa dibatalkan.']);
}

$stmt = db()->prepare(
    "UPDATE konsultasi SET status = 'dibatalkan', dibatalkan_oleh = 'user', alasan_batal = ?
     WHERE konsultasi_id = ? AND pengguna_id = ? AND status = 'terjadwal'"
);
$stmt->execute([$alasan === '' ? null : $alasan, $id, $pengguna['pengguna_id']]);

kirim(200, ['pesan' => 'Sesi dibatalkan.']);

<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /laporan/kirim.php (user)  { karya_id, alasan }: satu laporan per akun per karya (PK laporan).
wajib_metode('POST');

$pengguna = wajib_peran(['user']);
$masukan = baca_json();
$karyaId = id_body($masukan, 'karya_id', 'Karya tidak valid.');
$alasan = trim((string) ($masukan['alasan'] ?? ''));

if (mb_strlen($alasan) < 10) {
    kirim(422, ['pesan' => 'Ceritakan alasannya minimal 10 karakter, ya.', 'galat' => ['alasan' => 'Minimal 10 karakter.']]);
}
if (mb_strlen($alasan) > 255) {
    kirim(422, ['pesan' => 'Alasan maksimal 255 karakter.', 'galat' => ['alasan' => 'Maksimal 255 karakter.']]);
}

$stmt = db()->prepare("SELECT EXISTS (SELECT 1 FROM karya WHERE karya_id = ? AND status = 'disetujui')");
$stmt->execute([$karyaId]);
if (!$stmt->fetchColumn()) {
    kirim(404, ['pesan' => 'Karya tidak ditemukan.']);
}

try {
    $stmt = db()->prepare('INSERT INTO laporan (pengguna_id, karya_id, alasan) VALUES (?, ?, ?)');
    $stmt->execute([$pengguna['pengguna_id'], $karyaId, $alasan]);
} catch (PDOException $e) {
    if (galat_duplikat($e)) {
        kirim(409, ['pesan' => 'Kamu sudah pernah melaporkan karya ini.']);
    }
    throw $e;
}

kirim(201, ['pesan' => 'Laporan diterima.']);

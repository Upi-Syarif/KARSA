<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// PUT /pemenang/jadwal_link.php?id=  { link_meeting }: ganti link meeting jadwal milik tim sendiri.
// Boleh kapan saja, termasuk jadwal yang sudah dipesan (pemesan langsung melihat link baru di Sesi Saya).
wajib_metode('PUT');

[$pengguna] = wajib_pemenang_tim();
$id = id_query('id');
slot_milik_pemenang($id, $pengguna['pengguna_id']);

$masukan = baca_json();
$link = trim((string) ($masukan['link_meeting'] ?? ''));
$galat = galat_link($link);
if ($galat !== null) {
    kirim(422, ['pesan' => $galat, 'galat' => ['link_meeting' => $galat]]);
}

$pdo = db();
$pdo->prepare('UPDATE slot SET link_meeting = ? WHERE slot_id = ?')->execute([$link, $id]);

kirim(200, ['jadwal' => ambil_jadwal_tim($id)]);

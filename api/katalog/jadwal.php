<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// GET /katalog/jadwal.php?tim_id= (publik): data halaman booking. Tim harus punya karya disetujui.
// Hanya jadwal kosong (belum dipesan aktif dan belum lewat), tanpa link meeting.
wajib_metode('GET');

$timId = id_query('tim_id');

$tim = tim_publik($timId);
if ($tim === null) {
    kirim(404, ['pesan' => 'Tim tidak ditemukan.']);
}

$stmt = db()->prepare(
    "SELECT karya_id, judul, peringkat FROM karya
     WHERE tim_id = ? AND status = 'disetujui'
     ORDER BY karya_id DESC"
);
$stmt->execute([$timId]);
$karya = array_map(fn (array $b) => [
    'karya_id' => (int) $b['karya_id'],
    'judul' => $b['judul'],
    'peringkat' => $b['peringkat'],
], $stmt->fetchAll());

$stmt = db()->prepare('SELECT topik_id, nama_topik FROM topik ORDER BY topik_id');
$stmt->execute();
$topik = array_map(fn (array $b) => [
    'topik_id' => (int) $b['topik_id'],
    'nama_topik' => $b['nama_topik'],
], $stmt->fetchAll());

kirim(200, [
    'tim' => $tim,
    'karya' => $karya,
    'jadwal' => jadwal_kosong_tim($timId),
    'topik' => $topik,
]);

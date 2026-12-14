<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /katalog/topik.php (publik): daftar topik konsultasi.
wajib_metode('GET');

$stmt = db()->prepare('SELECT topik_id, nama_topik FROM topik ORDER BY topik_id');
$stmt->execute();
$topik = array_map(fn (array $b) => [
    'topik_id' => (int) $b['topik_id'],
    'nama_topik' => $b['nama_topik'],
], $stmt->fetchAll());

kirim(200, ['topik' => $topik]);

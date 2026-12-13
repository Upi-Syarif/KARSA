<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// GET /katalog/daftar.php (publik): karya berstatus 'disetujui' beserta tim dan lombanya.
wajib_metode('GET');

$stmt = db()->prepare(
    "SELECT k.karya_id, k.judul, k.peringkat, k.ringkasan,
            t.tim_id, t.nama_tim, t.kampus, t.foto_url,
            l.lomba_id, l.nama_lomba, l.penyelenggara, l.kategori, l.tingkat, l.tahun
     FROM karya k
     JOIN tim t ON t.tim_id = k.tim_id
     JOIN lomba l ON l.lomba_id = k.lomba_id
     WHERE k.status = ?
     ORDER BY l.tahun DESC, k.karya_id DESC"
);
$stmt->execute(['disetujui']);

$karya = array_map(fn (array $b) => [
    'karya_id' => (int) $b['karya_id'],
    'judul' => $b['judul'],
    'peringkat' => $b['peringkat'],
    'ringkasan' => $b['ringkasan'],
    'tim' => format_tim($b),
    'lomba' => format_lomba($b),
], $stmt->fetchAll());

kirim(200, ['karya' => $karya]);

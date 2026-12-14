<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /admin/pemenang.php (admin): akun berperan pemenang + tim yang ditautkan lewat anggota_tim.
// Satu akun per tim; bila (dari data lama) tertaut ke lebih dari satu tim, diambil tim_id terkecil.
wajib_metode('GET');
wajib_peran(['admin']);

$stmt = db()->prepare(
    'SELECT p.pengguna_id, p.nama, p.email, p.status_akun, p.dibuat_pada,
            t.tim_id, t.nama_tim, t.kampus, t.foto_url
     FROM pengguna p
     LEFT JOIN tim t ON t.tim_id = (SELECT MIN(a.tim_id) FROM anggota_tim a WHERE a.pengguna_id = p.pengguna_id)
     WHERE p.peran = ?
     ORDER BY p.dibuat_pada DESC, p.pengguna_id DESC'
);
$stmt->execute(['pemenang']);

$akun = array_map(fn (array $b) => [
    'pengguna_id' => (int) $b['pengguna_id'],
    'nama' => $b['nama'],
    'email' => $b['email'],
    'status_akun' => $b['status_akun'],
    'dibuat_pada' => $b['dibuat_pada'],
    'tim' => $b['tim_id'] === null ? null : [
        'tim_id' => (int) $b['tim_id'],
        'nama_tim' => $b['nama_tim'],
        'kampus' => $b['kampus'],
        'foto_url' => $b['foto_url'],
    ],
], $stmt->fetchAll());

kirim(200, ['akun' => $akun]);

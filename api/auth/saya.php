<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /auth/saya.php  ->  { "pengguna": {...} | null }
// Dicek ulang ke database: akun yang dinonaktifkan setelah login langsung dianggap keluar.
// Untuk pengunjung tanpa session, database tetap di-ping (SELECT 1): kalau mati, jawabannya 503,
// jadi frontend langsung tahu ada gangguan sejak halaman dibuka (banner, halaman berperan).
wajib_metode('GET');

$pengguna = pengguna_aktif();
if ($pengguna === null) {
    db()->prepare('SELECT 1')->execute();
}

kirim(200, ['pengguna' => $pengguna]);

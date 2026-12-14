<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /auth/saya.php  ->  { "pengguna": {...} | null }
// Dicek ulang ke database: akun yang dinonaktifkan setelah login langsung dianggap keluar.
wajib_metode('GET');

kirim(200, ['pengguna' => pengguna_aktif()]);

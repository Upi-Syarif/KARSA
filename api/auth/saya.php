<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /auth/saya.php  ->  { "pengguna": {...} | null }
wajib_metode('GET');

kirim(200, ['pengguna' => pengguna_login()]);

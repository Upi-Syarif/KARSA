<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// POST /auth/keluar.php
wajib_metode('POST');

$_SESSION = [];

$p = session_get_cookie_params();
setcookie(session_name(), '', [
    'expires' => time() - 3600,
    'path' => $p['path'],
    'domain' => $p['domain'],
    'secure' => $p['secure'],
    'httponly' => $p['httponly'],
    'samesite' => $p['samesite'],
]);

session_destroy();

kirim(200, ['pesan' => 'Kamu sudah keluar.']);

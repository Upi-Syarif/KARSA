<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /admin/cek.php: contoh endpoint khusus admin (401 belum login, 403 bukan admin).
wajib_metode('GET');

$admin = wajib_peran(['admin']);

kirim(200, ['pesan' => 'Akses admin diterima.', 'pengguna' => $admin]);

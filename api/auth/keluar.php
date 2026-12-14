<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// POST /auth/keluar.php
wajib_metode('POST');

akhiri_sesi();

kirim(200, ['pesan' => 'Kamu sudah keluar.']);

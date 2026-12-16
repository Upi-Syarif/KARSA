<?php

declare(strict_types=1);

// GET /status.php (publik): kesehatan layanan, tanpa data sensitif. Selalu 200 supaya mudah dibaca monitor;
// keadaan database ada di field "db". Tidak memakai session (ringan, tidak membuat cookie).
require_once __DIR__ . '/lib/koneksi.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$db = 'ok';
try {
    db()->prepare('SELECT 1')->execute();
} catch (Throwable $e) {
    $db = 'mati';
}

http_response_code(200);
echo json_encode(['api' => 'ok', 'db' => $db]);

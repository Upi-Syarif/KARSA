<?php

declare(strict_types=1);

/**
 * Koneksi PDO ke MySQL. Dibuat sekali per request, lalu dipakai ulang.
 * Detail koneksi diambil dari environment variable (diisi docker-compose.yml).
 */
function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('DB_HOST') ?: 'db';
    $nama = getenv('DB_NAME') ?: 'karsa';
    $dsn = "mysql:host={$host};dbname={$nama};charset=utf8mb4";

    $pdo = new PDO($dsn, getenv('DB_USER') ?: '', getenv('DB_PASS') ?: '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}

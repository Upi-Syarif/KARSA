<?php

declare(strict_types=1);

/**
 * Database tidak bisa dihubungi (mati, sedang start, atau koneksi terputus). Dijawab 503 oleh
 * handler di bantuan.php tanpa membocorkan detail PDO, nama host, atau kata sandi.
 */
final class LayananDataMati extends RuntimeException
{
}

/** Kode galat MySQL yang berarti layanan data tidak tersedia (bukan kesalahan query). */
const KODE_DB_MATI = [1040, 1045, 1049, 1053, 2002, 2003, 2005, 2006, 2013];

/** true bila PDOException ini berarti database tidak tersedia. */
function galat_db_mati(PDOException $e): bool
{
    return in_array((int) ($e->errorInfo[1] ?? 0), KODE_DB_MATI, true);
}

/**
 * Koneksi PDO ke MySQL. Dibuat sekali per request, lalu dipakai ulang.
 * Detail koneksi diambil dari environment variable (diisi docker-compose.yml).
 * Gagal terhubung -> LayananDataMati (pesan aslinya hanya dicatat di log server).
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

    try {
        $baru = new PDO($dsn, getenv('DB_USER') ?: '', getenv('DB_PASS') ?: '', [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            // Jangan menunggu lama kalau database hang: 3 detik lalu anggap tidak tersedia.
            PDO::ATTR_TIMEOUT => 3,
        ]);
        // NOW() dan DEFAULT CURRENT_TIMESTAMP memakai WIB, sama dengan tanggal/jam slot.
        $baru->prepare("SET time_zone = '+07:00'")->execute();
    } catch (PDOException $e) {
        error_log('[KARSA API] koneksi database gagal: ' . $e->getMessage());
        throw new LayananDataMati('Database tidak tersedia.', 0, $e);
    }

    $pdo = $baru;
    return $pdo;
}

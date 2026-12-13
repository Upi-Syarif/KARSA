<?php

declare(strict_types=1);

require_once __DIR__ . '/koneksi.php';

// Semua jadwal KARSA dalam WIB. Container berjalan di UTC, jadi zona waktu PHP diset di sini
// (dan zona waktu session MySQL di koneksi.php) supaya cek "sudah lewat" tidak meleset 7 jam.
date_default_timezone_set('Asia/Jakarta');

/*
 * Dipanggil di awal setiap endpoint: menyalakan session, memasang header JSON,
 * dan menyediakan fungsi bantu untuk membaca request dan membalas response.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// Galat tak terduga (misalnya database mati) tidak boleh membocorkan detail ke klien.
set_exception_handler(function (Throwable $e): void {
    error_log('[KARSA API] ' . $e->getMessage());
    if (!headers_sent()) {
        http_response_code(500);
    }
    echo json_encode(['pesan' => 'Terjadi kesalahan di server. Coba lagi sebentar lagi.'], JSON_UNESCAPED_UNICODE);
});

session_name('KARSASESSID');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

/** Kirim response JSON dengan status HTTP tertentu, lalu hentikan skrip. */
function kirim(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Tolak request yang metodenya bukan $metode (405). */
function wajib_metode(string $metode): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $metode) {
        header('Allow: ' . $metode);
        kirim(405, ['pesan' => "Metode tidak diizinkan. Gunakan {$metode}."]);
    }
}

/**
 * Baca body JSON. Selain Content-Type application/json ditolak (415); ini juga menutup
 * celah CSRF dari form HTML biasa, yang tidak bisa mengirim application/json.
 */
function baca_json(): array
{
    $jenis = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($jenis, 'application/json') !== 0) {
        kirim(415, ['pesan' => 'Content-Type harus application/json.']);
    }

    $data = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($data)) {
        kirim(400, ['pesan' => 'Body JSON tidak valid.']);
    }
    return $data;
}

/** Data pengguna yang sedang login (dari session), atau null. Tidak pernah berisi hash sandi. */
function pengguna_login(): ?array
{
    if (empty($_SESSION['pengguna_id'])) {
        return null;
    }
    return [
        'pengguna_id' => (int) $_SESSION['pengguna_id'],
        'nama' => (string) $_SESSION['nama'],
        'email' => (string) $_SESSION['email'],
        'peran' => (string) $_SESSION['peran'],
    ];
}

/** Wajib login (401) dengan salah satu peran di $peran (403). Mengembalikan pengguna. */
function wajib_peran(array $peran): array
{
    $pengguna = pengguna_login();
    if ($pengguna === null) {
        kirim(401, ['pesan' => 'Kamu perlu masuk dulu.']);
    }
    if (!in_array($pengguna['peran'], $peran, true)) {
        kirim(403, ['pesan' => 'Akunmu tidak punya akses ke fitur ini.']);
    }
    return $pengguna;
}

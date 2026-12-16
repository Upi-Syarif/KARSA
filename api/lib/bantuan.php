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

// Galat tak terduga tidak boleh membocorkan detail ke klien (pesan PDO, nama host, kata sandi).
// Database tidak tersedia -> 503 + kode, supaya frontend bisa menampilkan "layanan tidak tersedia".
set_exception_handler(function (Throwable $e): void {
    error_log('[KARSA API] ' . $e->getMessage());
    $dbMati = $e instanceof LayananDataMati || ($e instanceof PDOException && galat_db_mati($e));
    if (!headers_sent()) {
        http_response_code($dbMati ? 503 : 500);
        if ($dbMati) {
            header('Retry-After: 30');
        }
    }
    echo json_encode(
        $dbMati
            ? ['pesan' => 'Layanan data sedang tidak tersedia. Coba lagi nanti.', 'kode' => 'layanan_tidak_tersedia']
            : ['pesan' => 'Terjadi kesalahan di server. Coba lagi sebentar lagi.'],
        JSON_UNESCAPED_UNICODE
    );
});

/**
 * Apakah klien memakai HTTPS. Lewat Cloudflare Tunnel, Apache hanya menerima HTTP dari nginx,
 * jadi skema asli dibaca dari X-Forwarded-Proto (diteruskan nginx) atau CF-Visitor (dari Cloudflare).
 * Header palsu hanya bisa membuat cookie LEBIH ketat (Secure), tidak pernah melonggarkannya.
 */
function permintaan_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    $proto = strtolower(trim(explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''))[0]));
    if ($proto === 'https') {
        return true;
    }
    $visitor = json_decode((string) ($_SERVER['HTTP_CF_VISITOR'] ?? ''), true);
    return is_array($visitor) && ($visitor['scheme'] ?? '') === 'https';
}

session_name('KARSASESSID');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    // Secure di HTTPS (karsauii.my.id); tanpa Secure di http://localhost supaya pengembangan tetap jalan.
    'secure' => permintaan_https(),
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

/** Kosongkan session dan hapus cookie-nya (logout, atau akun tidak boleh lagi memakai session ini). */
function akhiri_sesi(): void
{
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
}

/**
 * Pengguna login yang dicek ulang ke database. Akun yang sudah dihapus atau dinonaktifkan setelah
 * login dianggap tidak login: session-nya diakhiri dan hasilnya null. Data nama/peran diambil dari database.
 */
function pengguna_aktif(): ?array
{
    $sesi = pengguna_login();
    if ($sesi === null) {
        return null;
    }
    $stmt = db()->prepare('SELECT nama, email, peran, status_akun FROM pengguna WHERE pengguna_id = ?');
    $stmt->execute([$sesi['pengguna_id']]);
    $baris = $stmt->fetch();
    if ($baris === false || $baris['status_akun'] !== 'aktif') {
        akhiri_sesi();
        return null;
    }
    return [
        'pengguna_id' => $sesi['pengguna_id'],
        'nama' => $baris['nama'],
        'email' => $baris['email'],
        'peran' => $baris['peran'],
    ];
}

/**
 * Wajib login dengan akun yang masih aktif (401) dan salah satu peran di $peran (403).
 * Status akun dicek ulang ke database di setiap permintaan. Mengembalikan pengguna.
 */
function wajib_peran(array $peran): array
{
    $pengguna = pengguna_aktif();
    if ($pengguna === null) {
        kirim(401, ['pesan' => 'Kamu perlu masuk dulu.']);
    }
    if (!in_array($pengguna['peran'], $peran, true)) {
        kirim(403, ['pesan' => 'Akunmu tidak punya akses ke fitur ini.']);
    }
    return $pengguna;
}

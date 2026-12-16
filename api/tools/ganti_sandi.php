<?php

declare(strict_types=1);

/*
 * Ganti kata sandi satu akun dari terminal (khusus CLI, tidak bisa dibuka lewat web).
 *
 *   docker compose exec api php tools/ganti_sandi.php <email>
 *
 * Kata sandi diminta dua kali tanpa ditampilkan di layar, minimal 10 karakter (maksimal 72 byte,
 * batas bcrypt), lalu disimpan sebagai password_hash. Tidak ada kata sandi yang dicetak atau dicatat.
 * Login yang sedang berjalan tidak diputus; akun itu tinggal masuk ulang dengan sandi baru.
 */

// Lapisan pertama: tolak semua selain CLI (Apache dan nginx juga memblokir folder tools/).
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../lib/koneksi.php';

function gagal(string $pesan, int $kode = 1): never
{
    fwrite(STDERR, $pesan . "\n");
    exit($kode);
}

/**
 * Baca satu baris tanpa menampilkan ketikan. Echo terminal dimatikan SEBELUM prompt dicetak,
 * supaya ketikan yang masuk tepat setelah prompt muncul pun tidak sempat tampil.
 */
function baca_tersembunyi(string $prompt): string
{
    shell_exec('stty -echo 2>/dev/null');
    fwrite(STDOUT, $prompt);
    $baris = fgets(STDIN);
    shell_exec('stty echo 2>/dev/null');
    fwrite(STDOUT, "\n");
    if ($baris === false) {
        gagal('Input terhenti.');
    }
    return rtrim($baris, "\r\n");
}

// Pastikan echo terminal selalu dinyalakan lagi walau skrip berhenti di tengah.
register_shutdown_function(fn () => shell_exec('stty echo 2>/dev/null'));

$email = strtolower(trim((string) ($argv[1] ?? '')));
if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    gagal('Pemakaian: docker compose exec api php tools/ganti_sandi.php <email>', 2);
}
if (!stream_isatty(STDIN)) {
    gagal('Jalankan di terminal interaktif supaya kata sandi tidak tampil (jangan lewat pipe).', 2);
}

$stmt = db()->prepare('SELECT pengguna_id, nama, peran, status_akun FROM pengguna WHERE email = ?');
$stmt->execute([$email]);
$akun = $stmt->fetch();
if ($akun === false) {
    gagal("Akun dengan email {$email} tidak ditemukan.");
}
fwrite(STDOUT, "Akun: {$akun['nama']} ({$akun['peran']}, {$akun['status_akun']})\n");

$sandi = baca_tersembunyi('Kata sandi baru (min. 10 karakter): ');
if (mb_strlen($sandi) < 10) {
    gagal('Kata sandi minimal 10 karakter. Tidak ada yang diubah.');
}
if (strlen($sandi) > 72) {
    gagal('Kata sandi maksimal 72 byte (batas bcrypt). Tidak ada yang diubah.');
}
$ulang = baca_tersembunyi('Ulangi kata sandi baru: ');
if (!hash_equals($sandi, $ulang)) {
    gagal('Kedua kata sandi tidak sama. Tidak ada yang diubah.');
}

$stmt = db()->prepare('UPDATE pengguna SET kata_sandi_hash = ? WHERE pengguna_id = ?');
$stmt->execute([password_hash($sandi, PASSWORD_DEFAULT), $akun['pengguna_id']]);
fwrite(STDOUT, "Kata sandi {$email} sudah diganti.\n");

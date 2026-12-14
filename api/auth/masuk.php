<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// POST /auth/masuk.php  { email, kata_sandi }
wajib_metode('POST');

const BATAS_GAGAL = 5;
const JENDELA_DETIK = 300; // 5 menit

$sekarang = time();
// Percobaan gagal disimpan per session; yang lebih tua dari 5 menit dibuang.
$gagal = array_values(array_filter(
    $_SESSION['gagal_masuk'] ?? [],
    fn ($waktu) => is_int($waktu) && $waktu > $sekarang - JENDELA_DETIK
));
$_SESSION['gagal_masuk'] = $gagal;

if (count($gagal) >= BATAS_GAGAL) {
    $tunggu = max(1, $gagal[0] + JENDELA_DETIK - $sekarang);
    header('Retry-After: ' . $tunggu);
    kirim(429, ['pesan' => 'Terlalu banyak percobaan masuk yang gagal. Coba lagi dalam ' . (int) ceil($tunggu / 60) . ' menit.']);
}

$masukan = baca_json();
$email = strtolower(trim((string) ($masukan['email'] ?? '')));
$sandi = (string) ($masukan['kata_sandi'] ?? '');

$galat = [];
if ($email === '') {
    $galat['email'] = 'Email wajib diisi.';
} elseif (mb_strlen($email) > 150 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    $galat['email'] = 'Format email belum benar.';
}
if ($sandi === '') {
    $galat['kata_sandi'] = 'Kata sandi wajib diisi.';
}
if ($galat) {
    kirim(422, ['pesan' => 'Periksa lagi email dan kata sandi.', 'galat' => $galat]);
}

$stmt = db()->prepare(
    'SELECT pengguna_id, nama, email, kata_sandi_hash, peran, status_akun FROM pengguna WHERE email = ? LIMIT 1'
);
$stmt->execute([$email]);
$baris = $stmt->fetch();

if ($baris !== false) {
    $cocok = password_verify($sandi, $baris['kata_sandi_hash']);
} else {
    // Email tidak ada: tetap lakukan satu perhitungan bcrypt supaya waktu respons
    // tidak membocorkan email mana yang terdaftar.
    password_hash($sandi, PASSWORD_DEFAULT);
    $cocok = false;
}

// Akun nonaktif dijawab sama persis dengan sandi salah (dan dihitung sebagai percobaan gagal),
// supaya respons tidak membocorkan bahwa akun itu ada tapi diblokir.
if (!$cocok || $baris['status_akun'] !== 'aktif') {
    $gagal[] = $sekarang;
    $_SESSION['gagal_masuk'] = $gagal;
    kirim(401, ['pesan' => 'Email atau kata sandi salah.']);
}

// ID session baru setelah login mencegah session fixation.
session_regenerate_id(true);
unset($_SESSION['gagal_masuk']);

$pengguna = [
    'pengguna_id' => (int) $baris['pengguna_id'],
    'nama' => $baris['nama'],
    'email' => $baris['email'],
    'peran' => $baris['peran'],
];
$_SESSION['pengguna_id'] = $pengguna['pengguna_id'];
$_SESSION['nama'] = $pengguna['nama'];
$_SESSION['email'] = $pengguna['email'];
$_SESSION['peran'] = $pengguna['peran'];

kirim(200, ['pengguna' => $pengguna]);

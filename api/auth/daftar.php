<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// POST /auth/daftar.php  { nama, email, kata_sandi }
// Pendaftaran mandiri selalu menjadi peran 'user'. Pemenang dibuat admin, admin sudah ada di data awal.
wajib_metode('POST');
$masukan = baca_json();

$nama = trim((string) ($masukan['nama'] ?? ''));
$email = strtolower(trim((string) ($masukan['email'] ?? '')));
$sandi = (string) ($masukan['kata_sandi'] ?? '');

$galat = [];

if ($nama === '') {
    $galat['nama'] = 'Nama wajib diisi.';
} elseif (mb_strlen($nama) > 100) {
    $galat['nama'] = 'Nama maksimal 100 karakter.';
}

if ($email === '') {
    $galat['email'] = 'Email wajib diisi.';
} elseif (mb_strlen($email) > 150) {
    $galat['email'] = 'Email maksimal 150 karakter.';
} elseif (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    $galat['email'] = 'Format email belum benar.';
}

// bcrypt hanya memakai 72 byte pertama, jadi batas atas dihitung dalam byte.
if (mb_strlen($sandi) < 8 || strlen($sandi) > 72) {
    $galat['kata_sandi'] = 'Kata sandi harus 8 sampai 72 karakter.';
}

if ($galat) {
    kirim(422, ['pesan' => 'Periksa lagi isian yang ditandai.', 'galat' => $galat]);
}

try {
    $stmt = db()->prepare(
        "INSERT INTO pengguna (nama, email, kata_sandi_hash, peran) VALUES (?, ?, ?, 'user')"
    );
    $stmt->execute([$nama, $email, password_hash($sandi, PASSWORD_DEFAULT)]);
} catch (PDOException $e) {
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
        kirim(409, [
            'pesan' => 'Email ini sudah terdaftar. Coba masuk saja.',
            'galat' => ['email' => 'Email ini sudah terdaftar.'],
        ]);
    }
    throw $e;
}

kirim(201, [
    'pengguna' => [
        'pengguna_id' => (int) db()->lastInsertId(),
        'nama' => $nama,
        'email' => $email,
        'peran' => 'user',
    ],
]);

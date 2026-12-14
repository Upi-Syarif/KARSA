<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /admin/pemenang_status.php (admin)  { pengguna_id, status_akun: "aktif" | "nonaktif" }
// Hanya untuk akun berperan pemenang. Menonaktifkan hanya memblokir login (jadwal dan sesi tim tidak diubah);
// session yang sedang berjalan ikut berakhir karena wajib_peran mengecek ulang status_akun.
wajib_metode('POST');
wajib_peran(['admin']);

$masukan = baca_json();
$penggunaId = id_body($masukan, 'pengguna_id', 'Akun tidak valid.');
$status = $masukan['status_akun'] ?? null;
if (!in_array($status, ['aktif', 'nonaktif'], true)) {
    kirim(422, ['pesan' => 'Status harus "aktif" atau "nonaktif".', 'galat' => ['status_akun' => 'Status tidak valid.']]);
}

$stmt = db()->prepare('SELECT nama FROM pengguna WHERE pengguna_id = ? AND peran = ?');
$stmt->execute([$penggunaId, 'pemenang']);
$nama = $stmt->fetchColumn();
if ($nama === false) {
    kirim(404, ['pesan' => 'Akun pemenang tidak ditemukan.']);
}

db()->prepare('UPDATE pengguna SET status_akun = ? WHERE pengguna_id = ? AND peran = ?')
    ->execute([$status, $penggunaId, 'pemenang']);

kirim(200, ['pesan' => "Akun {$nama} sekarang {$status}.", 'pengguna_id' => $penggunaId, 'status_akun' => $status]);

<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /admin/statistik.php (admin): jumlah laporan belum diproses, karya tayang, dan akun pemenang.
wajib_metode('GET');
wajib_peran(['admin']);

$stmt = db()->prepare(
    'SELECT (SELECT COUNT(*) FROM laporan WHERE status = ?)   AS laporan_baru,
            (SELECT COUNT(*) FROM karya WHERE status = ?)     AS karya_tayang,
            (SELECT COUNT(*) FROM pengguna WHERE peran = ?)   AS akun_pemenang'
);
$stmt->execute(['menunggu', 'disetujui', 'pemenang']);
$b = $stmt->fetch();

kirim(200, [
    'laporan_baru' => (int) $b['laporan_baru'],
    'karya_tayang' => (int) $b['karya_tayang'],
    'akun_pemenang' => (int) $b['akun_pemenang'],
]);

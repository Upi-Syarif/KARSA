<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bantuan.php';

// GET /admin/laporan.php (admin): semua laporan, terbaru di atas, dipisah belum diproses / sudah.
// Laporan dikenali lewat pasangan (pengguna_id, karya_id) = primary key tabel laporan.
wajib_metode('GET');
wajib_peran(['admin']);

$stmt = db()->prepare(
    'SELECT l.pengguna_id, l.karya_id, l.alasan, l.status, l.keputusan, l.dibuat_pada,
            p.nama AS nama_pelapor,
            k.judul, k.status AS status_karya,
            t.nama_tim, t.kampus, lb.nama_lomba
     FROM laporan l
     JOIN pengguna p ON p.pengguna_id = l.pengguna_id
     JOIN karya k ON k.karya_id = l.karya_id
     JOIN tim t ON t.tim_id = k.tim_id
     JOIN lomba lb ON lb.lomba_id = k.lomba_id
     ORDER BY l.dibuat_pada DESC, l.karya_id DESC, l.pengguna_id DESC'
);
$stmt->execute();
$baris = $stmt->fetchAll();

// Berapa laporan yang belum diproses untuk tiap karya (ditampilkan bila lebih dari satu).
$menungguPerKarya = [];
foreach ($baris as $b) {
    if ($b['status'] === 'menunggu') {
        $menungguPerKarya[$b['karya_id']] = ($menungguPerKarya[$b['karya_id']] ?? 0) + 1;
    }
}

$menunggu = [];
$selesai = [];
foreach ($baris as $b) {
    $laporan = [
        'kunci' => $b['pengguna_id'] . '-' . $b['karya_id'],
        'pengguna_id' => (int) $b['pengguna_id'],
        'karya_id' => (int) $b['karya_id'],
        'alasan' => $b['alasan'],
        'status' => $b['status'],
        'keputusan' => $b['keputusan'],
        'dibuat_pada' => $b['dibuat_pada'],
        'nama_pelapor' => $b['nama_pelapor'],
        'karya' => ['karya_id' => (int) $b['karya_id'], 'judul' => $b['judul'], 'status' => $b['status_karya']],
        'tim' => ['nama_tim' => $b['nama_tim'], 'kampus' => $b['kampus']],
        'nama_lomba' => $b['nama_lomba'],
        'laporan_menunggu_karya_ini' => $menungguPerKarya[$b['karya_id']] ?? 0,
    ];
    if ($b['status'] === 'menunggu') {
        $menunggu[] = $laporan;
    } else {
        $selesai[] = $laporan;
    }
}

kirim(200, ['menunggu' => $menunggu, 'selesai' => $selesai]);

<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /admin/laporan_proses.php (admin)  { pengguna_id, karya_id, aksi: "turunkan" | "abaikan" }
// - turunkan: karya jadi 'dihapus'; laporan ini dan laporan lain yang belum diproses untuk karya itu
//   jadi 'selesai' dengan keputusan 'hapus'.
// - abaikan: hanya laporan ini jadi 'selesai' dengan keputusan 'abaikan'.
// 404 laporan tidak ada, 409 sudah diproses, 422 aksi tidak valid. Semua dalam satu transaksi.
wajib_metode('POST');
wajib_peran(['admin']);

$masukan = baca_json();
$penggunaId = id_body($masukan, 'pengguna_id', 'Laporan tidak valid.');
$karyaId = id_body($masukan, 'karya_id', 'Laporan tidak valid.');
$aksi = $masukan['aksi'] ?? null;
if (!in_array($aksi, ['turunkan', 'abaikan'], true)) {
    kirim(422, ['pesan' => 'Aksi harus "turunkan" atau "abaikan".', 'galat' => ['aksi' => 'Aksi tidak valid.']]);
}

$pdo = db();
$pdo->beginTransaction();
try {
    // Kunci baris laporan supaya dua admin tidak memproses laporan yang sama bersamaan.
    $stmt = $pdo->prepare('SELECT status FROM laporan WHERE pengguna_id = ? AND karya_id = ? FOR UPDATE');
    $stmt->execute([$penggunaId, $karyaId]);
    $status = $stmt->fetchColumn();
    if ($status === false) {
        $pdo->rollBack();
        kirim(404, ['pesan' => 'Laporan tidak ditemukan.']);
    }
    if ($status !== 'menunggu') {
        $pdo->rollBack();
        kirim(409, ['pesan' => 'Laporan ini sudah diproses.']);
    }

    if ($aksi === 'turunkan') {
        $pdo->prepare("UPDATE karya SET status = 'dihapus' WHERE karya_id = ?")->execute([$karyaId]);
        $stmt = $pdo->prepare(
            "UPDATE laporan SET status = 'selesai', keputusan = 'hapus' WHERE karya_id = ? AND status = 'menunggu'"
        );
        $stmt->execute([$karyaId]);
    } else {
        $stmt = $pdo->prepare(
            "UPDATE laporan SET status = 'selesai', keputusan = 'abaikan'
             WHERE pengguna_id = ? AND karya_id = ? AND status = 'menunggu'"
        );
        $stmt->execute([$penggunaId, $karyaId]);
    }
    $ditutup = $stmt->rowCount();
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}

kirim(200, [
    'pesan' => $aksi === 'turunkan' ? 'Karya diturunkan dari katalog.' : 'Laporan diabaikan.',
    'laporan_ditutup' => $ditutup,
]);

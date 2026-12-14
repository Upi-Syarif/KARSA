<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /admin/karya_tayang.php (admin)  { karya_id }: tayangkan lagi karya yang diturunkan.
// Hanya 'dihapus' -> 'disetujui'. Riwayat laporan TIDAK diubah (keputusan 'hapus' tetap tercatat).
// 422 karya_id tidak valid, 404 karya tidak ada, 409 karya tidak berstatus 'dihapus'.
wajib_metode('POST');
wajib_peran(['admin']);

$masukan = baca_json();
$karyaId = id_body($masukan, 'karya_id', 'Karya tidak valid.');

$pdo = db();
$pdo->beginTransaction();
try {
    // Kunci baris karya supaya cek status dan perubahan terjadi utuh.
    $stmt = $pdo->prepare('SELECT judul, status FROM karya WHERE karya_id = ? FOR UPDATE');
    $stmt->execute([$karyaId]);
    $karya = $stmt->fetch();
    if ($karya === false) {
        $pdo->rollBack();
        kirim(404, ['pesan' => 'Karya tidak ditemukan.']);
    }
    if ($karya['status'] !== 'dihapus') {
        $pdo->rollBack();
        $keterangan = $karya['status'] === 'disetujui' ? 'sudah tayang' : 'bukan karya yang diturunkan';
        kirim(409, ['pesan' => "Karya ini {$keterangan}, jadi tidak bisa ditayangkan lagi."]);
    }
    $pdo->prepare("UPDATE karya SET status = 'disetujui' WHERE karya_id = ? AND status = 'dihapus'")->execute([$karyaId]);
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}

kirim(200, ['pesan' => 'Karya ditayangkan lagi.', 'karya_id' => $karyaId, 'status' => 'disetujui']);

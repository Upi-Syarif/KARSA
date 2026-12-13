<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// DELETE /pemenang/jadwal_hapus.php?id= : hanya jadwal milik tim sendiri yang belum pernah dipesan
// sama sekali. Jadwal dengan riwayat pemesanan (termasuk yang dibatalkan) tetap disimpan.
wajib_metode('DELETE');

[$pengguna] = wajib_pemenang_tim();
$id = id_query('id');
slot_milik_pemenang($id, $pengguna['pengguna_id']);

$pdo = db();
$pdo->beginTransaction();
try {
    slot_milik_pemenang($id, $pengguna['pengguna_id'], true);
    if (slot_pernah_dipesan($id)) {
        $pdo->rollBack();
        kirim(409, ['pesan' => 'Jadwal ini punya riwayat pemesanan, jadi tidak bisa dihapus.']);
    }
    $pdo->prepare('DELETE FROM slot WHERE slot_id = ?')->execute([$id]);
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    // 1451: masih dirujuk konsultasi (FK RESTRICT), jaga-jaga bila lolos dari cek di atas.
    if ((int) ($e->errorInfo[1] ?? 0) === 1451) {
        kirim(409, ['pesan' => 'Jadwal ini punya riwayat pemesanan, jadi tidak bisa dihapus.']);
    }
    throw $e;
}

kirim(200, ['pesan' => 'Jadwal dihapus.']);

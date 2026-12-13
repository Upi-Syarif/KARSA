<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// PUT /pemenang/jadwal_ubah.php?id=  { tanggal, jam_mulai, jam_selesai, link_meeting }
// Hanya untuk jadwal milik tim sendiri yang BELUM PERNAH dipesan (riwayat pemesanan tidak boleh
// berubah jamnya). Link meeting saja bisa diganti kapan pun lewat jadwal_link.php.
wajib_metode('PUT');

[$pengguna, $tim] = wajib_pemenang_tim();
$id = id_query('id');
slot_milik_pemenang($id, $pengguna['pengguna_id']);
$data = validasi_jadwal(baca_json());

$pdo = db();
$pdo->beginTransaction();
try {
    // Kunci baris slot: pemesanan baru (INSERT konsultasi) menunggu sampai transaksi ini selesai.
    slot_milik_pemenang($id, $pengguna['pengguna_id'], true);
    if (slot_pernah_dipesan($id)) {
        $pdo->rollBack();
        kirim(409, ['pesan' => 'Jadwal yang sudah pernah dipesan tidak bisa diubah. Link meeting-nya tetap bisa diganti.']);
    }
    if (jadwal_bentrok($tim['tim_id'], $data['tanggal'], $data['jam_mulai'], $data['jam_selesai'], $id)) {
        $pdo->rollBack();
        kirim(409, ['pesan' => 'Jam ini bertabrakan dengan jadwal tim kamu yang lain.']);
    }
    $stmt = $pdo->prepare(
        'UPDATE slot SET tanggal = ?, jam_mulai = ?, jam_selesai = ?, link_meeting = ? WHERE slot_id = ?'
    );
    $stmt->execute([$data['tanggal'], $data['jam_mulai'], $data['jam_selesai'], $data['link_meeting'], $id]);
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if (galat_duplikat($e)) {
        kirim(409, ['pesan' => 'Tim kamu sudah punya jadwal yang mulai di jam ini.']);
    }
    throw $e;
}

kirim(200, ['jadwal' => ambil_jadwal_tim($id)]);

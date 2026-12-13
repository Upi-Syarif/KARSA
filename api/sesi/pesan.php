<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /sesi/pesan.php (user)  { slot_id, topik_id, pertanyaan? }
wajib_metode('POST');

$pengguna = wajib_peran(['user']);
$masukan = baca_json();

$slotId = id_body($masukan, 'slot_id', 'Pilih salah satu jadwal dulu.');
$topikId = id_body($masukan, 'topik_id', 'Pilih topik konsultasi dulu.');
$pertanyaan = trim((string) ($masukan['pertanyaan'] ?? ''));
if (mb_strlen($pertanyaan) > 500) {
    kirim(422, ['pesan' => 'Pertanyaan maksimal 500 karakter.', 'galat' => ['pertanyaan' => 'Pertanyaan maksimal 500 karakter.']]);
}

// Jadwal harus milik tim yang tampil di katalog (punya karya disetujui).
$stmt = db()->prepare(
    "SELECT s.slot_id, s.tanggal, s.jam_mulai, s.jam_selesai,
            TIMESTAMP(s.tanggal, s.jam_mulai) <= NOW() AS sudah_mulai
     FROM slot s
     WHERE s.slot_id = ?
       AND EXISTS (SELECT 1 FROM karya k WHERE k.tim_id = s.tim_id AND k.status = 'disetujui')"
);
$stmt->execute([$slotId]);
$slot = $stmt->fetch();
if ($slot === false) {
    kirim(404, ['pesan' => 'Jadwal tidak ditemukan.']);
}
if ((int) $slot['sudah_mulai']) {
    kirim(409, ['pesan' => 'Jadwal ini sudah lewat. Pilih jadwal lain.']);
}

$stmt = db()->prepare('SELECT EXISTS (SELECT 1 FROM topik WHERE topik_id = ?)');
$stmt->execute([$topikId]);
if (!$stmt->fetchColumn()) {
    kirim(422, ['pesan' => 'Topik tidak valid.', 'galat' => ['topik_id' => 'Topik tidak valid.']]);
}

// Bentrok dengan sesi terjadwal lain milik user yang sama (jadwal ini sendiri ditangani UNIQUE di bawah).
$stmt = db()->prepare(
    "SELECT EXISTS (
       SELECT 1 FROM konsultasi k
       JOIN slot s ON s.slot_id = k.slot_id
       WHERE k.pengguna_id = ? AND k.status = 'terjadwal' AND s.slot_id <> ?
         AND s.tanggal = ? AND s.jam_mulai < ? AND s.jam_selesai > ?
     )"
);
$stmt->execute([$pengguna['pengguna_id'], $slotId, $slot['tanggal'], $slot['jam_selesai'], $slot['jam_mulai']]);
if ($stmt->fetchColumn()) {
    kirim(409, ['pesan' => 'Kamu sudah punya sesi lain di jam yang sama.']);
}

try {
    // Pemesanan ulang jadwal yang pernah dibatalkan tetap membuat baris baru (riwayat tidak ditimpa).
    $stmt = db()->prepare(
        "INSERT INTO konsultasi (pertanyaan, status, pengguna_id, slot_id, topik_id) VALUES (?, 'terjadwal', ?, ?, ?)"
    );
    $stmt->execute([$pertanyaan === '' ? null : $pertanyaan, $pengguna['pengguna_id'], $slotId, $topikId]);
} catch (PDOException $e) {
    if (galat_duplikat($e)) {
        // uq_konsultasi_slot_aktif: jadwal ini sudah punya booking terjadwal.
        $stmt = db()->prepare('SELECT pengguna_id FROM konsultasi WHERE slot_aktif = ?');
        $stmt->execute([$slotId]);
        $milikSendiri = (int) $stmt->fetchColumn() === $pengguna['pengguna_id'];
        kirim(409, [
            'pesan' => $milikSendiri
                ? 'Kamu sudah memesan jadwal ini. Cek di Sesi Saya.'
                : 'Jadwal ini baru saja dipesan peserta lain. Pilih jadwal lain.',
        ]);
    }
    throw $e;
}

kirim(201, [
    'konsultasi' => [
        'konsultasi_id' => (int) db()->lastInsertId(),
        'slot_id' => $slotId,
        'topik_id' => $topikId,
        'status' => 'terjadwal',
    ],
]);

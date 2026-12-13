<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// POST /pemenang/jadwal_tambah.php (pemenang)  { tanggal, jam_mulai, jam_selesai, link_meeting }
// Jadwal selalu dibuat untuk tim si pemenang sendiri (diambil dari anggota_tim, bukan dari body).
wajib_metode('POST');

[$pengguna, $tim] = wajib_pemenang_tim();
$data = validasi_jadwal(baca_json());

if (jadwal_bentrok($tim['tim_id'], $data['tanggal'], $data['jam_mulai'], $data['jam_selesai'])) {
    kirim(409, ['pesan' => 'Jam ini bertabrakan dengan jadwal tim kamu yang lain.']);
}

try {
    $stmt = db()->prepare(
        'INSERT INTO slot (tanggal, jam_mulai, jam_selesai, link_meeting, tim_id) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$data['tanggal'], $data['jam_mulai'], $data['jam_selesai'], $data['link_meeting'], $tim['tim_id']]);
} catch (PDOException $e) {
    if (galat_duplikat($e)) {
        // uq_slot_tim_waktu
        kirim(409, ['pesan' => 'Tim kamu sudah punya jadwal yang mulai di jam ini.']);
    }
    throw $e;
}

kirim(201, ['jadwal' => ambil_jadwal_tim((int) db()->lastInsertId())]);

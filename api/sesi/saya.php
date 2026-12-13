<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// GET /sesi/saya.php (user): semua sesi milik user, termasuk link meeting dan status.
// Link meeting hanya dikirim untuk sesi yang masih terjadwal.
wajib_metode('GET');

$pengguna = wajib_peran(['user']);

$stmt = db()->prepare(
    "SELECT k.konsultasi_id, k.status, k.pertanyaan, k.dibuat_pada, k.dibatalkan_oleh, k.alasan_batal,
            s.slot_id, s.tanggal, s.jam_mulai, s.jam_selesai, s.link_meeting,
            TIMESTAMP(s.tanggal, s.jam_mulai) <= NOW() AS sudah_mulai,
            TIMESTAMP(s.tanggal, s.jam_selesai) <= NOW() AS sudah_selesai,
            t.tim_id, t.nama_tim, t.kampus, t.foto_url,
            tp.topik_id, tp.nama_topik,
            (SELECT kr.judul FROM karya kr
             WHERE kr.tim_id = t.tim_id AND kr.status = 'disetujui'
             ORDER BY kr.karya_id DESC LIMIT 1) AS judul_karya
     FROM konsultasi k
     JOIN slot s ON s.slot_id = k.slot_id
     JOIN tim t ON t.tim_id = s.tim_id
     JOIN topik tp ON tp.topik_id = k.topik_id
     WHERE k.pengguna_id = ?
     ORDER BY s.tanggal, s.jam_mulai, k.konsultasi_id"
);
$stmt->execute([$pengguna['pengguna_id']]);

$sesi = array_map(function (array $b): array {
    $terjadwal = $b['status'] === 'terjadwal';
    return [
        'konsultasi_id' => (int) $b['konsultasi_id'],
        'status' => $b['status'],
        'pertanyaan' => $b['pertanyaan'],
        'dibuat_pada' => $b['dibuat_pada'],
        'dibatalkan_oleh' => $b['dibatalkan_oleh'],
        'alasan_batal' => $b['alasan_batal'],
        'tanggal' => $b['tanggal'],
        'jam_mulai' => jam_pendek($b['jam_mulai']),
        'jam_selesai' => jam_pendek($b['jam_selesai']),
        'link_meeting' => $terjadwal ? $b['link_meeting'] : null,
        'sudah_selesai' => (bool) (int) $b['sudah_selesai'],
        'bisa_dibatalkan' => $terjadwal && !(int) $b['sudah_mulai'],
        'tim' => format_tim($b),
        'topik' => ['topik_id' => (int) $b['topik_id'], 'nama_topik' => $b['nama_topik']],
        'judul_karya' => $b['judul_karya'],
    ];
}, $stmt->fetchAll());

kirim(200, ['sesi' => $sesi]);

<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/jadwal.php';

// GET /katalog/detail.php?id= (publik): satu karya disetujui, anggota tim (nama saja),
// dan ringkasan jadwal kosong tim. file_bukti tidak dikirim (hanya untuk admin).
wajib_metode('GET');

$id = id_query('id');

$stmt = db()->prepare(
    "SELECT k.karya_id, k.judul, k.peringkat, k.ringkasan, k.analisis_kemenangan,
            k.link_pengumuman, k.diunggah_pada,
            t.tim_id, t.nama_tim, t.kampus, t.foto_url,
            l.lomba_id, l.nama_lomba, l.penyelenggara, l.kategori, l.tingkat, l.tahun
     FROM karya k
     JOIN tim t ON t.tim_id = k.tim_id
     JOIN lomba l ON l.lomba_id = k.lomba_id
     WHERE k.karya_id = ? AND k.status = 'disetujui'"
);
$stmt->execute([$id]);
$b = $stmt->fetch();
if ($b === false) {
    kirim(404, ['pesan' => 'Karya tidak ditemukan.']);
}

// Ketua lebih dulu, lalu urut nama. Hanya nama: email dan data akun lain tidak dikirim.
$stmt = db()->prepare(
    "SELECT p.nama
     FROM anggota_tim a
     JOIN pengguna p ON p.pengguna_id = a.pengguna_id
     WHERE a.tim_id = ?
     ORDER BY a.peran_dalam_tim = 'ketua' DESC, p.nama"
);
$stmt->execute([(int) $b['tim_id']]);
$anggota = $stmt->fetchAll(PDO::FETCH_COLUMN);

// Untuk peserta yang sedang login: apakah sudah pernah melaporkan karya ini.
$pengguna = pengguna_login();
$sudahLapor = false;
if ($pengguna !== null && $pengguna['peran'] === 'user') {
    $stmt = db()->prepare('SELECT EXISTS (SELECT 1 FROM laporan WHERE pengguna_id = ? AND karya_id = ?)');
    $stmt->execute([$pengguna['pengguna_id'], $id]);
    $sudahLapor = (bool) $stmt->fetchColumn();
}

$jadwal = jadwal_kosong_tim((int) $b['tim_id']);

kirim(200, [
    'karya' => [
        'karya_id' => (int) $b['karya_id'],
        'judul' => $b['judul'],
        'peringkat' => $b['peringkat'],
        'ringkasan' => $b['ringkasan'],
        'analisis_kemenangan' => $b['analisis_kemenangan'],
        'link_pengumuman' => $b['link_pengumuman'],
        'diunggah_pada' => $b['diunggah_pada'],
        'tim' => format_tim($b),
        'lomba' => format_lomba($b),
        'anggota' => $anggota,
        'jumlah_jadwal_kosong' => count($jadwal),
        'jadwal_terdekat' => $jadwal[0] ?? null,
        'sudah_lapor' => $sudahLapor,
    ],
]);

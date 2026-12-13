<?php

declare(strict_types=1);

require_once __DIR__ . '/bantuan.php';

/*
 * Fungsi bantu untuk endpoint katalog, sesi, dan pemenang: validasi id dan jadwal,
 * format response, serta pengecekan kepemilikan jadwal lewat anggota_tim.
 */

/** true bila PDOException berasal dari pelanggaran UNIQUE (kode MySQL 1062). */
function galat_duplikat(PDOException $e): bool
{
    return (int) ($e->errorInfo[1] ?? 0) === 1062;
}

/** Id bilangan bulat positif dari query string; 400 bila tidak valid. */
function id_query(string $nama = 'id'): int
{
    $id = filter_var($_GET[$nama] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        kirim(400, ['pesan' => "Parameter {$nama} tidak valid."]);
    }
    return $id;
}

/** Id bilangan bulat positif dari body JSON; 422 dengan pesan $pesan bila tidak valid. */
function id_body(array $masukan, string $kolom, string $pesan): int
{
    $id = filter_var($masukan[$kolom] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        kirim(422, ['pesan' => $pesan, 'galat' => [$kolom => $pesan]]);
    }
    return $id;
}

/** "19:00:00" -> "19:00" */
function jam_pendek(string $jam): string
{
    return substr($jam, 0, 5);
}

function format_tim(array $b): array
{
    return [
        'tim_id' => (int) $b['tim_id'],
        'nama_tim' => $b['nama_tim'],
        'kampus' => $b['kampus'],
        'foto_url' => $b['foto_url'],
    ];
}

function format_lomba(array $b): array
{
    return [
        'lomba_id' => (int) $b['lomba_id'],
        'nama_lomba' => $b['nama_lomba'],
        'penyelenggara' => $b['penyelenggara'],
        'kategori' => $b['kategori'],
        'tingkat' => $b['tingkat'],
        'tahun' => (int) $b['tahun'],
    ];
}

/** Slot untuk publik: tanpa link meeting (link hanya untuk pemesan dan tim). */
function format_slot_publik(array $b): array
{
    return [
        'slot_id' => (int) $b['slot_id'],
        'tanggal' => $b['tanggal'],
        'jam_mulai' => jam_pendek($b['jam_mulai']),
        'jam_selesai' => jam_pendek($b['jam_selesai']),
    ];
}

/** Tim yang boleh tampil ke publik: punya minimal satu karya disetujui. null bila tidak ada. */
function tim_publik(int $tim_id): ?array
{
    $stmt = db()->prepare(
        "SELECT t.tim_id, t.nama_tim, t.kampus, t.foto_url
         FROM tim t
         WHERE t.tim_id = ?
           AND EXISTS (SELECT 1 FROM karya k WHERE k.tim_id = t.tim_id AND k.status = 'disetujui')"
    );
    $stmt->execute([$tim_id]);
    $tim = $stmt->fetch();
    return $tim === false ? null : format_tim($tim);
}

/** Jadwal kosong sebuah tim: belum dipesan aktif dan waktu mulainya belum lewat. */
function jadwal_kosong_tim(int $tim_id): array
{
    $stmt = db()->prepare(
        'SELECT s.slot_id, s.tanggal, s.jam_mulai, s.jam_selesai
         FROM slot s
         WHERE s.tim_id = ?
           AND TIMESTAMP(s.tanggal, s.jam_mulai) > NOW()
           AND NOT EXISTS (SELECT 1 FROM konsultasi k WHERE k.slot_aktif = s.slot_id)
         ORDER BY s.tanggal, s.jam_mulai'
    );
    $stmt->execute([$tim_id]);
    return array_map('format_slot_publik', $stmt->fetchAll());
}

/**
 * Wajib login sebagai pemenang yang tertaut ke sebuah tim lewat anggota_tim.
 * 401/403 dari wajib_peran; 403 bila akun belum ditautkan ke tim. Mengembalikan [pengguna, tim].
 */
function wajib_pemenang_tim(): array
{
    $pengguna = wajib_peran(['pemenang']);
    $stmt = db()->prepare(
        'SELECT t.tim_id, t.nama_tim, t.kampus, t.foto_url
         FROM anggota_tim a
         JOIN tim t ON t.tim_id = a.tim_id
         WHERE a.pengguna_id = ?
         ORDER BY a.tim_id
         LIMIT 1'
    );
    $stmt->execute([$pengguna['pengguna_id']]);
    $tim = $stmt->fetch();
    if ($tim === false) {
        kirim(403, ['pesan' => 'Akun ini belum ditautkan ke tim. Hubungi admin KARSA.']);
    }
    return [$pengguna, format_tim($tim)];
}

/**
 * Slot yang hendak diakses pemenang. Kepemilikan dicek lewat anggota_tim:
 * 404 bila slot tidak ada, 403 bila slot milik tim lain.
 * $kunci = true mengunci baris slot (FOR UPDATE); dipakai di dalam transaksi supaya slot
 * tidak bisa dipesan di sela-sela pengecekan dan perubahan.
 */
function slot_milik_pemenang(int $slot_id, int $pengguna_id, bool $kunci = false): array
{
    $stmt = db()->prepare(
        'SELECT s.slot_id, s.tanggal, s.jam_mulai, s.jam_selesai, s.link_meeting, s.tim_id,
                EXISTS (SELECT 1 FROM anggota_tim a WHERE a.tim_id = s.tim_id AND a.pengguna_id = ?) AS milik
         FROM slot s
         WHERE s.slot_id = ?' . ($kunci ? ' FOR UPDATE' : '')
    );
    $stmt->execute([$pengguna_id, $slot_id]);
    $slot = $stmt->fetch();
    if ($slot === false) {
        kirim(404, ['pesan' => 'Jadwal tidak ditemukan.']);
    }
    if (!(int) $slot['milik']) {
        kirim(403, ['pesan' => 'Jadwal ini milik tim lain.']);
    }
    return $slot;
}

/** Apakah slot pernah dipesan (terjadwal maupun dibatalkan). */
function slot_pernah_dipesan(int $slot_id): bool
{
    $stmt = db()->prepare('SELECT EXISTS (SELECT 1 FROM konsultasi WHERE slot_id = ?)');
    $stmt->execute([$slot_id]);
    return (bool) $stmt->fetchColumn();
}

/** "HH:MM" atau "HH:MM:SS" -> "HH:MM:SS", atau null bila tidak valid. */
function jam_valid(string $jam): ?string
{
    if (!preg_match('/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/', $jam, $c)) {
        return null;
    }
    return sprintf('%s:%s:%s', $c[1], $c[2], $c[3] ?? '00');
}

/** Pesan galat untuk link meeting, atau null bila valid (http/https, maksimal 255 karakter). */
function galat_link(string $link): ?string
{
    if ($link === '') {
        return 'Link meeting wajib diisi.';
    }
    if (mb_strlen($link) > 255) {
        return 'Link meeting terlalu panjang (maksimal 255 karakter).';
    }
    $skema = strtolower((string) parse_url($link, PHP_URL_SCHEME));
    if (filter_var($link, FILTER_VALIDATE_URL) === false || !in_array($skema, ['http', 'https'], true)) {
        return 'Link meeting harus alamat lengkap, misalnya https://meet.google.com/abc-defg-hij.';
    }
    return null;
}

/**
 * Validasi isian jadwal (tambah/ubah): tanggal valid, jam selesai > jam mulai,
 * waktu mulai belum lewat, link valid. 422 dengan galat per kolom bila ada yang salah.
 */
function validasi_jadwal(array $m): array
{
    $tanggal = trim((string) ($m['tanggal'] ?? ''));
    $mulai = jam_valid(trim((string) ($m['jam_mulai'] ?? '')));
    $selesai = jam_valid(trim((string) ($m['jam_selesai'] ?? '')));
    $link = trim((string) ($m['link_meeting'] ?? ''));
    $galat = [];

    $tgl = DateTimeImmutable::createFromFormat('!Y-m-d', $tanggal);
    if ($tgl === false || $tgl->format('Y-m-d') !== $tanggal) {
        $galat['tanggal'] = 'Tanggal belum benar.';
    } elseif ($tanggal < date('Y-m-d')) {
        $galat['tanggal'] = 'Tanggal tidak boleh di masa lalu.';
    }
    if ($mulai === null) {
        $galat['jam_mulai'] = 'Jam mulai belum benar.';
    } elseif (!isset($galat['tanggal']) && "{$tanggal} {$mulai}" <= date('Y-m-d H:i:s')) {
        $galat['jam_mulai'] = 'Jam mulai sudah lewat untuk hari ini.';
    }
    if ($selesai === null) {
        $galat['jam_selesai'] = 'Jam selesai belum benar.';
    } elseif ($mulai !== null && $selesai <= $mulai) {
        $galat['jam_selesai'] = 'Jam selesai harus lebih akhir dari jam mulai.';
    }
    $galatLink = galat_link($link);
    if ($galatLink !== null) {
        $galat['link_meeting'] = $galatLink;
    }

    if ($galat) {
        kirim(422, ['pesan' => reset($galat), 'galat' => $galat]);
    }
    return ['tanggal' => $tanggal, 'jam_mulai' => $mulai, 'jam_selesai' => $selesai, 'link_meeting' => $link];
}

/** Apakah rentang waktu bertabrakan dengan jadwal lain milik tim yang sama ($kecuali = slot yang sedang diubah). */
function jadwal_bentrok(int $tim_id, string $tanggal, string $mulai, string $selesai, int $kecuali = 0): bool
{
    $stmt = db()->prepare(
        'SELECT EXISTS (
           SELECT 1 FROM slot
           WHERE tim_id = ? AND tanggal = ? AND jam_mulai < ? AND jam_selesai > ? AND slot_id <> ?
         )'
    );
    $stmt->execute([$tim_id, $tanggal, $selesai, $mulai, $kecuali]);
    return (bool) $stmt->fetchColumn();
}

/** Query dasar daftar jadwal pemenang; pemesan aktif diambil lewat slot_aktif (UNIQUE). */
const SQL_JADWAL_TIM = '
    SELECT s.slot_id, s.tanggal, s.jam_mulai, s.jam_selesai, s.link_meeting, s.tim_id,
           TIMESTAMP(s.tanggal, s.jam_mulai) <= NOW() AS sudah_mulai,
           EXISTS (SELECT 1 FROM konsultasi k WHERE k.slot_id = s.slot_id) AS pernah_dipesan,
           ka.konsultasi_id, ka.pertanyaan, p.nama AS nama_pemesan, tp.nama_topik
    FROM slot s
    LEFT JOIN konsultasi ka ON ka.slot_aktif = s.slot_id
    LEFT JOIN pengguna p ON p.pengguna_id = ka.pengguna_id
    LEFT JOIN topik tp ON tp.topik_id = ka.topik_id';

/** Data slot untuk halaman pemenang, lengkap dengan status dan pemesan aktif (tanpa email). */
function format_jadwal_tim(array $b): array
{
    $pesanan = $b['konsultasi_id'] === null ? null : [
        'konsultasi_id' => (int) $b['konsultasi_id'],
        'nama_pemesan' => $b['nama_pemesan'],
        'nama_topik' => $b['nama_topik'],
        'pertanyaan' => $b['pertanyaan'],
    ];
    return [
        'slot_id' => (int) $b['slot_id'],
        'tanggal' => $b['tanggal'],
        'jam_mulai' => jam_pendek($b['jam_mulai']),
        'jam_selesai' => jam_pendek($b['jam_selesai']),
        'link_meeting' => $b['link_meeting'],
        // sudah_lewat: waktu mulai lewat (tidak bisa dipesan lagi), apa pun status pesanannya.
        'status' => (int) $b['sudah_mulai'] ? 'sudah_lewat' : ($pesanan ? 'dipesan' : 'kosong'),
        'pernah_dipesan' => (bool) (int) $b['pernah_dipesan'],
        'pesanan' => $pesanan,
    ];
}

/** Satu slot milik tim dalam format format_jadwal_tim (dipakai setelah tambah/ubah). */
function ambil_jadwal_tim(int $slot_id): array
{
    $stmt = db()->prepare(SQL_JADWAL_TIM . ' WHERE s.slot_id = ?');
    $stmt->execute([$slot_id]);
    return format_jadwal_tim($stmt->fetch());
}

/**
 * Tipe data KARSA, dibuat mengikuti skema 9 tabel database:
 * pengguna, tim, anggota_tim, lomba, karya, slot_konsultasi,
 * topik_konsultasi, konsultasi, laporan.
 *
 * Nama field sengaja disamakan dengan nama kolom (snake_case) supaya
 * nanti tinggal dipetakan langsung ke respons API.
 */

export type Peran = 'user' | 'pemenang' | 'admin'
export type StatusAkun = 'aktif' | 'nonaktif'

export interface Pengguna {
  pengguna_id: number
  nama: string
  email: string
  /** Hanya untuk mock. Di backend nyata ini berupa hash dan tidak pernah dikirim ke klien. */
  kata_sandi: string
  peran: Peran
  status_akun: StatusAkun
  dibuat_pada: string
}

export interface Tim {
  tim_id: number
  nama_tim: string
  kampus: string
  foto_url: string
}

/** Pengguna yang sedang login, dari API (auth/saya.php). Tidak pernah berisi kata sandi. */
export interface PenggunaSesi {
  pengguna_id: number
  nama: string
  email: string
  peran: Peran
}

/** Tabel penghubung akun ber-peran 'pemenang' dengan timnya. */
export interface AnggotaTim {
  pengguna_id: number
  tim_id: number
}

export type KategoriLomba = 'BCC' | 'BPC'

/** Urutan tampil kategori (filter katalog, form unggah) + nama panjangnya. */
export const KATEGORI_LOMBA: KategoriLomba[] = ['BPC', 'BCC']
export const NAMA_KATEGORI: Record<KategoriLomba, string> = {
  BPC: 'Business Plan Competition',
  BCC: 'Business Case Competition',
}
export type TingkatLomba = 'kampus' | 'nasional' | 'internasional'

export interface Lomba {
  lomba_id: number
  nama_lomba: string
  penyelenggara: string
  kategori: KategoriLomba
  tingkat: TingkatLomba
  tahun: number
}

export type Peringkat = 'Juara 1' | 'Juara 2' | 'Juara 3' | 'Best Finalist' | 'Harapan'
export const PERINGKAT: Peringkat[] = ['Juara 1', 'Juara 2', 'Juara 3', 'Best Finalist', 'Harapan']
export type StatusKarya = 'menunggu' | 'disetujui' | 'ditolak' | 'dihapus'

export interface Karya {
  karya_id: number
  judul: string
  peringkat: Peringkat
  ringkasan: string
  analisis_kemenangan: string
  /** Nama file bukti juara: hanya dilihat admin, tidak pernah tampil ke publik. */
  file_bukti: string
  file_cuplikan: string | null
  link_pengumuman: string | null
  /** Wajib true saat diunggah. */
  izin_publikasi: boolean
  status: StatusKarya
  alasan_penolakan: string | null
  tim_id: number
  lomba_id: number
  dibuat_pada: string
}

export interface SlotKonsultasi {
  slot_id: number
  /** Format YYYY-MM-DD */
  tanggal: string
  /** Format HH:mm */
  jam_mulai: string
  /** Format HH:mm */
  jam_selesai: string
  link_meeting: string
  tim_id: number
}

export type NamaTopik =
  | 'Strategi dan ide'
  | 'Keuangan'
  | 'Presentasi'
  | 'Tanya jawab juri'
  | 'Riset pasar'

export interface TopikKonsultasi {
  topik_id: number
  nama_topik: NamaTopik
}

export type StatusKonsultasi = 'terjadwal' | 'dibatalkan'

export interface Konsultasi {
  konsultasi_id: number
  pertanyaan: string | null
  status: StatusKonsultasi
  pengguna_id: number
  slot_id: number
  topik_id: number
  dibuat_pada: string
}

export type StatusLaporan = 'menunggu' | 'selesai'
export type KeputusanLaporan = 'hapus' | 'abaikan' | null

export interface Laporan {
  laporan_id: number
  pengguna_id: number
  karya_id: number
  alasan: string
  status: StatusLaporan
  keputusan: KeputusanLaporan
  dibuat_pada: string
}

/** Seluruh "database" mock yang disimpan di localStorage. */
export interface KarsaDB {
  pengguna: Pengguna[]
  tim: Tim[]
  anggota_tim: AnggotaTim[]
  lomba: Lomba[]
  karya: Karya[]
  slot_konsultasi: SlotKonsultasi[]
  topik_konsultasi: TopikKonsultasi[]
  konsultasi: Konsultasi[]
  laporan: Laporan[]
}

/** Hasil aksi yang bisa gagal karena validasi. */
export type Hasil<T = undefined> = { ok: true; data: T } | { ok: false; pesan: string }

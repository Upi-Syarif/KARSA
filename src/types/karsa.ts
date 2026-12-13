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
/** Siapa yang membatalkan sesi; null bila belum dibatalkan (atau data lama sebelum kolom ini ada). */
export type PembatalSesi = 'user' | 'pemenang' | null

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

// ----------------------------------------------------------------------------
// Data dari API PHP (api/katalog, api/sesi, api/pemenang). Bentuknya mengikuti response JSON.
// ----------------------------------------------------------------------------

/** Tim seperti dikirim API. foto_url bisa null (tim belum mengunggah foto). */
export interface TimApi {
  tim_id: number
  nama_tim: string
  kampus: string
  foto_url: string | null
}

/** Satu kartu katalog: karya disetujui beserta tim dan lombanya. */
export interface KaryaKatalog {
  karya_id: number
  judul: string
  peringkat: Peringkat
  ringkasan: string
  tim: TimApi
  lomba: Lomba
}

/** Jadwal kosong untuk publik (tanpa link meeting). */
export interface JadwalPublik {
  slot_id: number
  tanggal: string
  jam_mulai: string
  jam_selesai: string
}

export interface KaryaDetail extends KaryaKatalog {
  analisis_kemenangan: string
  link_pengumuman: string | null
  diunggah_pada: string
  /** Nama anggota tim saja, ketua lebih dulu. */
  anggota: string[]
  jumlah_jadwal_kosong: number
  jadwal_terdekat: JadwalPublik | null
  /** true bila peserta yang sedang login sudah pernah melaporkan karya ini. */
  sudah_lapor: boolean
}

/** Data halaman booking satu tim. */
export interface DataBooking {
  tim: TimApi
  karya: Pick<Karya, 'karya_id' | 'judul' | 'peringkat'>[]
  jadwal: JadwalPublik[]
  topik: TopikKonsultasi[]
}

/** Sesi milik peserta (Sesi Saya). link_meeting null bila sesi dibatalkan. */
export interface SesiSaya {
  konsultasi_id: number
  status: StatusKonsultasi
  pertanyaan: string | null
  dibuat_pada: string
  dibatalkan_oleh: PembatalSesi
  alasan_batal: string | null
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  link_meeting: string | null
  sudah_selesai: boolean
  bisa_dibatalkan: boolean
  tim: TimApi
  topik: TopikKonsultasi
  judul_karya: string | null
}

/** sudah_lewat: waktu mulai sudah lewat, jadwal tidak bisa dipesan lagi. */
export type StatusJadwal = 'kosong' | 'dipesan' | 'sudah_lewat'

/** Jadwal di halaman pemenang. Pemesan hanya berisi nama, topik, dan pertanyaan (tanpa email). */
export interface JadwalTim {
  slot_id: number
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  link_meeting: string
  status: StatusJadwal
  /** true bila jadwal punya riwayat pemesanan (termasuk yang dibatalkan): jam tidak bisa diubah/dihapus. */
  pernah_dipesan: boolean
  pesanan: { konsultasi_id: number; nama_pemesan: string; nama_topik: string; pertanyaan: string | null } | null
}

/** Sesi booking di jadwal tim, untuk tab Sesi Booking pemenang. */
export interface SesiTim {
  konsultasi_id: number
  status: StatusKonsultasi
  pertanyaan: string | null
  dibuat_pada: string
  dibatalkan_oleh: PembatalSesi
  alasan_batal: string | null
  slot_id: number
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  link_meeting: string
  nama_pemesan: string
  nama_topik: string
  sudah_selesai: boolean
  bisa_dibatalkan: boolean
}

/** Hasil aksi yang bisa gagal karena validasi. */
export type Hasil<T = undefined> = { ok: true; data: T } | { ok: false; pesan: string }

/**
 * Tipe data KARSA. Nama field disamakan dengan nama kolom database (snake_case) dan
 * bentuk response JSON api/*. Tidak ada lagi data tiruan di frontend.
 */

export type Peran = 'user' | 'pemenang' | 'admin'
export type StatusAkun = 'aktif' | 'nonaktif'

/** Pengguna yang sedang login, dari API (auth/saya.php). Tidak pernah berisi kata sandi. */
export interface PenggunaSesi {
  pengguna_id: number
  nama: string
  email: string
  peran: Peran
}

export type KategoriLomba = 'BCC' | 'BPC'

/** Urutan tampil kategori (filter katalog) + nama panjangnya. */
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
/** 'disetujui' = tayang, 'dihapus' = diturunkan, 'menunggu' = draf. */
export type StatusKarya = 'menunggu' | 'disetujui' | 'ditolak' | 'dihapus'

export interface TopikKonsultasi {
  topik_id: number
  nama_topik: string
}

export type StatusKonsultasi = 'terjadwal' | 'dibatalkan'
/** Siapa yang membatalkan sesi; null bila belum dibatalkan (atau data lama sebelum kolom ini ada). */
export type PembatalSesi = 'user' | 'pemenang' | null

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
  karya: { karya_id: number; judul: string; peringkat: Peringkat }[]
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

/** Ringkasan angka di halaman admin (api/admin/statistik.php). */
export interface StatistikAdmin {
  laporan_baru: number
  karya_tayang: number
  akun_pemenang: number
}

export type StatusLaporan = 'menunggu' | 'selesai'
export type KeputusanLaporan = 'hapus' | 'abaikan'

/** Laporan untuk admin. Dikenali lewat pasangan pengguna_id + karya_id (primary key tabel laporan). */
export interface LaporanAdmin {
  /** "pengguna_id-karya_id", untuk key React. */
  kunci: string
  pengguna_id: number
  karya_id: number
  alasan: string
  status: StatusLaporan
  keputusan: KeputusanLaporan | null
  dibuat_pada: string
  nama_pelapor: string
  karya: { karya_id: number; judul: string; status: StatusKarya }
  tim: { nama_tim: string; kampus: string }
  nama_lomba: string
  /** Jumlah laporan yang belum diproses untuk karya yang sama. */
  laporan_menunggu_karya_ini: number
}

/** Akun pemenang untuk admin (api/admin/pemenang.php). */
export interface AkunPemenangAdmin {
  pengguna_id: number
  nama: string
  email: string
  status_akun: StatusAkun
  dibuat_pada: string
  tim: TimApi | null
}

import type {
  AkunPemenangAdmin,
  DataBooking,
  JadwalTim,
  KaryaDetail,
  KaryaKatalog,
  LaporanAdmin,
  PenggunaSesi,
  SesiSaya,
  SesiTim,
  StatistikAdmin,
  StatusAkun,
  TimApi,
  TopikKonsultasi,
} from '../types/karsa'

/**
 * Pemanggil API PHP. Saat development, Vite meneruskan /api/* ke http://localhost:8080
 * (lihat vite.config.ts), jadi cookie session tetap satu origin dengan halaman React.
 */
const DASAR = '/api'

/** Galat dari API: status HTTP, pesan untuk ditampilkan, dan galat per kolom (422/409). */
export class ApiError extends Error {
  readonly status: number
  readonly galat: Record<string, string>

  constructor(status: number, pesan: string, galat: Record<string, string> = {}) {
    super(pesan)
    this.name = 'ApiError'
    this.status = status
    this.galat = galat
  }
}

const isObjek = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null

type Metode = 'GET' | 'POST' | 'PUT' | 'DELETE'

async function panggil<T>(jalur: string, opsi: { method?: Metode; body?: unknown } = {}): Promise<T> {
  const adaBody = opsi.body !== undefined
  let res: Response
  try {
    res = await fetch(DASAR + jalur, {
      method: opsi.method ?? 'GET',
      credentials: 'same-origin',
      headers: adaBody ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
      body: adaBody ? JSON.stringify(opsi.body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.')
  }

  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    /* body kosong atau bukan JSON (misalnya proxy gagal karena container API mati) */
  }

  if (!res.ok) {
    const pesan =
      isObjek(data) && typeof data.pesan === 'string'
        ? data.pesan
        : res.status >= 500
          ? 'Server API belum berjalan atau sedang bermasalah. Pastikan container Docker aktif.'
          : `Permintaan gagal (kode ${res.status}).`
    const galat = isObjek(data) && isObjek(data.galat) ? (data.galat as Record<string, string>) : {}
    throw new ApiError(res.status, pesan, galat)
  }
  return data as T
}

export const apiAuth = {
  /** Siapa yang sedang login (null bila belum). */
  saya: () => panggil<{ pengguna: PenggunaSesi | null }>('/auth/saya.php').then((d) => d.pengguna),

  masuk: (email: string, kata_sandi: string) =>
    panggil<{ pengguna: PenggunaSesi }>('/auth/masuk.php', { method: 'POST', body: { email, kata_sandi } }).then(
      (d) => d.pengguna,
    ),

  daftar: (input: { nama: string; email: string; kata_sandi: string }) =>
    panggil<{ pengguna: PenggunaSesi }>('/auth/daftar.php', { method: 'POST', body: input }).then((d) => d.pengguna),

  keluar: () => panggil<{ pesan: string }>('/auth/keluar.php', { method: 'POST' }).then(() => undefined),
}

/** Data publik: katalog, detail karya, dan jadwal kosong sebuah tim. */
export const apiKatalog = {
  daftar: () => panggil<{ karya: KaryaKatalog[] }>('/katalog/daftar.php').then((d) => d.karya),
  detail: (id: number) => panggil<{ karya: KaryaDetail }>(`/katalog/detail.php?id=${id}`).then((d) => d.karya),
  jadwal: (timId: number) => panggil<DataBooking>(`/katalog/jadwal.php?tim_id=${timId}`),
  topik: () => panggil<{ topik: TopikKonsultasi[] }>('/katalog/topik.php').then((d) => d.topik),
}

export interface InputPesan {
  slot_id: number
  topik_id: number
  pertanyaan: string
}

/** Peserta (user): memesan jadwal dan Sesi Saya. */
export const apiSesi = {
  saya: () => panggil<{ sesi: SesiSaya[] }>('/sesi/saya.php').then((d) => d.sesi),
  pesan: (input: InputPesan) =>
    panggil<{ konsultasi: { konsultasi_id: number } }>('/sesi/pesan.php', { method: 'POST', body: input }).then(
      (d) => d.konsultasi,
    ),
  /** Alasan boleh kosong untuk pembatalan oleh peserta. */
  batal: (konsultasi_id: number, alasan = '') =>
    panggil<{ pesan: string }>('/sesi/batal.php', { method: 'POST', body: { konsultasi_id, alasan } }).then(() => undefined),
}

export const apiLaporan = {
  kirim: (karya_id: number, alasan: string) =>
    panggil<{ pesan: string }>('/laporan/kirim.php', { method: 'POST', body: { karya_id, alasan } }).then(() => undefined),
}

export interface InputJadwal {
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  link_meeting: string
}

/** Pemenang: jadwal dan sesi booking timnya sendiri. */
export const apiPemenang = {
  jadwal: () => panggil<{ tim: TimApi; jadwal: JadwalTim[] }>('/pemenang/jadwal.php'),
  tambah: (input: InputJadwal) =>
    panggil<{ jadwal: JadwalTim }>('/pemenang/jadwal_tambah.php', { method: 'POST', body: input }).then((d) => d.jadwal),
  ubah: (slotId: number, input: InputJadwal) =>
    panggil<{ jadwal: JadwalTim }>(`/pemenang/jadwal_ubah.php?id=${slotId}`, { method: 'PUT', body: input }).then(
      (d) => d.jadwal,
    ),
  hapus: (slotId: number) =>
    panggil<{ pesan: string }>(`/pemenang/jadwal_hapus.php?id=${slotId}`, { method: 'DELETE' }).then(() => undefined),
  gantiLink: (slotId: number, link_meeting: string) =>
    panggil<{ jadwal: JadwalTim }>(`/pemenang/jadwal_link.php?id=${slotId}`, {
      method: 'PUT',
      body: { link_meeting },
    }).then((d) => d.jadwal),
  sesi: () => panggil<{ sesi: SesiTim[] }>('/pemenang/sesi.php').then((d) => d.sesi),
  /** Alasan wajib: ditampilkan ke pemesan di Sesi Saya. */
  batalkanSesi: (konsultasi_id: number, alasan: string) =>
    panggil<{ pesan: string }>('/pemenang/sesi_batal.php', { method: 'POST', body: { konsultasi_id, alasan } }).then(
      () => undefined,
    ),
}

/** Admin: laporan karya dan akun pemenang. */
export const apiAdmin = {
  statistik: () => panggil<StatistikAdmin>('/admin/statistik.php'),
  laporan: () => panggil<{ menunggu: LaporanAdmin[]; selesai: LaporanAdmin[] }>('/admin/laporan.php'),
  prosesLaporan: (laporan: Pick<LaporanAdmin, 'pengguna_id' | 'karya_id'>, aksi: 'turunkan' | 'abaikan') =>
    panggil<{ pesan: string; laporan_ditutup: number }>('/admin/laporan_proses.php', {
      method: 'POST',
      body: { pengguna_id: laporan.pengguna_id, karya_id: laporan.karya_id, aksi },
    }),
  /** Karya yang diturunkan ('dihapus') kembali tayang ('disetujui'); riwayat laporan tidak berubah. */
  tayangkanLagi: (karya_id: number) =>
    panggil<{ pesan: string }>('/admin/karya_tayang.php', { method: 'POST', body: { karya_id } }),
  pemenang: () => panggil<{ akun: AkunPemenangAdmin[] }>('/admin/pemenang.php').then((d) => d.akun),
  ubahStatusPemenang: (pengguna_id: number, status_akun: StatusAkun) =>
    panggil<{ pesan: string }>('/admin/pemenang_status.php', { method: 'POST', body: { pengguna_id, status_akun } }),
}

/** Pesan galat yang aman ditampilkan, dari apa pun yang dilempar. */
export const pesanGalat = (e: unknown) => (e instanceof ApiError ? e.message : 'Terjadi kesalahan. Coba lagi.')

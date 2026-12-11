import type { PenggunaSesi } from '../types/karsa'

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

async function panggil<T>(jalur: string, opsi: { method?: 'GET' | 'POST'; body?: unknown } = {}): Promise<T> {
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

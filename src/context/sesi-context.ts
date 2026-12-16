import { createContext, useContext } from 'react'
import type { PenggunaSesi } from '../types/karsa'

export interface InputDaftar {
  nama: string
  email: string
  kata_sandi: string
}

/** Status login dari API (cookie session). Semua data lain diambil langsung dari API per halaman. */
export interface SesiContextValue {
  /** Pengguna yang sedang login menurut API (auth/saya.php), atau null. */
  penggunaAktif: PenggunaSesi | null
  /** true selama pengecekan sesi pertama ke API belum selesai. */
  memuatSesi: boolean
  /** Melempar ApiError bila gagal. */
  masuk: (email: string, kata_sandi: string) => Promise<PenggunaSesi>
  /** Daftar akun user lalu langsung masuk. */
  daftar: (input: InputDaftar) => Promise<PenggunaSesi>
  keluar: () => Promise<void>
  /** true saat server/database tidak tersedia (cek sesi gagal, atau permintaan terakhir gagal karena gangguan). */
  layananTerganggu: boolean
  /** Cek ulang status login ke API (tombol "Coba lagi" di banner dan halaman berperan). */
  cekUlang: () => Promise<void>
}

export const SesiContext = createContext<SesiContextValue | null>(null)

export function useSesi(): SesiContextValue {
  const ctx = useContext(SesiContext)
  if (!ctx) throw new Error('useSesi harus dipakai di dalam <SesiProvider>')
  return ctx
}

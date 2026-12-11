import { createContext, useContext } from 'react'
import type {
  Hasil,
  KarsaDB,
  Karya,
  KategoriLomba,
  Konsultasi,
  Lomba,
  Pengguna,
  PenggunaSesi,
  Peringkat,
  SlotKonsultasi,
  StatusAkun,
  Tim,
  TingkatLomba,
  TopikKonsultasi,
} from '../types/karsa'

export interface InputDaftar {
  nama: string
  email: string
  kata_sandi: string
}

export interface InputLombaBaru {
  nama_lomba: string
  penyelenggara: string
  kategori: KategoriLomba
  tingkat: TingkatLomba
  tahun: number
}

export interface InputKarya {
  judul: string
  peringkat: Peringkat
  lomba: { lomba_id: number } | { baru: InputLombaBaru }
  ringkasan: string
  analisis_kemenangan: string
  file_bukti: string
  file_cuplikan: string | null
  link_pengumuman: string | null
  izin_publikasi: boolean
}

export interface InputSlot {
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  link_meeting: string
}

export interface InputBooking {
  slot_id: number
  topik_id: number
  pertanyaan: string
}

export interface InputAkunPemenang {
  nama: string
  email: string
  kata_sandi: string
  tim: { tim_id: number } | { baru: { nama_tim: string; kampus: string; foto_url: string } }
}

export interface KarsaContextValue {
  db: KarsaDB
  /** Pengguna yang sedang login menurut API (auth/saya.php), atau null. */
  penggunaAktif: PenggunaSesi | null
  /** true selama pengecekan sesi pertama ke API belum selesai. */
  memuatSesi: boolean
  /** Tim milik akun pemenang yang sedang login (masih dari data tiruan). */
  timSaya: Tim | null

  // Autentikasi (API PHP). Melempar ApiError bila gagal.
  masuk: (email: string, kata_sandi: string) => Promise<PenggunaSesi>
  /** Daftar akun user lalu langsung masuk. */
  daftar: (input: InputDaftar) => Promise<PenggunaSesi>
  keluar: () => Promise<void>
  /** Mengembalikan data tiruan (karya, slot, dll.) ke awal. Tidak memengaruhi login. */
  resetDemo: () => void

  // Pencarian data
  cariTim: (id: number) => Tim | undefined
  cariLomba: (id: number) => Lomba | undefined
  cariKarya: (id: number) => Karya | undefined
  cariPengguna: (id: number) => Pengguna | undefined
  cariSlot: (id: number) => SlotKonsultasi | undefined
  cariTopik: (id: number) => TopikKonsultasi | undefined
  /** Booking aktif (terjadwal) yang mengunci slot, bila ada. */
  bookingAktifSlot: (slotId: number) => Konsultasi | undefined

  // Peserta (user)
  bookingSlot: (input: InputBooking) => Hasil<Konsultasi>
  batalkanKonsultasi: (konsultasiId: number) => Hasil
  laporkanKarya: (karyaId: number, alasan: string) => Hasil

  // Pemenang
  unggahKarya: (input: InputKarya) => Hasil<Karya>
  tambahSlot: (input: InputSlot) => Hasil<SlotKonsultasi>
  hapusSlot: (slotId: number) => Hasil

  // Admin
  setujuiKarya: (karyaId: number) => Hasil
  tolakKarya: (karyaId: number, alasan: string) => Hasil
  putuskanLaporan: (laporanId: number, keputusan: 'hapus' | 'abaikan') => Hasil
  buatAkunPemenang: (input: InputAkunPemenang) => Hasil<Pengguna>
  ubahStatusAkun: (penggunaId: number, status: StatusAkun) => Hasil
}

export const KarsaContext = createContext<KarsaContextValue | null>(null)

export function useKarsa(): KarsaContextValue {
  const ctx = useContext(KarsaContext)
  if (!ctx) throw new Error('useKarsa harus dipakai di dalam <KarsaProvider>')
  return ctx
}

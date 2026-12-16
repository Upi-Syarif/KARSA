import type { ApiError } from '../../lib/api'
import { Kosong } from './Kosong'

/** Penanda data sedang dimuat dari API (diumumkan ke pembaca layar). */
export function Memuat({ teks = 'Memuat data...', className }: { teks?: string; className?: string }) {
  return (
    <p role="status" className={className ?? 'py-16 text-center text-sm text-slate-600'}>
      {teks}
    </p>
  )
}

/**
 * Data gagal dimuat: pesan + tombol coba lagi. Layanan tidak tersedia (server/database mati, jaringan,
 * timeout) dibedakan dari galat biasa, supaya pengguna tahu masalahnya sementara dan bukan dari dirinya.
 */
export function GagalMuat({ galat, onCobaLagi }: { galat: ApiError; onCobaLagi: () => void }) {
  return (
    <Kosong
      judul={galat.tidakTersedia ? 'Layanan sedang tidak tersedia' : 'Data belum bisa dimuat'}
      aksi={
        <button type="button" onClick={onCobaLagi} className="btn btn-navy">
          Coba lagi
        </button>
      }
    >
      {galat.message}
    </Kosong>
  )
}

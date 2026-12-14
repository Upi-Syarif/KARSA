import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { formatWaktuSingkat, labelTim } from '../../lib/format'
import type { Laporan, StatusKarya } from '../../types/karsa'
import { Modal } from '../ui/Modal'

/** Status karya ditulis sebagai teks, bukan badge berwarna. */
const STATUS_KARYA: Record<StatusKarya, string> = {
  disetujui: 'Tayang',
  menunggu: 'Menunggu',
  ditolak: 'Ditolak',
  dihapus: 'Diturunkan',
}

/**
 * Tab "Laporan Karya": laporan mengalir langsung di atas kertas bergrid, dipisah garis tipis
 * (gaya halaman detail karya). Laporan yang sudah diproses dilipat di bawah.
 */
export function DaftarLaporan() {
  const { db, cariKarya, cariTim, cariPengguna, putuskanLaporan } = useKarsa()
  const { tampilkan } = useToast()
  const [akanDihapus, setAkanDihapus] = useState<Laporan | null>(null)
  const [tampilRiwayat, setTampilRiwayat] = useState(false)

  const menunggu = db.laporan.filter((l) => l.status === 'menunggu').sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada))
  const selesai = db.laporan.filter((l) => l.status === 'selesai').sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))

  const putuskan = (l: Laporan, keputusan: 'hapus' | 'abaikan') => {
    const hasil = putuskanLaporan(l.laporan_id, keputusan)
    if (!hasil.ok) return tampilkan(hasil.pesan, 'galat')
    tampilkan(
      keputusan === 'hapus' ? 'Karya diturunkan dari katalog. Datanya tetap tersimpan dengan status "dihapus".' : 'Laporan diabaikan.',
      'info',
    )
  }

  const baris = (l: Laporan) => {
    const karya = cariKarya(l.karya_id)
    const tim = karya ? cariTim(karya.tim_id) : undefined
    const pelapor = cariPengguna(l.pengguna_id)
    const jumlahLaporan = db.laporan.filter((x) => x.karya_id === l.karya_id && x.status === 'menunggu').length
    const tayang = karya?.status === 'disetujui'
    return (
      <li key={l.laporan_id} className="py-6">
        <p className="text-xs text-slate-600">
          Laporan #{l.laporan_id} · {formatWaktuSingkat(l.dibuat_pada)} · oleh {pelapor?.nama ?? `Peserta #${l.pengguna_id}`}
          {l.status === 'menunggu' && jumlahLaporan > 1 && (
            <span className="font-semibold text-navy"> · {jumlahLaporan} laporan untuk karya ini</span>
          )}
        </p>
        {tayang ? (
          <Link
            to={`/karya/${karya.karya_id}`}
            target="_blank"
            className="mt-1 inline-block text-lg leading-snug font-bold text-navy hover:underline"
          >
            {karya.judul}
            <span className="sr-only"> (buka di tab baru)</span>
          </Link>
        ) : (
          <p className="mt-1 text-lg leading-snug font-bold text-navy">{karya?.judul ?? 'Karya tidak ditemukan'}</p>
        )}
        <p className="text-sm text-slate-600">
          {tim && (
            <>
              oleh {labelTim(tim.nama_tim)} · {tim.kampus} ·{' '}
            </>
          )}
          {karya && <>Status: {STATUS_KARYA[karya.status]}</>}
        </p>

        <blockquote className="my-3 border-l-2 border-navy/30 py-0.5 pl-4 text-sm text-slate-700">“{l.alasan}”</blockquote>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {l.status === 'menunggu' ? (
            <>
              <button
                type="button"
                onClick={() => setAkanDihapus(l)}
                className="min-h-9 rounded-md bg-navy px-4 py-2 text-xs font-medium text-white hover:bg-navy/90"
              >
                Turunkan karya
              </button>
              <button
                type="button"
                onClick={() => putuskan(l, 'abaikan')}
                className="min-h-9 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Abaikan laporan
              </button>
            </>
          ) : (
            <p className="text-xs text-slate-600">
              Keputusan: <span className="font-semibold text-navy">{l.keputusan === 'hapus' ? 'karya diturunkan' : 'laporan diabaikan'}</span>
            </p>
          )}
          {tayang && (
            <Link
              to={`/karya/${karya.karya_id}`}
              target="_blank"
              className="ml-1 inline-flex min-h-9 items-center text-xs font-medium text-navy hover:underline"
            >
              Buka karya <span aria-hidden>&nbsp;↗</span>
              <span className="sr-only"> (tab baru)</span>
            </Link>
          )}
        </div>
      </li>
    )
  }

  const karyaHapus = akanDihapus ? cariKarya(akanDihapus.karya_id) : undefined

  return (
    <>
      {menunggu.length === 0 ? (
        <p className="py-10 text-sm text-slate-600">Tidak ada laporan baru. Laporan dari peserta tentang karya di katalog akan muncul di sini.</p>
      ) : (
        <ul className="divide-y divide-slate-200">{menunggu.map(baris)}</ul>
      )}

      {selesai.length > 0 && (
        <div className="border-t border-slate-200">
          <button
            type="button"
            onClick={() => setTampilRiwayat((v) => !v)}
            aria-expanded={tampilRiwayat}
            className="flex min-h-11 items-center gap-2 pt-4 text-xs text-slate-600 hover:text-navy"
          >
            <span aria-hidden>{tampilRiwayat ? '▾' : '▸'}</span> Laporan yang sudah diproses ({selesai.length})
          </button>
          {tampilRiwayat && <ul className="divide-y divide-slate-200">{selesai.map(baris)}</ul>}
        </div>
      )}

      <Modal
        terbuka={!!akanDihapus}
        onTutup={() => setAkanDihapus(null)}
        judul="Turunkan karya dari katalog?"
        deskripsi={
          <>
            <strong>{karyaHapus?.judul}</strong> akan hilang dari katalog dan statusnya berubah menjadi "dihapus". Data karya tetap
            tersimpan. Laporan lain untuk karya ini ikut ditandai selesai.
          </>
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn btn-outline" onClick={() => setAkanDihapus(null)} data-autofocus>
            Batal
          </button>
          <button
            className="btn btn-navy"
            onClick={() => {
              if (akanDihapus) putuskan(akanDihapus, 'hapus')
              setAkanDihapus(null)
            }}
          >
            Ya, turunkan karya
          </button>
        </div>
      </Modal>
    </>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { formatWaktuSingkat, labelTim } from '../../lib/format'
import type { Laporan } from '../../types/karsa'
import { Modal } from '../ui/Modal'

/**
 * Tab "Laporan karya": tiap laporan satu baris arsip (karya, pelapor, kutipan, aksi satu baris).
 * Laporan yang sudah diproses dilipat di baris paling bawah lembar.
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
    return (
      <li key={l.laporan_id} className="px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0">
            {karya?.status === 'disetujui' ? (
              <Link
                to={`/karya/${karya.karya_id}`}
                target="_blank"
                className="font-semibold leading-snug text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy"
              >
                {karya.judul} <span aria-hidden>↗</span>
                <span className="sr-only"> (buka di tab baru)</span>
              </Link>
            ) : (
              <p className="font-semibold leading-snug text-navy">
                {karya?.judul ?? 'Karya tidak ditemukan'}
                {karya?.status === 'dihapus' && <span className="font-normal text-slate-600"> · sudah diturunkan</span>}
              </p>
            )}
            {tim && (
              <p className="mt-0.5 text-sm text-slate-600">
                {labelTim(tim.nama_tim)} · {tim.kampus}
              </p>
            )}
          </div>
          <p className="shrink-0 text-xs text-slate-600 sm:pt-1 sm:text-right">
            {formatWaktuSingkat(l.dibuat_pada)} · {pelapor?.nama ?? `Peserta #${l.pengguna_id}`}
            {l.status === 'menunggu' && jumlahLaporan > 1 && (
              <span className="block font-semibold text-navy">{jumlahLaporan} laporan untuk karya ini</span>
            )}
          </p>
        </div>

        <blockquote className="mt-2 rounded border border-navy/10 bg-kertas/70 px-3.5 py-2.5 text-sm text-slate-700">“{l.alasan}”</blockquote>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {l.status === 'menunggu' ? (
            <>
              <button
                type="button"
                onClick={() => setAkanDihapus(l)}
                className="min-h-9 rounded bg-navy px-3 py-1.5 text-xs font-medium text-white hover:bg-navy/90"
              >
                Turunkan karya
              </button>
              <button
                type="button"
                onClick={() => putuskan(l, 'abaikan')}
                className="min-h-9 rounded border border-navy/20 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-kertas"
              >
                Abaikan laporan
              </button>
            </>
          ) : (
            <p className="text-xs text-slate-600">
              Keputusan: <span className="font-semibold text-navy">{l.keputusan === 'hapus' ? 'karya diturunkan' : 'laporan diabaikan'}</span>
            </p>
          )}
        </div>
      </li>
    )
  }

  const karyaHapus = akanDihapus ? cariKarya(akanDihapus.karya_id) : undefined

  return (
    <>
      {menunggu.length === 0 ? (
        <p className="px-4 py-12 text-center text-sm text-slate-600 sm:px-6">
          Tidak ada laporan baru. Laporan dari peserta tentang karya di katalog akan muncul di sini.
        </p>
      ) : (
        <ul className="divide-y divide-navy/10">{menunggu.map(baris)}</ul>
      )}

      {selesai.length > 0 && (
        <div className="border-t border-navy/15 bg-kertas/50">
          <button
            type="button"
            onClick={() => setTampilRiwayat((v) => !v)}
            aria-expanded={tampilRiwayat}
            className="flex min-h-11 w-full items-center gap-2 px-4 py-3 text-left text-xs text-slate-600 hover:text-navy sm:px-6"
          >
            <span aria-hidden>{tampilRiwayat ? '▾' : '▸'}</span> Laporan yang sudah diproses ({selesai.length})
          </button>
          {tampilRiwayat && <ul className="divide-y divide-navy/10 border-t border-navy/10 bg-white">{selesai.map(baris)}</ul>}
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

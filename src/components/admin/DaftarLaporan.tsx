import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { cx, formatWaktuSingkat } from '../../lib/format'
import type { Laporan } from '../../types/karsa'
import { StatusKaryaBadge } from '../ui/Badge'
import { IkonBendera, IkonTautan } from '../ui/Ikon'
import { Kosong } from '../ui/Kosong'
import { Modal } from '../ui/Modal'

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

  const kartu = (l: Laporan) => {
    const karya = cariKarya(l.karya_id)
    const tim = karya ? cariTim(karya.tim_id) : undefined
    const pelapor = cariPengguna(l.pengguna_id)
    const jumlahLaporan = db.laporan.filter((x) => x.karya_id === l.karya_id && x.status === 'menunggu').length
    return (
      <li key={l.laporan_id} className={cx('kartu p-4 sm:p-5', l.status === 'menunggu' && 'border-l-4 border-l-red-400')}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                <IkonBendera size={13} /> Laporan #{l.laporan_id}
              </span>
              <span>· {formatWaktuSingkat(l.dibuat_pada)}</span>
              <span>· oleh {pelapor?.nama ?? `Peserta #${l.pengguna_id}`}</span>
              {l.status === 'menunggu' && jumlahLaporan > 1 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 font-bold text-red-800">{jumlahLaporan} laporan untuk karya ini</span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-sans font-bold leading-snug tracking-normal text-navy">{karya?.judul ?? 'Karya tidak ditemukan'}</h3>
                {karya && <StatusKaryaBadge status={karya.status} />}
              </div>
              {tim && (
                <p className="text-sm text-slate-500">
                  Tim {tim.nama_tim} · {tim.kampus}
                </p>
              )}
            </div>
            <blockquote className="rounded-xl bg-paper px-4 py-3 text-sm text-slate-700">“{l.alasan}”</blockquote>
          </div>

          {l.status === 'menunggu' ? (
            <div className="flex flex-col gap-2 sm:flex-row lg:w-52 lg:flex-col">
              {karya?.status === 'disetujui' && (
                <Link to={`/karya/${karya.karya_id}`} target="_blank" className="btn btn-sm btn-ghost border border-slate-200">
                  <IkonTautan size={14} /> Buka karya
                </Link>
              )}
              <button onClick={() => setAkanDihapus(l)} className="btn btn-sm btn-danger">
                Hapus Karya
              </button>
              <button onClick={() => putuskan(l, 'abaikan')} className="btn btn-sm btn-outline">
                Abaikan Laporan
              </button>
            </div>
          ) : (
            <span
              className={cx(
                'self-start rounded-full px-3 py-1 text-xs font-bold',
                l.keputusan === 'hapus' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-600',
              )}
            >
              {l.keputusan === 'hapus' ? 'Karya dihapus' : 'Diabaikan'}
            </span>
          )}
        </div>
      </li>
    )
  }

  const karyaHapus = akanDihapus ? cariKarya(akanDihapus.karya_id) : undefined

  return (
    <div className="space-y-8">
      {menunggu.length === 0 ? (
        <Kosong judul="Tidak ada laporan baru">Laporan dari peserta tentang karya di katalog akan muncul di sini.</Kosong>
      ) : (
        <ul className="space-y-4">{menunggu.map(kartu)}</ul>
      )}

      {selesai.length > 0 && (
        <div>
          <button onClick={() => setTampilRiwayat((v) => !v)} className="min-h-11 text-sm font-semibold text-slate-600 hover:text-navy" aria-expanded={tampilRiwayat}>
            {tampilRiwayat ? '▾' : '▸'} Laporan yang sudah diproses ({selesai.length})
          </button>
          {tampilRiwayat && <ul className="mt-3 space-y-3 opacity-80">{selesai.map(kartu)}</ul>}
        </div>
      )}

      <Modal
        terbuka={!!akanDihapus}
        onTutup={() => setAkanDihapus(null)}
        judul="Hapus karya dari katalog?"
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
            className="btn btn-danger"
            onClick={() => {
              if (akanDihapus) putuskan(akanDihapus, 'hapus')
              setAkanDihapus(null)
            }}
          >
            Ya, hapus karya
          </button>
        </div>
      </Modal>
    </div>
  )
}

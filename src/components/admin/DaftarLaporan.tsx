import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../../context/toast-context'
import { apiAdmin, pesanGalat } from '../../lib/api'
import { formatWaktuSingkat, labelTim } from '../../lib/format'
import { useMuat } from '../../lib/useMuat'
import type { LaporanAdmin, StatusKarya } from '../../types/karsa'
import { Modal } from '../ui/Modal'
import { GagalMuat, Memuat } from '../ui/StatusMuat'

/** Status karya ditulis sebagai teks, bukan badge berwarna. */
const STATUS_KARYA: Record<StatusKarya, string> = {
  disetujui: 'Tayang',
  dihapus: 'Diturunkan',
  menunggu: 'Draf',
  ditolak: 'Ditolak',
}

/**
 * Tab "Laporan Karya": laporan dari database (api/admin/laporan.php) mengalir langsung di atas kertas
 * bergrid, dipisah garis tipis. "Turunkan karya" lewat dialog konfirmasi, "Abaikan laporan" langsung.
 */
export function DaftarLaporan({ onBerubah }: { onBerubah: () => void }) {
  const { tampilkan } = useToast()
  const data = useMuat(apiAdmin.laporan, 'admin-laporan')
  const [akanDiturunkan, setAkanDiturunkan] = useState<LaporanAdmin | null>(null)
  const [akanDitayangkan, setAkanDitayangkan] = useState<LaporanAdmin | null>(null)
  const [diproses, setDiproses] = useState<string | null>(null)
  const [tampilRiwayat, setTampilRiwayat] = useState(false)

  const proses = async (l: LaporanAdmin, aksi: 'turunkan' | 'abaikan') => {
    setDiproses(l.kunci)
    try {
      const hasil = await apiAdmin.prosesLaporan(l, aksi)
      tampilkan(
        aksi === 'turunkan'
          ? `Karya diturunkan dari katalog. ${hasil.laporan_ditutup} laporan untuk karya ini ditandai selesai.`
          : 'Laporan diabaikan.',
        'info',
      )
    } catch (e) {
      tampilkan(pesanGalat(e), 'galat')
    } finally {
      setDiproses(null)
      data.muatUlang()
      onBerubah()
    }
  }

  // Karya yang diturunkan lewat laporan bisa ditayangkan lagi; keputusan laporan tetap 'hapus'.
  const tayangkanLagi = async (l: LaporanAdmin) => {
    setDiproses(l.kunci)
    try {
      await apiAdmin.tayangkanLagi(l.karya.karya_id)
      tampilkan('Karya ditayangkan lagi.', 'info')
    } catch (e) {
      // 409 (sudah tayang / bukan karya yang diturunkan) atau 404: pesan dari API.
      tampilkan(pesanGalat(e), 'galat')
    } finally {
      setDiproses(null)
      data.muatUlang()
      onBerubah()
    }
  }

  if (data.memuat) return <Memuat teks="Memuat laporan..." />
  if (data.galat || !data.data) {
    return data.galat ? (
      <div className="pt-8">
        <GagalMuat galat={data.galat} onCobaLagi={data.muatUlang} />
      </div>
    ) : null
  }

  const { menunggu, selesai } = data.data

  const baris = (l: LaporanAdmin) => {
    const tayang = l.karya.status === 'disetujui'
    const sibuk = diproses === l.kunci
    return (
      <li key={l.kunci} className="py-6">
        <p className="text-xs text-slate-600">
          Laporan · {formatWaktuSingkat(l.dibuat_pada)} · oleh {l.nama_pelapor}
          {l.status === 'menunggu' && l.laporan_menunggu_karya_ini > 1 && (
            <span className="font-semibold text-navy"> · {l.laporan_menunggu_karya_ini} laporan untuk karya ini</span>
          )}
        </p>
        {tayang ? (
          <Link
            to={`/karya/${l.karya.karya_id}`}
            target="_blank"
            className="mt-1 inline-block text-lg leading-snug font-bold text-navy hover:underline"
          >
            {l.karya.judul}
            <span className="sr-only"> (buka di tab baru)</span>
          </Link>
        ) : (
          <p className="mt-1 text-lg leading-snug font-bold text-navy">{l.karya.judul}</p>
        )}
        <p className="text-sm text-slate-600">
          oleh {labelTim(l.tim.nama_tim)} · {l.tim.kampus}
        </p>
        <p className="text-sm text-slate-600">
          {l.nama_lomba} · Status: {STATUS_KARYA[l.karya.status]}
        </p>

        <blockquote className="my-3 border-l-2 border-navy/30 py-0.5 pl-4 text-sm text-slate-700">“{l.alasan}”</blockquote>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {l.status === 'menunggu' ? (
            <>
              <button
                type="button"
                disabled={sibuk}
                onClick={() => setAkanDiturunkan(l)}
                className="min-h-9 rounded-md bg-navy px-4 py-2 text-xs font-medium text-white hover:bg-navy/90 disabled:opacity-60"
              >
                Turunkan karya
              </button>
              <button
                type="button"
                disabled={sibuk}
                onClick={() => void proses(l, 'abaikan')}
                className="min-h-9 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {sibuk ? 'Memproses...' : 'Abaikan laporan'}
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-600">
                Keputusan:{' '}
                <span className="font-semibold text-navy">{l.keputusan === 'hapus' ? 'karya diturunkan' : 'laporan diabaikan'}</span>
              </p>
              {l.keputusan === 'hapus' && l.karya.status === 'dihapus' && (
                <button
                  type="button"
                  disabled={sibuk}
                  onClick={() => setAkanDitayangkan(l)}
                  className="min-h-9 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  {sibuk ? 'Memproses...' : 'Tayangkan lagi'}
                </button>
              )}
            </>
          )}
          {tayang && (
            <Link
              to={`/karya/${l.karya.karya_id}`}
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
        terbuka={!!akanDiturunkan}
        onTutup={() => setAkanDiturunkan(null)}
        judul="Turunkan karya dari katalog?"
        deskripsi={
          <>
            <strong>{akanDiturunkan?.karya.judul}</strong> akan hilang dari katalog dan statusnya menjadi "Diturunkan". Data karya
            tetap tersimpan. Laporan lain yang belum diproses untuk karya ini ikut ditandai selesai.
          </>
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn btn-outline" onClick={() => setAkanDiturunkan(null)} data-autofocus>
            Batal
          </button>
          <button
            className="btn btn-navy"
            onClick={() => {
              if (akanDiturunkan) void proses(akanDiturunkan, 'turunkan')
              setAkanDiturunkan(null)
            }}
          >
            Ya, turunkan karya
          </button>
        </div>
      </Modal>

      <Modal
        terbuka={!!akanDitayangkan}
        onTutup={() => setAkanDitayangkan(null)}
        judul="Tayangkan lagi karya ini?"
        deskripsi={
          <>
            Karya akan muncul kembali di katalog. <strong>{akanDitayangkan?.karya.judul}</strong> statusnya kembali "Tayang";
            riwayat laporan dan keputusannya tetap tercatat.
          </>
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn btn-outline" onClick={() => setAkanDitayangkan(null)} data-autofocus>
            Batal
          </button>
          <button
            className="btn btn-navy"
            onClick={() => {
              if (akanDitayangkan) void tayangkanLagi(akanDitayangkan)
              setAkanDitayangkan(null)
            }}
          >
            Ya, tayangkan lagi
          </button>
        </div>
      </Modal>
    </>
  )
}

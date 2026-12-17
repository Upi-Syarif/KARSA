import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../../context/toast-context'
import { apiAdmin, pesanGalat } from '../../lib/api'
import { formatWaktuSingkat, labelTim } from '../../lib/format'
import { useMuat } from '../../lib/useMuat'
import type { LaporanAdmin, StatusKarya } from '../../types/karsa'
import { Modal } from '../ui/Modal'
import { GagalMuat, Memuat } from '../ui/StatusMuat'

// Gaya tabel datar (dipakai juga di tab Akun Pemenang).
const WADAH = 'overflow-x-auto rounded-md border border-slate-200 bg-white'
const THEAD = 'border-b border-[#14213D] bg-[#14213D]'
const TH = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-white'
const BARIS = 'hover:bg-slate-50/70'
const SEL = 'px-4 py-3 align-top text-sm'

/** Status karya ditulis sebagai teks, bukan badge berwarna. */
const STATUS_KARYA: Record<StatusKarya, string> = {
  disetujui: 'Tayang',
  dihapus: 'Diturunkan',
  menunggu: 'Draf',
  ditolak: 'Ditolak',
}

/**
 * Tab "Laporan Karya": dua tabel datar dari api/admin/laporan.php, yaitu laporan yang perlu ditinjau dan
 * laporan yang sudah diproses (bisa dilipat). "Turunkan" dan "Tayangkan lagi" lewat dialog konfirmasi,
 * "Abaikan" langsung.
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

  /** Sel karya: judul sebagai tautan ke detail (hanya bila masih tayang) + nama tim kecil. */
  const selKarya = (l: LaporanAdmin) => (
    <td className={SEL}>
      {l.karya.status === 'disetujui' ? (
        <Link to={`/karya/${l.karya.karya_id}`} target="_blank" className="font-medium text-navy hover:underline">
          {l.karya.judul}
          <span className="sr-only"> (buka di tab baru)</span>
        </Link>
      ) : (
        <span className="font-medium text-navy">{l.karya.judul}</span>
      )}
      <span className="mt-0.5 block text-xs text-slate-500">{labelTim(l.tim.nama_tim)}</span>
      {l.status === 'menunggu' && l.laporan_menunggu_karya_ini > 1 && (
        <span className="mt-0.5 block text-xs font-medium text-navy">{l.laporan_menunggu_karya_ini} laporan untuk karya ini</span>
      )}
    </td>
  )

  const selUmum = (l: LaporanAdmin) => (
    <>
      <td className={`${SEL} whitespace-nowrap text-slate-600`}>{formatWaktuSingkat(l.dibuat_pada)}</td>
      {selKarya(l)}
      <td className={`${SEL} whitespace-nowrap text-slate-700`}>{l.nama_pelapor}</td>
      <td className={`${SEL} min-w-40 max-w-xs text-slate-700`}>{l.alasan}</td>
    </>
  )

  return (
    <>
      <section aria-labelledby="judul-perlu-ditinjau" className="pt-6">
        <h2 id="judul-perlu-ditinjau" className="mb-3 text-sm font-semibold text-navy">
          Perlu ditinjau <span className="font-normal text-slate-600">({menunggu.length})</span>
        </h2>
        {menunggu.length === 0 ? (
          <p className="rounded-md border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-600">
            Tidak ada laporan baru. Laporan dari peserta tentang karya di katalog akan muncul di sini.
          </p>
        ) : (
          <div className={WADAH}>
            <table className="w-full min-w-[880px] text-left">
              <thead className={THEAD}>
                <tr>
                  {['Tanggal', 'Karya', 'Pelapor', 'Alasan', 'Status Karya', 'Aksi'].map((k) => (
                    <th key={k} scope="col" className={TH}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {menunggu.map((l) => {
                  const sibuk = diproses === l.kunci
                  return (
                    <tr key={l.kunci} className={BARIS}>
                      {selUmum(l)}
                      <td className={`${SEL} whitespace-nowrap text-slate-700`}>{STATUS_KARYA[l.karya.status]}</td>
                      <td className={SEL}>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => setAkanDiturunkan(l)}
                            className="rounded bg-navy px-3 py-1.5 text-xs font-medium text-white hover:bg-navy/90 disabled:opacity-60"
                          >
                            Turunkan
                          </button>
                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => void proses(l, 'abaikan')}
                            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                          >
                            {sibuk ? 'Memproses...' : 'Abaikan'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selesai.length > 0 && (
        <section className="mt-8">
          <button
            type="button"
            onClick={() => setTampilRiwayat((v) => !v)}
            aria-expanded={tampilRiwayat}
            aria-controls="tabel-laporan-diproses"
            className="mb-3 flex min-h-9 items-center gap-2 text-sm font-semibold text-navy hover:text-navy/70"
          >
            <span aria-hidden className="text-xs">{tampilRiwayat ? '▾' : '▸'}</span> Laporan yang sudah diproses{' '}
            <span className="font-normal text-slate-600">({selesai.length})</span>
          </button>
          {tampilRiwayat && (
            <div id="tabel-laporan-diproses" className={WADAH}>
              <table className="w-full min-w-[880px] text-left">
                <thead className={THEAD}>
                  <tr>
                    {['Tanggal', 'Karya', 'Pelapor', 'Alasan', 'Keputusan', 'Aksi'].map((k) => (
                      <th key={k} scope="col" className={TH}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selesai.map((l) => {
                    const sibuk = diproses === l.kunci
                    const bisaTayang = l.keputusan === 'hapus' && l.karya.status === 'dihapus'
                    return (
                      <tr key={l.kunci} className={BARIS}>
                        {selUmum(l)}
                        <td className={`${SEL} whitespace-nowrap text-slate-700`}>
                          {l.keputusan === 'hapus' ? 'Karya diturunkan' : 'Diabaikan'}
                        </td>
                        <td className={`${SEL} whitespace-nowrap`}>
                          {bisaTayang ? (
                            <button
                              type="button"
                              disabled={sibuk}
                              onClick={() => setAkanDitayangkan(l)}
                              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-slate-50 disabled:opacity-60"
                            >
                              {sibuk ? 'Memproses...' : 'Tayangkan lagi'}
                            </button>
                          ) : (
                            <span className="text-slate-400" aria-label="Tidak ada aksi">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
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
            className="btn btn-danger"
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

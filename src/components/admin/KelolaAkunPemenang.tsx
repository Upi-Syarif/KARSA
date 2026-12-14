import { useState } from 'react'
import { useToast } from '../../context/toast-context'
import { apiAdmin, pesanGalat } from '../../lib/api'
import { cx, formatWaktuSingkat } from '../../lib/format'
import { useMuat } from '../../lib/useMuat'
import type { AkunPemenangAdmin } from '../../types/karsa'
import { FotoTim } from '../ui/FotoTim'
import { Modal } from '../ui/Modal'
import { GagalMuat, Memuat } from '../ui/StatusMuat'

/**
 * Tab "Akun Pemenang": daftar akun dari api/admin/pemenang.php dan tombol aktif/nonaktif.
 * Akun dibuat lewat seed SQL / phpMyAdmin (tidak ada form di sini). Menonaktifkan hanya memblokir login;
 * jadwal dan sesi tim tidak diubah. Daftar mengalir langsung di atas kertas bergrid.
 */
export function KelolaAkunPemenang({ onBerubah }: { onBerubah: () => void }) {
  const { tampilkan } = useToast()
  const data = useMuat(apiAdmin.pemenang, 'admin-pemenang')
  const [akanDinonaktifkan, setAkanDinonaktifkan] = useState<AkunPemenangAdmin | null>(null)
  const [diproses, setDiproses] = useState<number | null>(null)

  const ubahStatus = async (a: AkunPemenangAdmin, status: 'aktif' | 'nonaktif') => {
    setDiproses(a.pengguna_id)
    try {
      const hasil = await apiAdmin.ubahStatusPemenang(a.pengguna_id, status)
      tampilkan(hasil.pesan, 'info')
    } catch (e) {
      tampilkan(pesanGalat(e), 'galat')
    } finally {
      setDiproses(null)
      data.muatUlang()
      onBerubah()
    }
  }

  if (data.memuat) return <Memuat teks="Memuat akun pemenang..." />
  if (data.galat || !data.data) {
    return data.galat ? (
      <div className="pt-8">
        <GagalMuat galat={data.galat} onCobaLagi={data.muatUlang} />
      </div>
    ) : null
  }

  const akun = data.data

  return (
    <div className="pt-8">
      <h2 className="flex items-baseline gap-2 pb-3 font-semibold text-navy">
        Akun pemenang <span className="text-sm font-normal text-slate-600">{akun.length}</span>
      </h2>
      {akun.length === 0 ? (
        <p className="border-t border-slate-200 py-10 text-sm text-slate-600">Belum ada akun pemenang.</p>
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {akun.map((a) => {
            const aktif = a.status_akun === 'aktif'
            const sibuk = diproses === a.pengguna_id
            return (
              <li
                key={a.pengguna_id}
                className="grid gap-3 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-6"
              >
                <div className="min-w-0">
                  <p className={cx('truncate font-medium', aktif ? 'text-ink' : 'text-slate-600')}>{a.nama}</p>
                  <p className="truncate text-xs text-slate-600">{a.email}</p>
                </div>
                {a.tim ? (
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FotoTim tim={a.tim} className="size-8 shrink-0 rounded" />
                    <div className="min-w-0">
                      <p className="truncate text-sm text-ink">{a.tim.nama_tim}</p>
                      <p className="truncate text-xs text-slate-600">{a.tim.kampus}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-red-700">Belum ditautkan ke tim</p>
                )}
                <div className="flex items-center justify-between gap-4 md:justify-end">
                  <p className="text-xs text-slate-600 md:text-right">
                    <StatusAkun aktif={aktif} />
                    <span className="block">Sejak {formatWaktuSingkat(a.dibuat_pada)}</span>
                  </p>
                  <button
                    type="button"
                    disabled={sibuk}
                    onClick={() => (aktif ? setAkanDinonaktifkan(a) : void ubahStatus(a, 'aktif'))}
                    className="min-h-9 shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    {sibuk ? 'Memproses...' : aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal
        terbuka={!!akanDinonaktifkan}
        onTutup={() => setAkanDinonaktifkan(null)}
        judul="Nonaktifkan akun ini?"
        deskripsi={
          <>
            <strong>{akanDinonaktifkan?.nama}</strong> tidak bisa masuk lagi, dan sesi login yang sedang berjalan ikut berakhir.
            Jadwal dan sesi booking timnya tidak diubah. Akun bisa diaktifkan kembali kapan saja.
          </>
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn btn-outline" onClick={() => setAkanDinonaktifkan(null)} data-autofocus>
            Batal
          </button>
          <button
            className="btn btn-navy"
            onClick={() => {
              if (akanDinonaktifkan) void ubahStatus(akanDinonaktifkan, 'nonaktif')
              setAkanDinonaktifkan(null)
            }}
          >
            Ya, nonaktifkan
          </button>
        </div>
      </Modal>
    </div>
  )
}

function StatusAkun({ aktif }: { aktif: boolean }) {
  return (
    // Teks status editorial (tanpa pill berwarna); titik menandai status akun yang sebenarnya.
    <span className={cx('inline-flex items-center gap-1.5 text-xs font-semibold', aktif ? 'text-navy' : 'text-slate-600')}>
      <span aria-hidden className={cx('size-1.5 rounded-full', aktif ? 'bg-gold' : 'bg-slate-400')} />
      {aktif ? 'Aktif' : 'Nonaktif'}
    </span>
  )
}

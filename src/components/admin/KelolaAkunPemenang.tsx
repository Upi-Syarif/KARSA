import { useState } from 'react'
import { useToast } from '../../context/toast-context'
import { apiAdmin, pesanGalat } from '../../lib/api'
import { cx, formatWaktuSingkat } from '../../lib/format'
import { useMuat } from '../../lib/useMuat'
import type { AkunPemenangAdmin } from '../../types/karsa'
import { Modal } from '../ui/Modal'
import { GagalMuat, Memuat } from '../ui/StatusMuat'

/**
 * Tab "Akun Pemenang": daftar akun dari api/admin/pemenang.php dan tombol aktif/nonaktif.
 * Akun dibuat lewat seed SQL / phpMyAdmin (tidak ada form di sini). Menonaktifkan hanya memblokir login;
 * jadwal dan sesi tim tidak diubah. Ditampilkan sebagai satu tabel datar.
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
    <div className="pt-6">
      <h2 className="mb-3 text-sm font-semibold text-navy">
        Akun pemenang <span className="font-normal text-slate-600">({akun.length})</span>
      </h2>
      {akun.length === 0 ? (
        <p className="rounded-md border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-600">
          Belum ada akun pemenang.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b border-[#14213D] bg-[#14213D]">
              <tr>
                {['Akun', 'Tim', 'Terdaftar', 'Status', 'Aksi'].map((k) => (
                  <th key={k} scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-white">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {akun.map((a) => {
                const aktif = a.status_akun === 'aktif'
                const sibuk = diproses === a.pengguna_id
                return (
                  <tr key={a.pengguna_id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 align-top text-sm">
                      <span className="block font-medium text-navy">{a.nama}</span>
                      <span className="mt-0.5 block text-xs text-slate-500">{a.email}</span>
                    </td>
                    <td className="px-4 py-3 align-top text-sm">
                      {a.tim ? (
                        <>
                          <span className="block text-slate-800">{a.tim.nama_tim}</span>
                          <span className="mt-0.5 block text-xs text-slate-500">{a.tim.kampus}</span>
                        </>
                      ) : (
                        <span className="text-xs text-red-700">Belum ditautkan ke tim</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top text-sm text-slate-600">
                      {formatWaktuSingkat(a.dibuat_pada)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top text-sm">
                      <span className={cx('inline-flex items-center gap-1.5', aktif ? 'text-slate-800' : 'text-slate-500')}>
                        <span aria-hidden className={cx('size-1.5 rounded-full', aktif ? 'bg-emerald-600' : 'bg-slate-400')} />
                        {aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top text-sm">
                      <button
                        type="button"
                        disabled={sibuk}
                        onClick={() => (aktif ? setAkanDinonaktifkan(a) : void ubahStatus(a, 'aktif'))}
                        className={cx(
                          'whitespace-nowrap rounded border px-3 py-1.5 text-xs font-medium disabled:opacity-60',
                          aktif
                            ? 'border-transparent bg-red-600 text-white hover:bg-red-700'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                        )}
                      >
                        {sibuk ? 'Memproses...' : aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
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
            className="btn btn-danger"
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


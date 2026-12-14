import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { cx, formatWaktuSingkat } from '../../lib/format'
import type { Pengguna } from '../../types/karsa'
import { FotoTim } from '../ui/FotoTim'

/**
 * Tab "Akun Pemenang": daftar akun pemenang dan tombol aktif/nonaktif.
 * Akun baru dibuat lewat seed SQL / phpMyAdmin, jadi tidak ada form pembuatan di sini.
 * Daftar mengalir langsung di atas kertas bergrid, dipisah garis tipis.
 */
export function KelolaAkunPemenang() {
  const { db, ubahStatusAkun } = useKarsa()
  const { tampilkan } = useToast()

  const akunPemenang = db.pengguna
    .filter((p) => p.peran === 'pemenang')
    .map((p) => {
      const relasi = db.anggota_tim.findLast((a) => a.pengguna_id === p.pengguna_id)
      return { p, tim: db.tim.find((t) => t.tim_id === relasi?.tim_id) }
    })
    .sort((a, b) => b.p.dibuat_pada.localeCompare(a.p.dibuat_pada))

  const toggle = (p: Pengguna) => {
    const status = p.status_akun === 'aktif' ? 'nonaktif' : 'aktif'
    const hasil = ubahStatusAkun(p.pengguna_id, status)
    tampilkan(hasil.ok ? `Akun ${p.nama} sekarang ${status}.` : hasil.pesan, hasil.ok ? 'info' : 'galat')
  }

  return (
    <div className="pt-8">
      <h2 className="flex items-baseline gap-2 pb-3 font-semibold text-navy">
        Akun pemenang <span className="text-sm font-normal text-slate-600">{akunPemenang.length}</span>
      </h2>
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        {akunPemenang.map(({ p, tim }) => {
          const aktif = p.status_akun === 'aktif'
          return (
            <li
              key={p.pengguna_id}
              className="grid gap-3 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-6"
            >
              <div className="min-w-0">
                <p className={cx('truncate font-medium', aktif ? 'text-ink' : 'text-slate-600')}>{p.nama}</p>
                <p className="truncate text-xs text-slate-600">{p.email}</p>
              </div>
              {tim ? (
                <div className="flex min-w-0 items-center gap-2.5">
                  <FotoTim tim={tim} className="size-8 shrink-0 rounded" />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">{tim.nama_tim}</p>
                    <p className="truncate text-xs text-slate-600">{tim.kampus}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-red-700">Belum ditautkan ke tim</p>
              )}
              <div className="flex items-center justify-between gap-4 md:justify-end">
                <p className="text-xs text-slate-600 md:text-right">
                  <StatusAkun aktif={aktif} />
                  <span className="block">Sejak {formatWaktuSingkat(p.dibuat_pada)}</span>
                </p>
                <button
                  type="button"
                  onClick={() => toggle(p)}
                  className="min-h-9 shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {aktif ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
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

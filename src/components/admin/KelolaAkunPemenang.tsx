import { useState, type FormEvent } from 'react'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { cx, formatWaktuSingkat } from '../../lib/format'
import type { Pengguna } from '../../types/karsa'
import { FotoTim } from '../ui/FotoTim'
import { IkonCentang, IkonTambah } from '../ui/Ikon'
import { PesanGalat } from '../ui/Pesan'

const awal = { nama: '', email: '', sandi: '', modeTim: 'ada' as 'ada' | 'baru', tim_id: '', nama_tim: '', kampus: '', foto_url: '' }

function sandiAcak() {
  const huruf = 'abcdefghjkmnpqrstuvwxyz23456789'
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => huruf[n % huruf.length]).join('')
}

export function KelolaAkunPemenang() {
  const { db, buatAkunPemenang, ubahStatusAkun } = useKarsa()
  const { tampilkan } = useToast()
  const [f, setF] = useState(awal)
  const [galat, setGalat] = useState<string | null>(null)
  const [dibuat, setDibuat] = useState<{ akun: Pengguna; sandi: string; tim: string } | null>(null)

  const akunPemenang = db.pengguna
    .filter((p) => p.peran === 'pemenang')
    .map((p) => {
      const relasi = db.anggota_tim.findLast((a) => a.pengguna_id === p.pengguna_id)
      return { p, tim: db.tim.find((t) => t.tim_id === relasi?.tim_id) }
    })
    .sort((a, b) => b.p.dibuat_pada.localeCompare(a.p.dibuat_pada))

  const kirim = (e: FormEvent) => {
    e.preventDefault()
    setGalat(null)
    if (f.modeTim === 'ada' && !f.tim_id) return setGalat('Pilih tim yang akan ditautkan.')
    const hasil = buatAkunPemenang({
      nama: f.nama,
      email: f.email,
      kata_sandi: f.sandi,
      tim: f.modeTim === 'ada' ? { tim_id: Number(f.tim_id) } : { baru: { nama_tim: f.nama_tim, kampus: f.kampus, foto_url: f.foto_url } },
    })
    if (!hasil.ok) return setGalat(hasil.pesan)
    const namaTim = f.modeTim === 'ada' ? db.tim.find((t) => t.tim_id === Number(f.tim_id))?.nama_tim ?? '' : f.nama_tim.trim()
    setDibuat({ akun: hasil.data, sandi: f.sandi, tim: namaTim })
    setF(awal)
    tampilkan('Akun pemenang berhasil dibuat.')
  }

  const toggle = (p: Pengguna) => {
    const status = p.status_akun === 'aktif' ? 'nonaktif' : 'aktif'
    const hasil = ubahStatusAkun(p.pengguna_id, status)
    tampilkan(hasil.ok ? `Akun ${p.nama} sekarang ${status}.` : hasil.pesan, hasil.ok ? 'info' : 'galat')
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
      <div className="space-y-4 self-start lg:sticky lg:top-24">
        <form onSubmit={kirim} className="kartu space-y-4 p-5 sm:p-6" noValidate>
          <div>
            <h3 className="text-lg font-bold text-navy">Buat akun pemenang</h3>
            <p className="text-sm text-slate-500">Akun pemenang hanya bisa dibuat admin, lalu ditautkan ke timnya.</p>
          </div>
          <div>
            <label htmlFor="ap-nama" className="label">Nama perwakilan tim</label>
            <input id="ap-nama" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="ap-email" className="label">Email</label>
            <input id="ap-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="input" placeholder="ketua.tim@kampus.ac.id" />
          </div>
          <div>
            <label htmlFor="ap-sandi" className="label">Kata sandi awal</label>
            <div className="flex gap-2">
              <input id="ap-sandi" value={f.sandi} onChange={(e) => setF({ ...f, sandi: e.target.value })} className="input font-mono" />
              <button type="button" onClick={() => setF({ ...f, sandi: sandiAcak() })} className="btn btn-sm btn-outline shrink-0">
                Acak
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-paper p-4">
            <span className="label">Tautkan ke tim</span>
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-white p-1 ring-1 ring-slate-200">
              {(
                [
                  ['ada', 'Tim yang sudah ada'],
                  ['baru', 'Tim baru'],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setF({ ...f, modeTim: m })}
                  aria-pressed={f.modeTim === m}
                  className={cx('min-h-11 rounded-lg py-2 text-xs font-semibold sm:min-h-9', f.modeTim === m ? 'bg-navy text-white' : 'text-slate-600')}
                >
                  {label}
                </button>
              ))}
            </div>
            {f.modeTim === 'ada' ? (
              <select id="ap-tim" aria-label="Tim yang ditautkan" value={f.tim_id} onChange={(e) => setF({ ...f, tim_id: e.target.value })} className="input">
                <option value="">Pilih tim</option>
                {db.tim.map((t) => (
                  <option key={t.tim_id} value={t.tim_id}>
                    {t.nama_tim} · {t.kampus}
                  </option>
                ))}
              </select>
            ) : (
              <div className="space-y-3">
                <div>
                  <label htmlFor="ap-nama-tim" className="label">Nama tim</label>
                  <input id="ap-nama-tim" value={f.nama_tim} onChange={(e) => setF({ ...f, nama_tim: e.target.value })} className="input" />
                </div>
                <div>
                  <label htmlFor="ap-kampus" className="label">Kampus</label>
                  <input id="ap-kampus" value={f.kampus} onChange={(e) => setF({ ...f, kampus: e.target.value })} className="input" />
                </div>
                <div>
                  <label htmlFor="ap-foto" className="label">
                    URL foto tim <span className="font-normal text-slate-500">(opsional)</span>
                  </label>
                  <input id="ap-foto" type="url" value={f.foto_url} onChange={(e) => setF({ ...f, foto_url: e.target.value })} className="input" placeholder="https://..." />
                  <p className="hint">Kosongkan untuk memakai foto bawaan.</p>
                </div>
              </div>
            )}
          </div>
          <PesanGalat pesan={galat} />
          <button type="submit" className="btn btn-navy w-full">
            <IkonTambah size={16} /> Buat akun
          </button>
        </form>

        {dibuat && (
          <div className="animate-naik rounded-2xl border-2 border-gold bg-gold-100/60 p-5 text-sm">
            <p className="flex items-center gap-2 font-bold text-navy">
              <IkonCentang size={16} /> Akun siap diserahkan ke tim {dibuat.tim}
            </p>
            <dl className="mt-3 space-y-1 font-mono text-xs">
              <div className="flex gap-2"><dt className="w-16 text-slate-500">Email</dt><dd className="break-all text-ink">{dibuat.akun.email}</dd></div>
              <div className="flex gap-2"><dt className="w-16 text-slate-500">Sandi</dt><dd className="text-ink">{dibuat.sandi}</dd></div>
            </dl>
            <button onClick={() => setDibuat(null)} className="mt-3 text-xs font-semibold text-navy underline underline-offset-4">
              Tutup
            </button>
          </div>
        )}
      </div>

      <div className="min-w-0">
        <h3 className="mb-4 flex items-baseline gap-2 text-lg font-bold text-navy">
          Akun pemenang <span className="text-sm font-medium text-slate-500">{akunPemenang.length}</span>
        </h3>

        {/* Tabel (desktop) */}
        <div className="kartu hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-paper text-xs tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama & email</th>
                <th className="px-4 py-3 font-semibold">Tim</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {akunPemenang.map(({ p, tim }) => (
                <tr key={p.pengguna_id} className={cx(p.status_akun === 'nonaktif' && 'bg-slate-50 text-slate-500')}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{p.nama}</p>
                    <p className="text-xs text-slate-500">{p.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {tim ? (
                      <div className="flex items-center gap-2.5">
                        <FotoTim tim={tim} className="size-8 rounded-lg" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{tim.nama_tim}</p>
                          <p className="truncate text-xs text-slate-500">{tim.kampus}</p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-red-600">Belum ditautkan</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusAkun aktif={p.status_akun === 'aktif'} />
                    <p className="mt-1 text-[11px] text-slate-500">Sejak {formatWaktuSingkat(p.dibuat_pada)}</p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => toggle(p)} className="btn btn-sm btn-outline">
                      {p.status_akun === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Kartu (HP) */}
        <ul className="space-y-3 md:hidden">
          {akunPemenang.map(({ p, tim }) => (
            <li key={p.pengguna_id} className={cx('kartu p-4', p.status_akun === 'nonaktif' && 'bg-slate-50')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{p.nama}</p>
                  <p className="truncate text-xs text-slate-500">{p.email}</p>
                </div>
                <StatusAkun aktif={p.status_akun === 'aktif'} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="min-w-0 truncate text-sm text-slate-600">{tim ? `Tim ${tim.nama_tim}` : 'Belum ditautkan'}</p>
                <button onClick={() => toggle(p)} className="btn btn-sm btn-outline shrink-0">
                  {p.status_akun === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function StatusAkun({ aktif }: { aktif: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
        aktif ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-slate-200',
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {aktif ? 'Aktif' : 'Nonaktif'}
    </span>
  )
}

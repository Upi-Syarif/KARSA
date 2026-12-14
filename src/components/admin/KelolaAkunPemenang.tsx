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
    // Isi lembar kerja: form di kiri, daftar akun berupa baris di kanan (bertumpuk di HP).
    <div className="lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:divide-x lg:divide-navy/10">
      <div className="border-b border-navy/10 px-4 py-6 sm:px-6 lg:border-b-0">
        <form onSubmit={kirim} className="space-y-4" noValidate>
          <div>
            <h2 className="font-semibold text-navy">Buat akun pemenang</h2>
            <p className="mt-0.5 text-sm text-slate-600">Satu akun per tim, dibuat admin lalu ditautkan ke timnya.</p>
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
              <button
                type="button"
                onClick={() => setF({ ...f, sandi: sandiAcak() })}
                className="min-h-11 shrink-0 rounded border border-navy/20 px-3 text-xs font-medium text-slate-700 hover:bg-kertas"
              >
                Acak
              </button>
            </div>
          </div>

          <fieldset className="rounded border border-navy/10 bg-kertas p-4">
            <legend className="sr-only">Tautkan ke tim</legend>
            <span className="label">Tautkan ke tim</span>
            <div className="mb-3 grid grid-cols-2 gap-1 rounded bg-white p-1 ring-1 ring-navy/15">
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
                  className={cx('min-h-11 rounded py-2 text-xs font-medium sm:min-h-9', f.modeTim === m ? 'bg-navy text-white' : 'text-slate-600 hover:text-navy')}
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
                    URL foto tim <span className="font-normal text-slate-600">(opsional)</span>
                  </label>
                  <input id="ap-foto" type="url" value={f.foto_url} onChange={(e) => setF({ ...f, foto_url: e.target.value })} className="input" placeholder="https://..." />
                  <p className="hint">Kosongkan untuk memakai foto bawaan.</p>
                </div>
              </div>
            )}
          </fieldset>
          <PesanGalat pesan={galat} />
          <button type="submit" className="flex min-h-11 w-full items-center justify-center gap-2 rounded bg-navy px-4 text-sm font-medium text-white hover:bg-navy/90">
            <IkonTambah size={16} /> Buat akun
          </button>
        </form>

        {dibuat && (
          <div className="animate-naik mt-5 rounded border border-t-2 border-navy/15 border-t-gold bg-kertas p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold text-navy">
              <IkonCentang size={16} /> Akun siap diserahkan ke tim {dibuat.tim}
            </p>
            <dl className="mt-3 space-y-1 font-mono text-xs">
              <div className="flex gap-2"><dt className="w-16 text-slate-600">Email</dt><dd className="break-all text-ink">{dibuat.akun.email}</dd></div>
              <div className="flex gap-2"><dt className="w-16 text-slate-600">Sandi</dt><dd className="text-ink">{dibuat.sandi}</dd></div>
            </dl>
            <button onClick={() => setDibuat(null)} className="mt-3 min-h-11 text-xs font-medium text-navy underline underline-offset-4">
              Tutup
            </button>
          </div>
        )}
      </div>

      <div className="min-w-0">
        <h2 className="flex items-baseline gap-2 border-b border-navy/10 px-4 py-4 font-semibold text-navy sm:px-6">
          Akun pemenang <span className="text-sm font-normal text-slate-600">{akunPemenang.length}</span>
        </h2>
        <ul className="divide-y divide-navy/10">
          {akunPemenang.map(({ p, tim }) => {
            const aktif = p.status_akun === 'aktif'
            return (
              <li
                key={p.pengguna_id}
                className={cx(
                  'grid gap-3 px-4 py-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-6',
                  !aktif && 'bg-slate-50',
                )}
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
                    className="min-h-9 shrink-0 rounded border border-navy/20 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-kertas"
                  >
                    {aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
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

import { useState } from 'react'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { bukaBlob, unduhBlob } from '../../lib/berkas'
import { berkasBukti, berkasCuplikan } from '../../lib/dokumenKarya'
import { cx, formatWaktuSingkat } from '../../lib/format'
import type { Karya } from '../../types/karsa'
import { KategoriBadge, PeringkatBadge, TingkatLabel } from '../ui/Badge'
import { FotoTim } from '../ui/FotoTim'
import { IkonCentang, IkonFile, IkonMata, IkonSilang, IkonTautan, IkonUnduh } from '../ui/Ikon'
import { Kosong } from '../ui/Kosong'
import { Modal } from '../ui/Modal'
import { PesanGalat } from '../ui/Pesan'

export function AntreanVerifikasi() {
  const { db, cariTim, cariLomba, setujuiKarya, tolakKarya } = useKarsa()
  const { tampilkan } = useToast()
  const antrean = db.karya.filter((k) => k.status === 'menunggu').sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada))
  const [terbuka, setTerbuka] = useState<number | null>(antrean[0]?.karya_id ?? null)
  const [akanDitolak, setAkanDitolak] = useState<Karya | null>(null)
  const [alasan, setAlasan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  if (antrean.length === 0) {
    return <Kosong judul="Antrean kosong">Semua karya sudah diperiksa. Karya baru dari tim pemenang akan muncul di sini.</Kosong>
  }

  const setujui = (k: Karya) => {
    const hasil = setujuiKarya(k.karya_id)
    tampilkan(hasil.ok ? `"${k.judul}" disetujui dan sudah tampil di katalog.` : hasil.pesan, hasil.ok ? 'sukses' : 'galat')
  }

  const kirimTolak = () => {
    if (!akanDitolak) return
    const hasil = tolakKarya(akanDitolak.karya_id, alasan)
    if (!hasil.ok) return setGalat(hasil.pesan)
    tampilkan('Karya ditolak. Alasan penolakan sudah dikirim ke tim.', 'info')
    setAkanDitolak(null)
    setAlasan('')
  }

  return (
    <>
      <ul className="space-y-4">
        {antrean.map((k) => {
          const tim = cariTim(k.tim_id)
          const lomba = cariLomba(k.lomba_id)
          const buka = terbuka === k.karya_id
          return (
            <li key={k.karya_id} className={cx('kartu overflow-hidden transition', buka && 'border-navy/30 shadow-lg')}>
              <button
                onClick={() => setTerbuka(buka ? null : k.karya_id)}
                aria-expanded={buka}
                className="flex w-full items-start gap-4 p-4 text-left sm:p-5"
              >
                {tim && <FotoTim tim={tim} className="size-14 shrink-0 rounded-xl" />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <PeringkatBadge peringkat={k.peringkat} />
                    {lomba && <KategoriBadge kategori={lomba.kategori} />}
                    <span className="text-xs text-slate-500">Masuk {formatWaktuSingkat(k.dibuat_pada)}</span>
                  </div>
                  <p className="mt-1.5 font-bold leading-snug text-navy sm:text-lg">{k.judul}</p>
                  <p className="truncate text-sm text-slate-500">
                    Tim {tim?.nama_tim} · {tim?.kampus}
                  </p>
                </div>
                <span aria-hidden className={cx('mt-1 text-slate-500 transition', buka && 'rotate-180')}>
                  ▾
                </span>
              </button>

              {buka && lomba && tim && (
                <div className="animate-naik space-y-6 border-t border-slate-100 p-4 sm:p-6">
                  <dl className="grid gap-px overflow-hidden rounded-xl bg-slate-200 text-sm sm:grid-cols-4">
                    {[
                      ['Lomba', lomba.nama_lomba],
                      ['Penyelenggara', lomba.penyelenggara],
                      ['Tingkat', <TingkatLabel key="t" tingkat={lomba.tingkat} />],
                      ['Tahun', lomba.tahun],
                    ].map(([dt, dd]) => (
                      <div key={String(dt)} className="bg-paper p-3">
                        <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">{dt}</dt>
                        <dd className="mt-0.5 font-medium text-ink">{dd}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div>
                      <h3 className="mb-2 text-sm font-bold text-navy">Ringkasan</h3>
                      <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{k.ringkasan}</p>
                    </div>
                    <div>
                      <h3 className="mb-2 text-sm font-bold text-navy">Analisis kemenangan</h3>
                      <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{k.analisis_kemenangan}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-navy">Berkas & tautan</h3>
                    <div className="flex flex-col gap-3 rounded-xl border-2 border-dashed border-gold/60 bg-gold-100/40 p-3 sm:flex-row sm:items-center">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-navy text-gold">
                        <IkonFile size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-navy">File bukti, khusus admin</p>
                        <p className="truncate text-sm font-semibold text-ink">{k.file_bukti}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => bukaBlob(berkasBukti(k, tim, lomba).blob)} className="btn btn-sm btn-outline">
                          <IkonMata size={14} /> Periksa
                        </button>
                        <button
                          onClick={() => {
                            const b = berkasBukti(k, tim, lomba)
                            unduhBlob(b.blob, b.nama)
                          }}
                          className="btn btn-sm btn-outline"
                        >
                          <IkonUnduh size={14} /> Unduh
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 text-sm">
                      {k.file_cuplikan ? (
                        <button
                          onClick={() => {
                            const b = berkasCuplikan(k, tim, lomba)
                            unduhBlob(b.blob, b.nama)
                          }}
                          className="btn btn-sm btn-ghost border border-slate-200"
                        >
                          <IkonUnduh size={14} /> Cuplikan: {k.file_cuplikan}
                        </button>
                      ) : (
                        <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">Tanpa file cuplikan</span>
                      )}
                      {k.link_pengumuman ? (
                        <a href={k.link_pengumuman} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-ghost border border-slate-200">
                          <IkonTautan size={14} /> Link pengumuman
                        </a>
                      ) : (
                        <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">Tanpa link pengumuman</span>
                      )}
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                        <IkonCentang size={14} /> Izin publikasi diberikan
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                    <button
                      onClick={() => {
                        setGalat(null)
                        setAlasan('')
                        setAkanDitolak(k)
                      }}
                      className="btn btn-outline text-red-700 hover:border-red-300"
                    >
                      <IkonSilang size={16} /> Tolak
                    </button>
                    <button onClick={() => setujui(k)} className="btn btn-navy">
                      <IkonCentang size={16} /> Setujui & tampilkan
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Modal
        terbuka={!!akanDitolak}
        onTutup={() => setAkanDitolak(null)}
        judul="Tolak karya"
        deskripsi={
          <>
            Alasan ini akan dibaca tim <strong>{akanDitolak && cariTim(akanDitolak.tim_id)?.nama_tim}</strong>. Tulis dengan jelas apa
            yang perlu diperbaiki.
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            kirimTolak()
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="alasan-tolak" className="label">
              Alasan penolakan <span className="text-red-600">*</span>
            </label>
            <textarea
              id="alasan-tolak"
              rows={4}
              maxLength={500}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              className="input resize-none"
              placeholder="Contoh: nama tim di sertifikat berbeda dengan nama tim yang terdaftar."
            />
            <p className="hint text-right">{alasan.length}/500</p>
          </div>
          <PesanGalat pesan={galat} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setAkanDitolak(null)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" className="btn btn-danger">
              Tolak karya
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}

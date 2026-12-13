import { useRef, useState, type FormEvent } from 'react'
import { useToast } from '../../context/toast-context'
import { apiPemenang, pesanGalat, type InputJadwal } from '../../lib/api'
import { cx, formatTanggalPanjang, pecahTanggal, rentangJam, tanggalLokal } from '../../lib/format'
import type { JadwalTim } from '../../types/karsa'
import { IkonJam, IkonSampah, IkonTambah, IkonVideo } from '../ui/Ikon'
import { Kosong } from '../ui/Kosong'
import { PesanGalat } from '../ui/Pesan'

const awal: InputJadwal = { tanggal: '', jam_mulai: '', jam_selesai: '', link_meeting: '' }

/**
 * Atur jadwal konsultasi tim (data dari API). Aturan dari server:
 * - jam jadwal hanya bisa diubah/dihapus bila jadwal BELUM PERNAH dipesan (riwayat tidak berubah);
 * - link meeting bisa diganti kapan saja, pemesan langsung melihatnya di Sesi Saya.
 */
export function KelolaSlot({ jadwal, onBerubah }: { jadwal: JadwalTim[]; onBerubah: () => void }) {
  const { tampilkan } = useToast()
  const [f, setF] = useState<InputJadwal>(awal)
  const [galat, setGalat] = useState<string | null>(null)
  const [mengirim, setMengirim] = useState(false)
  const [diubah, setDiubah] = useState<JadwalTim | null>(null)
  const [tampilLewat, setTampilLewat] = useState(false)
  const [gantiLink, setGantiLink] = useState<{ slotId: number; link: string; galat: string | null } | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const jamTidakValid = !!f.jam_mulai && !!f.jam_selesai && f.jam_selesai <= f.jam_mulai

  const mendatang = jadwal.filter((s) => s.status !== 'sudah_lewat')
  const lewat = jadwal.filter((s) => s.status === 'sudah_lewat').reverse()
  const dibooking = mendatang.filter((s) => s.status === 'dipesan').length

  const batalUbah = () => {
    setDiubah(null)
    setF(awal)
    setGalat(null)
  }

  const kirim = async (e: FormEvent) => {
    e.preventDefault()
    setGalat(null)
    setMengirim(true)
    try {
      if (diubah) {
        await apiPemenang.ubah(diubah.slot_id, f)
        tampilkan('Jadwal diperbarui.')
        batalUbah()
      } else {
        await apiPemenang.tambah(f)
        setF((x) => ({ ...awal, link_meeting: x.link_meeting }))
        tampilkan('Slot konsultasi ditambahkan dan langsung bisa dibooking peserta.')
      }
      onBerubah()
    } catch (err) {
      setGalat(pesanGalat(err))
    } finally {
      setMengirim(false)
    }
  }

  const mulaiUbah = (s: JadwalTim) => {
    setDiubah(s)
    setF({ tanggal: s.tanggal, jam_mulai: s.jam_mulai, jam_selesai: s.jam_selesai, link_meeting: s.link_meeting })
    setGalat(null)
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const hapus = async (s: JadwalTim) => {
    try {
      await apiPemenang.hapus(s.slot_id)
      if (diubah?.slot_id === s.slot_id) batalUbah()
      tampilkan('Slot dihapus.', 'info')
    } catch (err) {
      tampilkan(pesanGalat(err), 'galat')
    }
    onBerubah()
  }

  const simpanLink = async (e: FormEvent) => {
    e.preventDefault()
    if (!gantiLink) return
    try {
      await apiPemenang.gantiLink(gantiLink.slotId, gantiLink.link)
      setGantiLink(null)
      tampilkan('Link meeting diperbarui. Pemesan langsung melihat link baru di Sesi Saya.')
      onBerubah()
    } catch (err) {
      setGantiLink({ ...gantiLink, galat: pesanGalat(err) })
    }
  }

  const barisSlot = (s: JadwalTim) => {
    const booking = s.pesanan
    const sudahLewat = s.status === 'sudah_lewat'
    const bisaDiubah = !sudahLewat && !s.pernah_dipesan
    const formLink = gantiLink?.slotId === s.slot_id ? gantiLink : null
    const t = pecahTanggal(s.tanggal)
    return (
      <li
        key={s.slot_id}
        className={cx('kartu relative overflow-hidden p-4 sm:p-5', booking && !sudahLewat && 'border-gold/70', sudahLewat && 'opacity-70')}
      >
        {booking && !sudahLewat && <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-gold" />}
        <div className="flex gap-4">
          <span className="flex w-14 shrink-0 flex-col items-center self-start overflow-hidden rounded-xl text-center ring-1 ring-navy/15">
            <span className="w-full bg-navy py-0.5 text-[10px] font-bold text-gold uppercase">{t.hari}</span>
            <span className="font-display text-xl leading-7 font-extrabold text-navy">{t.tgl}</span>
            <span className="pb-1 text-[10px] font-semibold text-slate-500 uppercase">{t.bulan}</span>
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <IkonJam size={14} className="text-slate-500" /> {rentangJam(s.jam_mulai, s.jam_selesai)}
              </span>
              {booking ? (
                <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-navy">Dibooking</span>
              ) : (
                <span className="rounded-full border border-emerald-300 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {sudahLewat ? 'Tidak terpakai' : 'Kosong'}
                </span>
              )}
            </div>

            {formLink ? (
              <form onSubmit={(e) => void simpanLink(e)} className="space-y-2" noValidate>
                <label htmlFor={`link-${s.slot_id}`} className="sr-only">
                  Link meeting baru
                </label>
                <input
                  id={`link-${s.slot_id}`}
                  type="url"
                  inputMode="url"
                  value={formLink.link}
                  onChange={(e) => setGantiLink({ ...formLink, link: e.target.value, galat: null })}
                  className="input"
                  autoFocus
                />
                <PesanGalat pesan={formLink.galat} />
                <div className="flex gap-2">
                  <button type="submit" className="btn btn-sm btn-navy">
                    Simpan link
                  </button>
                  <button type="button" onClick={() => setGantiLink(null)} className="btn btn-sm btn-outline">
                    Batal
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex min-w-0 items-center gap-3">
                <a
                  href={s.link_meeting}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-1.5 truncate text-xs text-slate-500 hover:text-navy"
                >
                  <IkonVideo size={13} className="shrink-0" />
                  <span className="truncate">{s.link_meeting.replace(/^https?:\/\//, '')}</span>
                </a>
                {!sudahLewat && (
                  <button
                    type="button"
                    onClick={() => setGantiLink({ slotId: s.slot_id, link: s.link_meeting, galat: null })}
                    className="min-h-11 shrink-0 text-xs font-semibold text-navy underline underline-offset-4 hover:text-navy/70"
                  >
                    Ganti link
                  </button>
                )}
              </div>
            )}

            {booking && (
              <div className="rounded-xl bg-paper p-3 text-sm">
                <p>
                  <span className="font-semibold text-ink">{booking.nama_pemesan}</span>
                  <span className="text-slate-500"> · topik </span>
                  <span className="font-semibold text-navy">{booking.nama_topik}</span>
                </p>
                <p className={cx('mt-1', booking.pertanyaan ? 'text-slate-600 italic' : 'text-slate-500')}>
                  {booking.pertanyaan ? `“${booking.pertanyaan}”` : 'Tidak menulis pertanyaan.'}
                </p>
              </div>
            )}
            {!booking && s.pernah_dipesan && !sudahLewat && (
              <p className="text-xs text-slate-500">Pernah dipesan lalu dibatalkan, jadi jamnya tidak bisa diubah.</p>
            )}
          </div>
          {bisaDiubah && (
            <div className="flex shrink-0 items-start gap-1 self-start">
              <button
                type="button"
                onClick={() => mulaiUbah(s)}
                className="min-h-11 rounded-lg px-3 text-sm font-semibold text-navy hover:bg-slate-100"
                aria-label={`Ubah slot ${s.tanggal} ${s.jam_mulai}`}
              >
                Ubah
              </button>
              <button
                type="button"
                onClick={() => void hapus(s)}
                className="grid size-11 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                aria-label={`Hapus slot ${s.tanggal} ${s.jam_mulai}`}
                title="Hapus slot"
              >
                <IkonSampah size={16} />
              </button>
            </div>
          )}
        </div>
      </li>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form
        ref={formRef}
        onSubmit={(e) => void kirim(e)}
        className="kartu scroll-mt-24 space-y-4 self-start p-5 sm:p-6 lg:sticky lg:top-24"
        noValidate
      >
        <div>
          <h3 className="text-lg font-bold text-navy">{diubah ? 'Ubah jadwal' : 'Buka slot baru'}</h3>
          <p className="text-sm text-slate-500">
            {diubah
              ? `Jadwal ${formatTanggalPanjang(diubah.tanggal)}, ${rentangJam(diubah.jam_mulai, diubah.jam_selesai)}.`
              : 'Slot langsung terlihat di halaman booking tim kamu.'}
          </p>
        </div>
        <div>
          <label htmlFor="tanggal" className="label">Tanggal</label>
          <input id="tanggal" type="date" min={tanggalLokal()} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="mulai" className="label">Jam mulai</label>
            <input id="mulai" type="time" value={f.jam_mulai} onChange={(e) => setF({ ...f, jam_mulai: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="selesai" className="label">Jam selesai</label>
            <input
              id="selesai"
              type="time"
              value={f.jam_selesai}
              onChange={(e) => setF({ ...f, jam_selesai: e.target.value })}
              aria-invalid={jamTidakValid}
              className={cx('input', jamTidakValid && 'border-red-400 focus:border-red-500')}
            />
          </div>
        </div>
        {jamTidakValid && <p className="-mt-2 text-xs font-medium text-red-600">Jam selesai harus lebih akhir dari jam mulai.</p>}
        <div>
          <label htmlFor="link_meeting" className="label">Link Google Meet / Zoom</label>
          <input
            id="link_meeting"
            type="url"
            inputMode="url"
            value={f.link_meeting}
            onChange={(e) => setF({ ...f, link_meeting: e.target.value })}
            placeholder="https://meet.google.com/abc-defg-hij"
            className="input"
          />
        </div>
        <PesanGalat pesan={galat} />
        <button type="submit" disabled={jamTidakValid || mengirim} className="btn btn-navy w-full">
          {diubah ? (
            mengirim ? 'Menyimpan...' : 'Simpan perubahan'
          ) : (
            <>
              <IkonTambah size={16} /> {mengirim ? 'Menyimpan...' : 'Tambah slot'}
            </>
          )}
        </button>
        {diubah && (
          <button type="button" onClick={batalUbah} className="btn btn-outline w-full">
            Batal ubah
          </button>
        )}
      </form>

      <div className="min-w-0 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Slot mendatang', nilai: mendatang.length },
            { label: 'Masih kosong', nilai: mendatang.length - dibooking },
            { label: 'Sudah dibooking', nilai: dibooking },
          ].map((x) => (
            <div key={x.label} className="kartu p-4">
              <p className="font-display text-2xl font-extrabold text-navy sm:text-3xl">{x.nilai}</p>
              <p className="text-xs text-slate-500">{x.label}</p>
            </div>
          ))}
        </div>

        {mendatang.length === 0 ? (
          <Kosong judul="Belum ada slot mendatang">Buka slot pertama lewat form di samping supaya peserta bisa booking.</Kosong>
        ) : (
          <ul className="space-y-3">{mendatang.map(barisSlot)}</ul>
        )}

        {lewat.length > 0 && (
          <div>
            <button onClick={() => setTampilLewat((v) => !v)} className="min-h-11 text-sm font-semibold text-slate-600 hover:text-navy" aria-expanded={tampilLewat}>
              {tampilLewat ? '▾' : '▸'} Slot yang sudah lewat ({lewat.length})
            </button>
            {tampilLewat && <ul className="mt-3 space-y-3">{lewat.map(barisSlot)}</ul>}
          </div>
        )}
      </div>
    </div>
  )
}

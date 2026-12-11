import { useState, type FormEvent } from 'react'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { cx, pecahTanggal, rentangJam, slotSudahLewat, tanggalLokal } from '../../lib/format'
import type { SlotKonsultasi, Tim } from '../../types/karsa'
import { IkonJam, IkonSampah, IkonTambah, IkonVideo } from '../ui/Ikon'
import { Kosong } from '../ui/Kosong'
import { PesanGalat } from '../ui/Pesan'

const awal = { tanggal: '', jam_mulai: '', jam_selesai: '', link_meeting: '' }

export function KelolaSlot({ tim }: { tim: Tim }) {
  const { db, tambahSlot, hapusSlot, bookingAktifSlot, cariPengguna, cariTopik } = useKarsa()
  const { tampilkan } = useToast()
  const [f, setF] = useState(awal)
  const [galat, setGalat] = useState<string | null>(null)
  const [tampilLewat, setTampilLewat] = useState(false)

  const jamTidakValid = !!f.jam_mulai && !!f.jam_selesai && f.jam_selesai <= f.jam_mulai

  const slotTim = db.slot_konsultasi
    .filter((s) => s.tim_id === tim.tim_id)
    .sort((a, b) => (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai))
  const mendatang = slotTim.filter((s) => !slotSudahLewat(s.tanggal, s.jam_selesai))
  const lewat = slotTim.filter((s) => slotSudahLewat(s.tanggal, s.jam_selesai)).reverse()
  const dibooking = mendatang.filter((s) => bookingAktifSlot(s.slot_id)).length

  const kirim = (e: FormEvent) => {
    e.preventDefault()
    setGalat(null)
    const hasil = tambahSlot(f)
    if (!hasil.ok) return setGalat(hasil.pesan)
    setF((x) => ({ ...awal, link_meeting: x.link_meeting }))
    tampilkan('Slot konsultasi ditambahkan dan langsung bisa dibooking peserta.')
  }

  const hapus = (s: SlotKonsultasi) => {
    const hasil = hapusSlot(s.slot_id)
    tampilkan(hasil.ok ? 'Slot dihapus.' : hasil.pesan, hasil.ok ? 'info' : 'galat')
  }

  const barisSlot = (s: SlotKonsultasi, sudahLewat = false) => {
    const booking = bookingAktifSlot(s.slot_id)
    const peserta = booking ? cariPengguna(booking.pengguna_id) : undefined
    const topik = booking ? cariTopik(booking.topik_id) : undefined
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
            <a
              href={s.link_meeting}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 truncate text-xs text-slate-500 hover:text-navy"
            >
              <IkonVideo size={13} className="shrink-0" />
              <span className="truncate">{s.link_meeting.replace(/^https?:\/\//, '')}</span>
            </a>
            {booking && (
              <div className="rounded-xl bg-paper p-3 text-sm">
                <p>
                  <span className="font-semibold text-ink">{peserta?.nama ?? `Peserta #${booking!.pengguna_id}`}</span>
                  <span className="text-slate-500"> · topik </span>
                  <span className="font-semibold text-navy">{topik?.nama_topik}</span>
                </p>
                <p className={cx('mt-1', booking.pertanyaan ? 'text-slate-600 italic' : 'text-slate-500')}>
                  {booking.pertanyaan ? `“${booking.pertanyaan}”` : 'Tidak menulis pertanyaan.'}
                </p>
              </div>
            )}
          </div>
          {!booking && !sudahLewat && (
            <button
              onClick={() => hapus(s)}
              className="grid size-11 shrink-0 place-items-center self-start rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
              aria-label={`Hapus slot ${s.tanggal} ${s.jam_mulai}`}
              title="Hapus slot"
            >
              <IkonSampah size={16} />
            </button>
          )}
        </div>
      </li>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form onSubmit={kirim} className="kartu space-y-4 self-start p-5 sm:p-6 lg:sticky lg:top-24" noValidate>
        <div>
          <h3 className="text-lg font-bold text-navy">Buka slot baru</h3>
          <p className="text-sm text-slate-500">Slot langsung terlihat di halaman booking tim kamu.</p>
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
        <button type="submit" disabled={jamTidakValid} className="btn btn-navy w-full">
          <IkonTambah size={16} /> Tambah slot
        </button>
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
          <ul className="space-y-3">{mendatang.map((s) => barisSlot(s))}</ul>
        )}

        {lewat.length > 0 && (
          <div>
            <button onClick={() => setTampilLewat((v) => !v)} className="min-h-11 text-sm font-semibold text-slate-600 hover:text-navy" aria-expanded={tampilLewat}>
              {tampilLewat ? '▾' : '▸'} Slot yang sudah lewat ({lewat.length})
            </button>
            {tampilLewat && <ul className="mt-3 space-y-3">{lewat.map((s) => barisSlot(s, true))}</ul>}
          </div>
        )}
      </div>
    </div>
  )
}

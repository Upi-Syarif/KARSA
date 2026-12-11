import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FotoTim } from '../components/ui/FotoTim'
import { IkonCentang, IkonJam, IkonKembali, IkonVideo } from '../components/ui/Ikon'
import { Kosong } from '../components/ui/Kosong'
import { PesanGalat } from '../components/ui/Pesan'
import { useKarsa } from '../context/karsa-context'
import { useToast } from '../context/toast-context'
import { cx, formatTanggalPanjang, pecahTanggal, rentangJam, slotSudahLewat } from '../lib/format'
import { NotFoundPage } from './NotFoundPage'

function Langkah({ no, judul, children }: { no: number; judul: string; children: ReactNode }) {
  return (
    <fieldset className="kartu p-5 sm:p-7">
      <legend className="sr-only">{judul}</legend>
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-8 place-items-center rounded-lg bg-navy font-display text-sm font-extrabold text-gold">{no}</span>
        <h2 className="text-lg font-bold text-navy sm:text-xl">{judul}</h2>
      </div>
      {children}
    </fieldset>
  )
}

export function BookingPage() {
  const { timId } = useParams()
  const { db, cariTim, penggunaAktif, bookingSlot, bookingAktifSlot, cariTopik } = useKarsa()
  const { tampilkan } = useToast()
  const navigate = useNavigate()

  const [slotId, setSlotId] = useState<number | null>(null)
  const [topikId, setTopikId] = useState<number | null>(null)
  const [pertanyaan, setPertanyaan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  const tim = cariTim(Number(timId))

  const slot = useMemo(
    () =>
      db.slot_konsultasi
        .filter((s) => s.tim_id === Number(timId) && !slotSudahLewat(s.tanggal, s.jam_mulai))
        .sort((a, b) => (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai)),
    [db.slot_konsultasi, timId],
  )

  const karyaTim = db.karya.filter((k) => k.tim_id === Number(timId) && k.status === 'disetujui')

  if (!tim) return <NotFoundPage judul="Tim tidak ditemukan" pesan="Tim yang kamu cari tidak ada di KARSA." />

  const jumlahTersedia = slot.filter((s) => !bookingAktifSlot(s.slot_id)).length
  const slotDipilih = slot.find((s) => s.slot_id === slotId)

  const kirim = (e: FormEvent) => {
    e.preventDefault()
    setGalat(null)
    if (!slotId) return setGalat('Pilih salah satu slot jadwal dulu.')
    if (!topikId) return setGalat('Pilih topik konsultasi dulu.')
    const hasil = bookingSlot({ slot_id: slotId, topik_id: topikId, pertanyaan })
    if (!hasil.ok) {
      setGalat(hasil.pesan)
      if (bookingAktifSlot(slotId)) setSlotId(null)
      return
    }
    tampilkan(`Booking berhasil! Sesi dengan Tim ${tim.nama_tim} sudah terjadwal.`)
    navigate('/sesi-saya', { state: { baru: hasil.data.konsultasi_id } })
  }

  return (
    <div className="pola-titik">
      <title>{`Booking Tim ${tim.nama_tim} | KARSA`}</title>
      <div className="wadah py-8 sm:py-12">
        <button onClick={() => navigate(-1)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy">
          <IkonKembali size={16} /> Kembali
        </button>

        <div className="mt-5 grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-10">
          {/* Info tim */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-3xl bg-navy text-white">
              <FotoTim tim={tim} besar className="aspect-[16/10] w-full" />
              <div className="space-y-4 p-6">
                <div>
                  <p className="text-sm font-semibold text-gold">Booking konsultasi</p>
                  <h1 className="mt-1 text-2xl font-extrabold">Tim {tim.nama_tim}</h1>
                  <p className="text-sm text-white/65">{tim.kampus}</p>
                </div>
                {karyaTim.length > 0 && (
                  <div className="border-t border-white/10 pt-4">
                    <p className="mb-2 text-xs font-semibold text-white/50">Karya tim ini</p>
                    <ul className="space-y-2">
                      {karyaTim.map((k) => (
                        <li key={k.karya_id}>
                          <Link to={`/karya/${k.karya_id}`} className="line-clamp-2 text-sm text-white/85 underline-offset-4 hover:text-gold hover:underline">
                            <span className="font-semibold text-gold">{k.peringkat}</span> · {k.judul}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <ul className="space-y-2 border-t border-white/10 pt-4 text-xs text-white/70">
                  <li className="flex gap-2"><IkonCentang size={14} className="mt-0.5 shrink-0 text-gold" /> Langsung terkonfirmasi setelah booking</li>
                  <li className="flex gap-2"><IkonCentang size={14} className="mt-0.5 shrink-0 text-gold" /> Link meeting muncul di halaman Sesi Saya</li>
                  <li className="flex gap-2"><IkonCentang size={14} className="mt-0.5 shrink-0 text-gold" /> Bisa dibatalkan kalau berhalangan</li>
                </ul>
              </div>
            </div>
          </aside>

          {/* Form */}
          <form onSubmit={kirim} className="min-w-0 space-y-6">
            <Langkah no={1} judul="Pilih jadwal">
              {slot.length === 0 ? (
                <Kosong judul="Belum ada slot terbuka">Tim ini belum membuka jadwal konsultasi. Coba cek lagi beberapa hari ke depan.</Kosong>
              ) : (
                <>
                  <p className="-mt-2 mb-4 text-sm text-slate-500">
                    {jumlahTersedia} dari {slot.length} slot masih tersedia.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {slot.map((s) => {
                      const booking = bookingAktifSlot(s.slot_id)
                      const milikSaya = booking?.pengguna_id === penggunaAktif?.pengguna_id
                      const terisi = !!booking
                      const dipilih = slotId === s.slot_id
                      const t = pecahTanggal(s.tanggal)
                      return (
                        <label
                          key={s.slot_id}
                          className={cx(
                            'pilihan relative flex items-center gap-4 rounded-2xl border-2 p-3.5 transition',
                            terisi
                              ? 'cursor-not-allowed border-dashed border-slate-200 bg-slate-50 opacity-70'
                              : dipilih
                                ? 'cursor-pointer border-navy bg-gold-100/50 shadow-[0_4px_0_0_var(--color-navy)]'
                                : 'cursor-pointer border-slate-200 bg-white hover:border-navy/40',
                          )}
                        >
                          <input
                            type="radio"
                            name="slot"
                            value={s.slot_id}
                            checked={dipilih}
                            disabled={terisi}
                            onChange={() => setSlotId(s.slot_id)}
                            className="sr-only"
                          />
                          <span
                            className={cx(
                              'flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-xl text-center ring-1',
                              terisi ? 'ring-slate-200' : 'ring-navy/15',
                            )}
                          >
                            <span className={cx('w-full py-0.5 text-[10px] font-bold uppercase', terisi ? 'bg-slate-300 text-white' : 'bg-navy text-gold')}>
                              {t.hari}
                            </span>
                            <span className="font-display text-xl leading-7 font-extrabold text-navy">{t.tgl}</span>
                            <span className="pb-1 text-[10px] font-semibold text-slate-500 uppercase">{t.bulan}</span>
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                              <IkonJam size={14} className="text-slate-500" /> {rentangJam(s.jam_mulai, s.jam_selesai)}
                            </span>
                            <span className="mt-1 block text-xs text-slate-500">
                              {terisi ? (milikSaya ? 'Sudah kamu booking' : 'Sudah dibooking peserta lain') : 'Tersedia'}
                            </span>
                          </span>
                          {dipilih && (
                            <span className="grid size-6 place-items-center rounded-full bg-navy text-gold">
                              <IkonCentang size={14} strokeWidth={3} />
                            </span>
                          )}
                          {terisi && (
                            <span className="rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">Penuh</span>
                          )}
                        </label>
                      )
                    })}
                  </div>
                </>
              )}
            </Langkah>

            <Langkah no={2} judul="Pilih topik">
              <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Topik konsultasi">
                {db.topik_konsultasi.map((t) => (
                  <label
                    key={t.topik_id}
                    className={cx(
                      'pilihan inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 px-4 py-2 text-sm font-semibold transition',
                      topikId === t.topik_id ? 'border-navy bg-navy text-white' : 'border-slate-200 bg-white text-ink hover:border-navy/40',
                    )}
                  >
                    <input
                      type="radio"
                      name="topik"
                      value={t.topik_id}
                      checked={topikId === t.topik_id}
                      onChange={() => setTopikId(t.topik_id)}
                      className="sr-only"
                    />
                    {t.nama_topik}
                  </label>
                ))}
              </div>
            </Langkah>

            <Langkah no={3} judul="Tulis pertanyaan (opsional)">
              <label htmlFor="pertanyaan" className="sr-only">
                Pertanyaan
              </label>
              <textarea
                id="pertanyaan"
                rows={4}
                maxLength={500}
                value={pertanyaan}
                onChange={(e) => setPertanyaan(e.target.value)}
                placeholder="Ceritakan singkat konteks lomba atau hal yang ingin kamu tanyakan, supaya tim bisa siap-siap."
                className="input resize-none"
              />
              <p className="hint text-right">{pertanyaan.length}/500</p>
            </Langkah>

            <div className="sticky bottom-3 z-10 rounded-2xl border border-navy/10 bg-white p-4 shadow-lg sm:static sm:shadow-none">
              <PesanGalat pesan={galat} className="mb-3" />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-sm">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold text-navy">
                    <IkonVideo size={16} />
                  </span>
                  {slotDipilih ? (
                    <span>
                      <span className="block font-semibold text-ink">{formatTanggalPanjang(slotDipilih.tanggal)}</span>
                      <span className="block text-xs text-slate-500">
                        {rentangJam(slotDipilih.jam_mulai, slotDipilih.jam_selesai)}
                        {topikId && ` · ${cariTopik(topikId)?.nama_topik}`}
                      </span>
                    </span>
                  ) : (
                    <span className="text-slate-500">Belum ada jadwal dipilih</span>
                  )}
                </div>
                <button type="submit" disabled={slot.length === 0} className="btn btn-gold sm:px-8">
                  Konfirmasi booking
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

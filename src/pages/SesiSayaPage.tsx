import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { StatusSesiBadge } from '../components/ui/Badge'
import { FotoTim } from '../components/ui/FotoTim'
import { IkonJam, IkonKalender, IkonVideo } from '../components/ui/Ikon'
import { JudulHalaman } from '../components/ui/JudulHalaman'
import { Kosong } from '../components/ui/Kosong'
import { Modal } from '../components/ui/Modal'
import { useKarsa } from '../context/karsa-context'
import { useToast } from '../context/toast-context'
import { cx, formatTanggalPanjang, pecahTanggal, rentangJam, slotSudahLewat } from '../lib/format'
import type { Konsultasi } from '../types/karsa'
import { LinkKatalog } from '../components/layout/LinkSection'

export function SesiSayaPage() {
  const { db, penggunaAktif, cariSlot, cariTim, cariTopik, batalkanKonsultasi } = useKarsa()
  const { tampilkan } = useToast()
  const idBaru = (useLocation().state as { baru?: number } | null)?.baru
  const [akanDibatalkan, setAkanDibatalkan] = useState<Konsultasi | null>(null)

  const { mendatang, riwayat } = useMemo(() => {
    const milikSaya = db.konsultasi
      .filter((k) => k.pengguna_id === penggunaAktif?.pengguna_id)
      .map((k) => ({ k, s: db.slot_konsultasi.find((s) => s.slot_id === k.slot_id) }))
      .filter((x): x is { k: Konsultasi; s: NonNullable<typeof x.s> } => !!x.s)
      .sort((a, b) => (a.s.tanggal + a.s.jam_mulai).localeCompare(b.s.tanggal + b.s.jam_mulai))
    return {
      mendatang: milikSaya.filter(({ k, s }) => k.status === 'terjadwal' && !slotSudahLewat(s.tanggal, s.jam_selesai)).map((x) => x.k),
      riwayat: milikSaya
        .filter(({ k, s }) => k.status === 'dibatalkan' || slotSudahLewat(s.tanggal, s.jam_selesai))
        .reverse()
        .map((x) => x.k),
    }
  }, [db.konsultasi, db.slot_konsultasi, penggunaAktif])

  const konfirmasiBatal = () => {
    if (!akanDibatalkan) return
    const hasil = batalkanKonsultasi(akanDibatalkan.konsultasi_id)
    setAkanDibatalkan(null)
    tampilkan(hasil.ok ? 'Sesi dibatalkan. Slotnya sudah dibuka lagi untuk peserta lain.' : hasil.pesan, hasil.ok ? 'info' : 'galat')
  }

  const kartuSesi = (k: Konsultasi) => {
    const slot = cariSlot(k.slot_id)!
    const tim = cariTim(slot.tim_id)
    const topik = cariTopik(k.topik_id)
    const t = pecahTanggal(slot.tanggal)
    const aktif = k.status === 'terjadwal' && !slotSudahLewat(slot.tanggal, slot.jam_selesai)
    const lewat = k.status === 'terjadwal' && !aktif

    return (
      <li
        key={k.konsultasi_id}
        className={cx(
          'kartu relative overflow-hidden',
          k.konsultasi_id === idBaru && 'ring-4 ring-gold/60',
          !aktif && 'bg-white/70',
        )}
      >
        {aktif && <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-gold" />}
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
          <div className="flex items-start gap-4 sm:w-56 sm:shrink-0 sm:flex-col">
            <span className={cx('flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-2xl text-center ring-1 ring-navy/15', !aktif && 'opacity-60')}>
              <span className="w-full bg-navy py-1 text-[11px] font-bold text-gold uppercase">{t.hari}</span>
              <span className="font-display text-2xl leading-8 font-extrabold text-navy">{t.tgl}</span>
              <span className="pb-1.5 text-[11px] font-semibold text-slate-500 uppercase">{t.bulan}</span>
            </span>
            {tim && (
              <div className="flex min-w-0 items-center gap-2.5">
                <FotoTim tim={tim} className="size-9 shrink-0 rounded-full" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy">Tim {tim.nama_tim}</p>
                  <p className="truncate text-xs text-slate-500">{tim.kampus}</p>
                </div>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusSesiBadge status={k.status} />
              {lewat && <span className="text-xs text-slate-500">Sesi sudah lewat</span>}
              {k.konsultasi_id === idBaru && (
                <span className="rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-navy">Baru dibooking</span>
              )}
            </div>
            <div className="space-y-1.5 text-sm text-slate-700">
              <p className="flex items-center gap-2">
                <IkonKalender size={15} className="text-slate-500" /> {formatTanggalPanjang(slot.tanggal)}
              </p>
              <p className="flex items-center gap-2">
                <IkonJam size={15} className="text-slate-500" /> {rentangJam(slot.jam_mulai, slot.jam_selesai)}
              </p>
            </div>
            <p className="text-sm">
              <span className="text-slate-500">Topik: </span>
              <span className="rounded-md bg-navy/5 px-2 py-0.5 font-semibold text-navy">{topik?.nama_topik}</span>
            </p>
            {k.pertanyaan && (
              <blockquote className="border-l-2 border-slate-200 pl-3 text-sm text-slate-600 italic">“{k.pertanyaan}”</blockquote>
            )}
          </div>

          {aktif && (
            <div className="flex flex-col gap-2 sm:w-48 sm:shrink-0">
              <a href={slot.link_meeting} target="_blank" rel="noopener noreferrer" className="btn btn-navy whitespace-nowrap">
                <IkonVideo size={16} /> Gabung meeting
              </a>
              <p className="truncate text-center text-[11px] text-slate-500" title={slot.link_meeting}>
                {slot.link_meeting.replace(/^https?:\/\//, '')}
              </p>
              <button onClick={() => setAkanDibatalkan(k)} className="btn btn-sm btn-ghost mt-1 text-red-700 hover:bg-red-50">
                Batalkan Sesi
              </button>
            </div>
          )}
        </div>
      </li>
    )
  }

  const slotBatal = akanDibatalkan ? cariSlot(akanDibatalkan.slot_id) : undefined
  const timBatal = slotBatal ? cariTim(slotBatal.tim_id) : undefined

  return (
    <>
      <title>Sesi Saya | KARSA</title>
      <JudulHalaman
        label="Peserta"
        judul="Sesi Saya"
        deskripsi="Semua jadwal konsultasi yang sudah kamu booking. Link meeting bisa langsung diklik saat waktunya tiba."
        aksi={
          <LinkKatalog className="btn btn-gold self-start sm:self-auto">
            Cari tim lain
          </LinkKatalog>
        }
      />
      <div className="wadah space-y-12 py-10 sm:py-14">
        <section>
          <h2 className="mb-5 flex items-baseline gap-3 text-xl font-extrabold text-navy sm:text-2xl">
            Akan datang <span className="text-sm font-medium text-slate-500">{mendatang.length}</span>
          </h2>
          {mendatang.length === 0 ? (
            <Kosong
              judul="Belum ada sesi terjadwal"
              aksi={
                <LinkKatalog className="btn btn-navy">
                  Buka katalog karya
                </LinkKatalog>
              }
            >
              Buka salah satu karya di katalog, lalu tekan "Booking Konsultasi dengan Tim Ini".
            </Kosong>
          ) : (
            <ul className="space-y-4">
              {mendatang.map(kartuSesi)}
            </ul>
          )}
        </section>

        {riwayat.length > 0 && (
          <section>
            <h2 className="mb-5 flex items-baseline gap-3 text-xl font-extrabold text-navy sm:text-2xl">
              Riwayat <span className="text-sm font-medium text-slate-500">{riwayat.length}</span>
            </h2>
            <ul className="space-y-4">
              {riwayat.map(kartuSesi)}
            </ul>
          </section>
        )}
      </div>

      <Modal
        terbuka={!!akanDibatalkan}
        onTutup={() => setAkanDibatalkan(null)}
        judul="Batalkan sesi ini?"
        deskripsi={
          slotBatal && (
            <>
              Sesi dengan <strong>Tim {timBatal?.nama_tim}</strong> pada {formatTanggalPanjang(slotBatal.tanggal)},{' '}
              {rentangJam(slotBatal.jam_mulai, slotBatal.jam_selesai)} akan dibatalkan dan slotnya dibuka lagi untuk peserta lain.
            </>
          )
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn btn-outline" onClick={() => setAkanDibatalkan(null)} data-autofocus>
            Tidak jadi
          </button>
          <button className="btn btn-danger" onClick={konfirmasiBatal}>
            Ya, batalkan sesi
          </button>
        </div>
      </Modal>
    </>
  )
}

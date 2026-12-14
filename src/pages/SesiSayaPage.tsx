import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Stabilo } from '../components/beranda/ArsipDekor'
import { FotoTim } from '../components/ui/FotoTim'
import { IkonVideo } from '../components/ui/Ikon'
import { Modal } from '../components/ui/Modal'
import { GagalMuat, Memuat } from '../components/ui/StatusMuat'
import { useToast } from '../context/toast-context'
import { apiSesi, pesanGalat } from '../lib/api'
import { cx, formatTanggalPanjang, labelTim, rentangJam } from '../lib/format'
import { useMuat } from '../lib/useMuat'
import type { SesiSaya } from '../types/karsa'
import { LinkKatalog } from '../components/layout/LinkSection'

/** Alasan dari pemenang diakhiri tanda baca, supaya kalimat berikutnya ("Silakan ...") tidak menempel. */
const sebagaiKalimat = (t: string) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`)

export function SesiSayaPage() {
  const { tampilkan } = useToast()
  const idBaru = (useLocation().state as { baru?: number } | null)?.baru
  const [akanDibatalkan, setAkanDibatalkan] = useState<SesiSaya | null>(null)
  const [membatalkan, setMembatalkan] = useState(false)
  // Alasan dari peserta boleh kosong.
  const [alasanBatal, setAlasanBatal] = useState('')
  // Sesi dari database; dimuat ulang saat kembali ke tab ini, jadi link baru dari pemenang langsung tampil.
  const data = useMuat(apiSesi.saya, 'sesi-saya')

  const { mendatang, riwayat } = useMemo(() => {
    const semua = data.data ?? []
    return {
      mendatang: semua.filter((k) => k.status === 'terjadwal' && !k.sudah_selesai),
      riwayat: semua.filter((k) => k.status === 'dibatalkan' || k.sudah_selesai).reverse(),
    }
  }, [data.data])

  const konfirmasiBatal = async () => {
    if (!akanDibatalkan) return
    setMembatalkan(true)
    try {
      await apiSesi.batal(akanDibatalkan.konsultasi_id, alasanBatal.trim())
      tampilkan('Sesi dibatalkan. Slotnya sudah dibuka lagi untuk peserta lain.', 'info')
    } catch (e) {
      tampilkan(pesanGalat(e), 'galat')
    } finally {
      setMembatalkan(false)
      setAkanDibatalkan(null)
      setAlasanBatal('')
      data.muatUlang()
    }
  }

  const kartuSesi = (k: SesiSaya) => {
    const aktif = k.status === 'terjadwal' && !k.sudah_selesai
    // Tanda "baru" hanya selama sesinya masih aktif (setelah dibatalkan, statusnya yang ditampilkan).
    const baru = k.konsultasi_id === idBaru && aktif
    // Status hanya ditulis bila sesi tidak lagi akan datang (di daftar "Akan datang" sudah jelas).
    const keterangan =
      k.status === 'dibatalkan'
        ? k.dibatalkan_oleh === 'user'
          ? k.alasan_batal
            ? `Kamu membatalkan: ${k.alasan_batal}`
            : 'Kamu membatalkan sesi ini.'
          : 'Dibatalkan'
        : !aktif
          ? 'Sudah lewat'
          : null
    // Dibatalkan tim pemenang: peserta perlu tahu alasannya dan diarahkan memilih jadwal lain.
    const batalOlehTim = k.status === 'dibatalkan' && k.dibatalkan_oleh === 'pemenang'

    return (
      <li
        key={k.konsultasi_id}
        className={cx('rounded-lg border bg-white p-5', baru ? 'border-navy' : 'border-slate-200')}
      >
        <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
          <div className="min-w-0">
            {/* Tim & karya */}
            <div className="flex items-center gap-3">
              <FotoTim tim={k.tim} className="size-10 shrink-0 rounded-md" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-navy">{labelTim(k.tim.nama_tim)}</p>
                {k.judul_karya && <p className="truncate text-sm text-slate-600">{k.judul_karya}</p>}
              </div>
            </div>

            {/* Jadwal, topik, pertanyaan */}
            <dl className={cx('mt-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[auto_1fr]', !aktif && 'text-slate-600')}>
              <dt className="text-slate-600">Jadwal</dt>
              <dd className="font-medium text-navy">
                {formatTanggalPanjang(k.tanggal)}, {rentangJam(k.jam_mulai, k.jam_selesai)}
              </dd>
              <dt className="text-slate-600">Topik</dt>
              <dd className="text-navy">{k.topik.nama_topik}</dd>
              {k.pertanyaan && (
                <>
                  <dt className="text-slate-600">Pertanyaan</dt>
                  <dd className="text-slate-700">{k.pertanyaan}</dd>
                </>
              )}
            </dl>

            {batalOlehTim ? (
              <p className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700">
                Dibatalkan oleh <strong className="font-semibold text-navy">{labelTim(k.tim.nama_tim)}</strong>:{' '}
                {sebagaiKalimat(k.alasan_batal ?? '')} Silakan{' '}
                <Link
                  to={`/booking/${k.tim.tim_id}`}
                  className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4 hover:decoration-navy"
                >
                  pilih jadwal lain
                </Link>
                .
              </p>
            ) : (
              (keterangan || baru) && (
                <p className="relative isolate mt-4 text-xs font-semibold text-navy">
                  {baru ? <Stabilo>Baru dibooking</Stabilo> : <span className="text-slate-600">{keterangan}</span>}
                </p>
              )
            )}
          </div>

          {aktif && k.link_meeting && (
            <div className="flex flex-col gap-2 sm:w-52">
              <a href={k.link_meeting} target="_blank" rel="noopener noreferrer" className="btn btn-navy whitespace-nowrap">
                <IkonVideo size={16} /> Gabung meeting
              </a>
              <p className="truncate text-center text-xs text-slate-600" title={k.link_meeting}>
                {k.link_meeting.replace(/^https?:\/\//, '')}
              </p>
              {k.bisa_dibatalkan && (
                <button onClick={() => setAkanDibatalkan(k)} className="btn btn-sm btn-ghost text-red-700 hover:bg-red-50">
                  Batalkan sesi
                </button>
              )}
            </div>
          )}
        </div>
      </li>
    )
  }

  return (
    // Kanvas kertas bergrid seperti Beranda; -mb-20 menutup margin atas Footer supaya grid menyambung.
    <div className="tekstur-kertas -mb-20 min-h-[calc(100svh-4rem)] bg-[#F8FAFC] pb-20">
      <title>Sesi Saya | KARSA</title>

      <header className="wadah pt-10 sm:pt-14">
        <div className="flex flex-col gap-5 border-b border-slate-300 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {/* Coretan stabilo kuning: aksen tipografi yang sama dengan judul Beranda */}
            <h1 className="relative isolate text-2xl font-bold text-navy sm:text-3xl">
              <Stabilo>Sesi Saya</Stabilo>
            </h1>
            <p className="mt-2 text-slate-600">
              Semua jadwal konsultasi yang sudah kamu booking. Link meeting bisa langsung diklik saat waktunya tiba.
            </p>
          </div>
          <LinkKatalog className="btn shrink-0 self-start border border-navy/25 bg-white text-navy hover:bg-slate-50 sm:self-auto">
            Cari tim lain
          </LinkKatalog>
        </div>
      </header>

      <div className="wadah space-y-8 pt-8 pb-10">
        {data.memuat ? (
          <Memuat teks="Memuat sesi kamu..." />
        ) : data.galat ? (
          <GagalMuat galat={data.galat} onCobaLagi={data.muatUlang} />
        ) : (
          <>
            {/* Kartu arsip utama: garis navy di atas menandai bagian terpenting (jadwal yang akan datang) */}
            <section
              aria-labelledby="judul-mendatang"
              className="rounded-lg border border-t-4 border-slate-200 border-t-navy bg-white p-6 sm:p-8"
            >
              <h2
                id="judul-mendatang"
                className="mb-6 flex items-baseline gap-2 border-b border-slate-200 pb-4 text-lg font-bold text-navy sm:text-xl"
              >
                Akan datang <span className="text-sm font-medium text-slate-600">{mendatang.length}</span>
              </h2>
              {mendatang.length === 0 ? (
                // Kosong yang datar dan terpusat: teks + satu tombol, tanpa ikon dan pola arsir
                <div className="mx-auto max-w-md py-10 text-center">
                  <p className="text-lg font-semibold text-navy">Belum ada sesi terjadwal</p>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Buka salah satu karya di katalog, lalu tekan “Booking Konsultasi dengan Tim Ini”.
                  </p>
                  <LinkKatalog className="btn btn-navy mt-6">Buka katalog karya</LinkKatalog>
                </div>
              ) : (
                <ul className="space-y-4">{mendatang.map(kartuSesi)}</ul>
              )}
            </section>

            {/* Riwayat memakai wadah yang sama, garis atas abu-abu karena kepentingannya lebih rendah */}
            {riwayat.length > 0 && (
              <section
                aria-labelledby="judul-riwayat"
                className="rounded-lg border border-t-4 border-slate-200 border-t-slate-300 bg-white p-6 sm:p-8"
              >
                <h2
                  id="judul-riwayat"
                  className="mb-6 flex items-baseline gap-2 border-b border-slate-200 pb-4 text-lg font-bold text-navy sm:text-xl"
                >
                  Riwayat <span className="text-sm font-medium text-slate-600">{riwayat.length}</span>
                </h2>
                <ul className="space-y-4">{riwayat.map(kartuSesi)}</ul>
              </section>
            )}
          </>
        )}
      </div>

      <Modal
        terbuka={!!akanDibatalkan}
        onTutup={() => {
          setAkanDibatalkan(null)
          setAlasanBatal('')
        }}
        judul="Batalkan sesi ini?"
        deskripsi={
          akanDibatalkan && (
            <>
              Sesi dengan <strong>{labelTim(akanDibatalkan.tim.nama_tim)}</strong> pada{' '}
              {formatTanggalPanjang(akanDibatalkan.tanggal)}, {rentangJam(akanDibatalkan.jam_mulai, akanDibatalkan.jam_selesai)}{' '}
              akan dibatalkan dan slotnya dibuka lagi untuk peserta lain.
            </>
          )
        }
      >
        <div className="mb-5">
          <label htmlFor="alasan-batal" className="label">
            Alasan <span className="font-normal text-slate-600">(opsional)</span>
          </label>
          <textarea
            id="alasan-batal"
            rows={3}
            maxLength={500}
            value={alasanBatal}
            onChange={(e) => setAlasanBatal(e.target.value)}
            placeholder="Contoh: bentrok dengan jadwal kuliah."
            className="input resize-none"
          />
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="btn btn-outline"
            onClick={() => {
              setAkanDibatalkan(null)
              setAlasanBatal('')
            }}
            data-autofocus
          >
            Tidak jadi
          </button>
          <button className="btn btn-danger" disabled={membatalkan} onClick={() => void konfirmasiBatal()}>
            {membatalkan ? 'Membatalkan...' : 'Ya, batalkan sesi'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

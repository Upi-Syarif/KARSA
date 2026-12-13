import { useState } from 'react'
import { useToast } from '../../context/toast-context'
import { apiPemenang, pesanGalat } from '../../lib/api'
import { cx, formatTanggalPanjang, pecahTanggal, rentangJam } from '../../lib/format'
import { useMuat } from '../../lib/useMuat'
import type { SesiTim } from '../../types/karsa'
import { IkonJam, IkonVideo } from '../ui/Ikon'
import { Kosong } from '../ui/Kosong'
import { Modal } from '../ui/Modal'
import { PesanGalat } from '../ui/Pesan'
import { GagalMuat, Memuat } from '../ui/StatusMuat'

/**
 * Tab "Sesi Booking" pemenang: semua sesi di jadwal tim (nama pemesan, topik, pertanyaan).
 * Email pemesan tidak pernah dikirim API. Pemenang bisa membatalkan sesi yang belum dimulai,
 * dengan alasan wajib yang nanti dibaca pemesan di Sesi Saya.
 */
export function SesiBookingTim({ onBerubah }: { onBerubah: () => void }) {
  const { tampilkan } = useToast()
  const data = useMuat(apiPemenang.sesi, 'sesi-tim')
  const [akanDibatalkan, setAkanDibatalkan] = useState<SesiTim | null>(null)
  const [membatalkan, setMembatalkan] = useState(false)
  const [alasan, setAlasan] = useState('')
  const [galatAlasan, setGalatAlasan] = useState<string | null>(null)

  if (data.memuat) return <Memuat teks="Memuat sesi booking..." />
  if (data.galat || !data.data) {
    return data.galat ? <GagalMuat galat={data.galat} onCobaLagi={data.muatUlang} /> : null
  }

  const mendatang = data.data.filter((k) => k.status === 'terjadwal' && !k.sudah_selesai)
  const riwayat = data.data.filter((k) => k.status === 'dibatalkan' || k.sudah_selesai).reverse()

  const tutupModal = () => {
    setAkanDibatalkan(null)
    setAlasan('')
    setGalatAlasan(null)
  }

  const konfirmasiBatal = async () => {
    if (!akanDibatalkan) return
    if (!alasan.trim()) return setGalatAlasan('Tulis alasan pembatalan untuk pemesan.')
    setMembatalkan(true)
    try {
      await apiPemenang.batalkanSesi(akanDibatalkan.konsultasi_id, alasan.trim())
      tampilkan('Sesi dibatalkan. Pemesan melihat alasanmu di Sesi Saya, dan jadwalnya terbuka lagi.', 'info')
      tutupModal()
      data.muatUlang()
      onBerubah()
    } catch (e) {
      // Tetap di modal supaya alasan yang sudah ditulis tidak hilang.
      setGalatAlasan(pesanGalat(e))
      data.muatUlang()
    } finally {
      setMembatalkan(false)
    }
  }

  const barisSesi = (k: SesiTim) => {
    const t = pecahTanggal(k.tanggal)
    const aktif = k.status === 'terjadwal' && !k.sudah_selesai
    return (
      <li key={k.konsultasi_id} className={cx('kartu relative overflow-hidden p-4 sm:p-5', !aktif && 'opacity-70')}>
        {aktif && <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-gold" />}
        <div className="flex gap-4">
          <span className="flex w-14 shrink-0 flex-col items-center self-start overflow-hidden rounded-xl text-center ring-1 ring-navy/15">
            <span className="w-full bg-navy py-0.5 text-[10px] font-bold text-gold uppercase">{t.hari}</span>
            <span className="font-display text-xl leading-7 font-extrabold text-navy">{t.tgl}</span>
            <span className="pb-1 text-[10px] font-semibold text-slate-500 uppercase">{t.bulan}</span>
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <IkonJam size={14} className="text-slate-500" /> {rentangJam(k.jam_mulai, k.jam_selesai)}
              </span>
              {k.status === 'dibatalkan' ? (
                <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Dibatalkan</span>
              ) : k.sudah_selesai ? (
                <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Selesai</span>
              ) : (
                <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-navy">Terjadwal</span>
              )}
            </div>
            <div className="rounded-xl bg-paper p-3 text-sm">
              <p>
                <span className="font-semibold text-ink">{k.nama_pemesan}</span>
                <span className="text-slate-500"> · topik </span>
                <span className="font-semibold text-navy">{k.nama_topik}</span>
              </p>
              <p className={cx('mt-1', k.pertanyaan ? 'text-slate-600 italic' : 'text-slate-500')}>
                {k.pertanyaan ? `“${k.pertanyaan}”` : 'Tidak menulis pertanyaan.'}
              </p>
            </div>
            {k.status === 'dibatalkan' && k.dibatalkan_oleh && (
              <p className="text-xs text-slate-600">
                {k.dibatalkan_oleh === 'pemenang' ? 'Dibatalkan tim kamu' : 'Dibatalkan pemesan'}
                {k.alasan_batal ? `: ${k.alasan_batal}` : '.'}
              </p>
            )}
            {aktif && (
              <a
                href={k.link_meeting}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 truncate text-xs text-slate-500 hover:text-navy"
              >
                <IkonVideo size={13} className="shrink-0" />
                <span className="truncate">{k.link_meeting.replace(/^https?:\/\//, '')}</span>
              </a>
            )}
          </div>
          {k.bisa_dibatalkan && (
            <button
              type="button"
              onClick={() => setAkanDibatalkan(k)}
              className="btn btn-sm btn-ghost shrink-0 self-start text-red-700 hover:bg-red-50"
            >
              Batalkan
            </button>
          )}
        </div>
      </li>
    )
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="judul-sesi-mendatang" className="space-y-3">
        <h3 id="judul-sesi-mendatang" className="text-lg font-bold text-navy">
          Akan datang <span className="text-sm font-medium text-slate-600">{mendatang.length}</span>
        </h3>
        {mendatang.length === 0 ? (
          <Kosong judul="Belum ada sesi terjadwal">Sesi muncul di sini begitu peserta memesan jadwal yang kamu buka di tab Atur Jadwal.</Kosong>
        ) : (
          <ul className="space-y-3">{mendatang.map(barisSesi)}</ul>
        )}
      </section>

      {riwayat.length > 0 && (
        <section aria-labelledby="judul-sesi-riwayat" className="space-y-3">
          <h3 id="judul-sesi-riwayat" className="text-lg font-bold text-navy">
            Riwayat <span className="text-sm font-medium text-slate-600">{riwayat.length}</span>
          </h3>
          <ul className="space-y-3">{riwayat.map(barisSesi)}</ul>
        </section>
      )}

      <Modal
        terbuka={!!akanDibatalkan}
        onTutup={tutupModal}
        judul="Batalkan sesi ini?"
        deskripsi={
          akanDibatalkan && (
            <>
              Sesi dengan <strong>{akanDibatalkan.nama_pemesan}</strong> pada {formatTanggalPanjang(akanDibatalkan.tanggal)},{' '}
              {rentangJam(akanDibatalkan.jam_mulai, akanDibatalkan.jam_selesai)} akan dibatalkan. Jadwalnya terbuka lagi untuk peserta lain.
            </>
          )
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void konfirmasiBatal()
          }}
          className="space-y-4"
          noValidate
        >
          <div>
            <label htmlFor="alasan-batal-tim" className="label">
              Alasan pembatalan
            </label>
            <textarea
              id="alasan-batal-tim"
              rows={3}
              maxLength={500}
              value={alasan}
              onChange={(e) => {
                setAlasan(e.target.value)
                setGalatAlasan(null)
              }}
              aria-invalid={!!galatAlasan}
              aria-describedby="hint-alasan-batal-tim"
              placeholder="Contoh: ada jadwal lomba mendadak di jam yang sama."
              className="input resize-none"
              required
            />
            <p id="hint-alasan-batal-tim" className="hint">
              Alasan ini ditampilkan ke pemesan di halaman Sesi Saya.
            </p>
          </div>
          <PesanGalat pesan={galatAlasan} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" className="btn btn-outline" onClick={tutupModal}>
              Tidak jadi
            </button>
            <button type="submit" className="btn btn-danger" disabled={membatalkan}>
              {membatalkan ? 'Membatalkan...' : 'Ya, batalkan sesi'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Stabilo } from '../components/beranda/ArsipDekor'
import { FotoTim } from '../components/ui/FotoTim'
import { IkonBendera, IkonKembali, IkonTautan, IkonUnduh } from '../components/ui/Ikon'
import { Modal } from '../components/ui/Modal'
import { PesanGalat } from '../components/ui/Pesan'
import { useKarsa } from '../context/karsa-context'
import { useToast } from '../context/toast-context'
import { unduhBlob } from '../lib/berkas'
import { berkasCuplikan } from '../lib/dokumenKarya'
import { cx, formatTanggalPanjang, rentangJam, slotSudahLewat } from '../lib/format'
import { NotFoundPage } from './NotFoundPage'
import { NAMA_KATEGORI, type TingkatLomba } from '../types/karsa'
import { LinkKatalog } from '../components/layout/LinkSection'

/** Nilai kolom "Tingkat" (label kolomnya sudah menyebut "Tingkat"). */
const TINGKAT: Record<TingkatLomba, string> = { kampus: 'Kampus', nasional: 'Nasional', internasional: 'Internasional' }

export function DetailKaryaPage() {
  const { id } = useParams()
  const { db, cariKarya, cariTim, cariLomba, penggunaAktif, laporkanKarya } = useKarsa()
  const { tampilkan } = useToast()
  const navigate = useNavigate()
  const [modalLapor, setModalLapor] = useState(false)
  const [alasan, setAlasan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)

  const karya = cariKarya(Number(id))
  const tim = karya ? cariTim(karya.tim_id) : undefined
  const lomba = karya ? cariLomba(karya.lomba_id) : undefined

  // Publik hanya boleh melihat karya yang sudah disetujui
  if (!karya || karya.status !== 'disetujui' || !tim || !lomba) {
    return <NotFoundPage judul="Karya tidak ditemukan" pesan="Karya ini mungkin belum diverifikasi, sudah dihapus, atau tautannya salah." />
  }

  const slotTerbuka = db.slot_konsultasi
    .filter(
      (s) =>
        s.tim_id === tim.tim_id &&
        !slotSudahLewat(s.tanggal, s.jam_mulai) &&
        !db.konsultasi.some((k) => k.slot_id === s.slot_id && k.status === 'terjadwal'),
    )
    .sort((a, b) => (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai))
  const slotTerdekat = slotTerbuka[0]

  const sudahLapor =
    penggunaAktif?.peran === 'user' &&
    db.laporan.some((l) => l.karya_id === karya.karya_id && l.pengguna_id === penggunaAktif.pengguna_id)

  const keBooking = () => {
    const tujuan = `/booking/${tim.tim_id}`
    if (penggunaAktif?.peran === 'user') navigate(tujuan)
    else navigate('/masuk', { state: { dari: tujuan, perlu: 'user' } })
  }

  const unduhCuplikan = () => {
    const { blob, nama } = berkasCuplikan(karya, tim, lomba)
    unduhBlob(blob, nama)
    tampilkan(`Mengunduh ${nama}`, 'info')
  }

  const kirimLaporan = () => {
    const hasil = laporkanKarya(karya.karya_id, alasan)
    if (!hasil.ok) return setGalat(hasil.pesan)
    setModalLapor(false)
    setAlasan('')
    tampilkan('Terima kasih, laporanmu sudah kami terima dan akan dicek admin.')
  }

  const paragrafAnalisis = karya.analisis_kemenangan.split(/\n\s*\n/).filter(Boolean)

  const adaBerkas = Boolean(karya.file_cuplikan || karya.link_pengumuman)

  return (
    // Satu lembar kertas bergrid seperti Beranda: tidak ada batas gelap-terang di bawah Navbar.
    // -mb-20 menutup margin atas Footer (mt-20) supaya grid menyambung sampai Footer, tanpa pita polos.
    <article className="tekstur-kertas -mb-20 bg-[#F8FAFC]">
      <title>{`${karya.judul} | KARSA`}</title>

      {/* ============ Kepala: foto + identitas karya ============ */}
      <header className="wadah pt-6 pb-12 sm:pb-16">
        <LinkKatalog className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy">
          <IkonKembali size={16} /> Kembali ke katalog
        </LinkKatalog>

        <div className="mt-6 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14">
          {/* Blok kuning di belakang foto: satu-satunya aksen kuning di kepala, gestur "foto ditempel di map" */}
          <div className="relative mr-3 mb-3 sm:mr-4 sm:mb-4">
            <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-lg bg-gold sm:translate-x-4 sm:translate-y-4" />
            <FotoTim tim={tim} besar prioritas className="relative aspect-[4/3] w-full rounded-lg" />
          </div>

          <div>
            {/* Metadata sebagai teks polos, bukan badge */}
            <p className="text-sm text-slate-600">
              <span className="font-semibold tracking-wider text-navy uppercase">{lomba.kategori}</span>
              <span aria-hidden> · </span>
              {lomba.nama_lomba} · {lomba.tahun}
            </p>
            {/* Peringkat: coretan stabilo yang sama dengan judul Beranda (motif identitas KARSA) */}
            <p className="relative isolate mt-4 font-display text-lg font-bold text-navy">
              <Stabilo>{karya.peringkat}</Stabilo>
            </p>
            <h1 className="mt-3 text-3xl leading-tight font-extrabold text-navy sm:text-4xl lg:text-[2.75rem]">{karya.judul}</h1>
            <p className="mt-4 text-slate-600">
              oleh <strong className="font-semibold text-navy">Tim {tim.nama_tim}</strong> · {tim.kampus}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 text-sm">
              {[
                // Penyelenggara paling panjang: satu baris penuh, lalu Tingkat & Kategori berdampingan.
                ['Penyelenggara', lomba.penyelenggara, 'col-span-2'],
                ['Tingkat', TINGKAT[lomba.tingkat], ''],
                ['Kategori', NAMA_KATEGORI[lomba.kategori], ''],
              ].map(([dt, dd, kelas]) => (
                <div key={dt} className={cx('border-t border-slate-200 pt-3', kelas)}>
                  <dt className="text-xs font-semibold text-slate-600">{dt}</dt>
                  <dd className="mt-1 leading-snug text-navy">{dd}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      {/* ============ Isi ============ */}
      <div className="wadah grid gap-12 pb-36 lg:grid-cols-[1fr_320px] lg:gap-16 lg:pb-44">
        <div className="min-w-0">
          <section aria-labelledby="judul-ringkasan">
            <h2 id="judul-ringkasan" className="text-xl font-bold text-navy sm:text-2xl">
              Ringkasan karya
            </h2>
            <div className="mt-4 max-w-prose space-y-4 text-[15px] leading-relaxed text-slate-700 sm:text-base">
              {karya.ringkasan.split(/\n\s*\n/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="judul-analisis" className="mt-12 border-t border-slate-200 pt-10">
            <h2 id="judul-analisis" className="text-xl font-bold text-navy sm:text-2xl">
              Kenapa Karya Ini Menang
            </h2>
            <p className="mt-1 text-sm text-slate-600">Ditulis oleh tim pemenang berdasarkan catatan juri.</p>
            {/* Teks polos menyatu dengan kanvas, sama seperti Ringkasan; kredit tim di akhir sebagai keterangan */}
            <div className="mt-4 max-w-prose space-y-4 text-[15px] leading-relaxed text-slate-700 sm:text-base">
              {paragrafAnalisis.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Tim {tim.nama_tim}, {tim.kampus}
            </p>
          </section>

          {/* Berkas pendukung: indeks arsip baris demi baris, hanya bila ada */}
          {adaBerkas && (
            <section aria-labelledby="judul-berkas" className="mt-12 border-t border-slate-200 pt-10">
              <h2 id="judul-berkas" className="text-xl font-bold text-navy sm:text-2xl">
                Berkas karya
              </h2>
              <ul className="mt-4 border-t border-slate-200">
                {karya.file_cuplikan && (
                  <li className="flex flex-col gap-3 border-b border-slate-200 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-navy">Cuplikan karya</p>
                      <p className="truncate font-mono text-xs text-slate-600">{karya.file_cuplikan}</p>
                    </div>
                    <button onClick={unduhCuplikan} className="btn btn-sm btn-navy shrink-0 self-start sm:self-auto">
                      <IkonUnduh size={16} /> Unduh
                    </button>
                  </li>
                )}
                {karya.link_pengumuman && (
                  <li className="flex flex-col gap-3 border-b border-slate-200 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-navy">Pengumuman resmi</p>
                      <p className="truncate text-xs text-slate-600">{karya.link_pengumuman}</p>
                    </div>
                    <a
                      href={karya.link_pengumuman}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline shrink-0 self-start sm:self-auto"
                    >
                      <IkonTautan size={16} /> Lihat
                    </a>
                  </li>
                )}
              </ul>
            </section>
          )}

          {penggunaAktif?.peran === 'user' && (
            <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-600">Menemukan masalah pada karya ini, misalnya plagiat atau info yang keliru?</p>
              {sudahLapor ? (
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <IkonBendera size={14} /> Sudah kamu laporkan
                </span>
              ) : (
                <button
                  onClick={() => {
                    setGalat(null)
                    setModalLapor(true)
                  }}
                  className="btn btn-sm btn-outline text-red-700 hover:border-red-300"
                >
                  <IkonBendera size={14} /> Laporkan Karya
                </button>
              )}
            </div>
          )}
        </div>

        {/* ============ Panel tim & konsultasi ============ */}
        <aside className="lg:self-start">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <FotoTim tim={tim} className="size-14 shrink-0 rounded-md" />
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold text-navy">Tim {tim.nama_tim}</p>
                <p className="truncate text-sm text-slate-600">{tim.kampus}</p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-5">
              <p className="text-sm text-slate-600">
                Mau tanya langsung soal strategi, keuangan, atau cara menghadapi juri? Booking sesi dengan tim ini.
              </p>
              {slotTerdekat ? (
                <p className="mt-4 text-sm">
                  <span className="block font-semibold text-navy">{slotTerbuka.length} slot tersedia</span>
                  <span className="block text-slate-600">
                    Terdekat: {formatTanggalPanjang(slotTerdekat.tanggal)}, {rentangJam(slotTerdekat.jam_mulai, slotTerdekat.jam_selesai)}
                  </span>
                </p>
              ) : (
                <p className="mt-4 text-sm text-slate-600">Belum ada slot terbuka saat ini. Cek lagi nanti, ya.</p>
              )}
            </div>

            <button onClick={keBooking} className="btn btn-navy mt-5 w-full">
              Booking Konsultasi dengan Tim Ini
            </button>
            {penggunaAktif && penggunaAktif.peran !== 'user' && (
              <p className="mt-3 text-center text-xs text-slate-600">Booking hanya untuk akun peserta. Kamu akan diminta masuk ulang.</p>
            )}
            {!penggunaAktif && <p className="mt-3 text-center text-xs text-slate-600">Kamu perlu masuk sebagai peserta dulu.</p>}
          </div>
        </aside>
      </div>

      <Modal
        terbuka={modalLapor}
        onTutup={() => setModalLapor(false)}
        judul="Laporkan karya"
        deskripsi={
          <>
            Laporan akan dicek admin. Satu akun hanya bisa melaporkan karya yang sama <strong>satu kali</strong>.
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            kirimLaporan()
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="alasan-lapor" className="label">
              Alasan laporan
            </label>
            <textarea
              id="alasan-lapor"
              rows={5}
              maxLength={500}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Contoh: isi karya ini sama persis dengan proposal yang dipublikasikan tim lain di lomba X tahun 2023."
              className="input resize-none"
              required
            />
            <p className="hint text-right">{alasan.length}/500</p>
          </div>
          <PesanGalat pesan={galat} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setModalLapor(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" className="btn btn-danger">
              Kirim laporan
            </button>
          </div>
        </form>
      </Modal>
    </article>
  )
}

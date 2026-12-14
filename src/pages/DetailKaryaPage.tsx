import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Stabilo } from '../components/beranda/ArsipDekor'
import { FotoTim } from '../components/ui/FotoTim'
import { IkonBendera, IkonKembali, IkonTautan } from '../components/ui/Ikon'
import { Modal } from '../components/ui/Modal'
import { PesanGalat } from '../components/ui/Pesan'
import { useSesi } from '../context/sesi-context'
import { apiKatalog, apiLaporan, ApiError, pesanGalat } from '../lib/api'
import { useMuat } from '../lib/useMuat'
import { GagalMuat, Memuat } from '../components/ui/StatusMuat'
import { useToast } from '../context/toast-context'
import { cx, formatTanggalPanjang, labelTim, rentangJam } from '../lib/format'
import { NotFoundPage } from './NotFoundPage'
import { NAMA_KATEGORI, type TingkatLomba } from '../types/karsa'
import { LinkKatalog } from '../components/layout/LinkSection'

/** Nilai kolom "Tingkat" (label kolomnya sudah menyebut "Tingkat"). */
const TINGKAT: Record<TingkatLomba, string> = { kampus: 'Kampus', nasional: 'Nasional', internasional: 'Internasional' }

export function DetailKaryaPage() {
  const { id } = useParams()
  const { penggunaAktif } = useSesi()
  const { tampilkan } = useToast()
  const navigate = useNavigate()
  const [modalLapor, setModalLapor] = useState(false)
  const [alasan, setAlasan] = useState('')
  const [galat, setGalat] = useState<string | null>(null)
  const [mengirim, setMengirim] = useState(false)
  const [laporTerkirim, setLaporTerkirim] = useState(false)

  const idKarya = Number(id)
  // Kunci memuat ikut status login, supaya tanda "sudah kamu laporkan" sesuai akun yang aktif.
  const detail = useMuat(() => apiKatalog.detail(idKarya), `detail:${id}:${penggunaAktif?.pengguna_id ?? '-'}`)

  if (detail.memuat) return <Memuat teks="Memuat karya..." className="wadah py-24 text-center text-sm text-slate-600" />
  // Publik hanya bisa membuka karya yang sudah disetujui; selain itu API menjawab 404.
  if (detail.galat?.status === 404 || detail.galat?.status === 400 || !Number.isInteger(idKarya)) {
    return <NotFoundPage judul="Karya tidak ditemukan" pesan="Karya ini mungkin sudah dihapus atau tautannya salah." />
  }
  if (detail.galat || !detail.data) {
    return (
      <div className="wadah py-20">
        <GagalMuat galat={detail.galat ?? new ApiError(0, 'Data belum bisa dimuat.')} onCobaLagi={detail.muatUlang} />
      </div>
    )
  }

  const karya = detail.data
  const { tim, lomba } = karya
  const slotTerdekat = karya.jadwal_terdekat
  const sudahLapor = karya.sudah_lapor || laporTerkirim

  const keBooking = () => {
    const tujuan = `/booking/${tim.tim_id}`
    // Hanya peserta (user) dan pengunjung yang melihat tombol ini; pengunjung diarahkan ke halaman Masuk.
    if (penggunaAktif?.peran === 'user') navigate(tujuan)
    else navigate('/masuk', { state: { dari: tujuan, perlu: 'user' } })
  }

  const kirimLaporan = async () => {
    setGalat(null)
    if (alasan.trim().length < 10) return setGalat('Ceritakan alasannya minimal 10 karakter, ya.')
    setMengirim(true)
    try {
      await apiLaporan.kirim(karya.karya_id, alasan.trim())
      setLaporTerkirim(true)
      setModalLapor(false)
      setAlasan('')
      tampilkan('Terima kasih, laporanmu sudah kami terima dan akan dicek admin.')
    } catch (e) {
      // 409: akun ini sudah pernah melaporkan karya ini.
      if (e instanceof ApiError && e.status === 409) setLaporTerkirim(true)
      setGalat(pesanGalat(e))
    } finally {
      setMengirim(false)
    }
  }

  const paragrafAnalisis = karya.analisis_kemenangan.split(/\n\s*\n/).filter(Boolean)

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
              oleh <strong className="font-semibold text-navy">{labelTim(tim.nama_tim)}</strong> · {tim.kampus}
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
              {labelTim(tim.nama_tim)}, {tim.kampus}
            </p>
          </section>

          {/* Berkas pendukung: tautan pengumuman resmi, hanya bila ada */}
          {karya.link_pengumuman && (
            <section aria-labelledby="judul-berkas" className="mt-12 border-t border-slate-200 pt-10">
              <h2 id="judul-berkas" className="text-xl font-bold text-navy sm:text-2xl">
                Berkas karya
              </h2>
              <ul className="mt-4 border-t border-slate-200">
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
                <p className="truncate font-display text-lg font-bold text-navy">{labelTim(tim.nama_tim)}</p>
                <p className="truncate text-sm text-slate-600">{tim.kampus}</p>
              </div>
            </div>
            {karya.anggota.length > 0 && (
              <p className="mt-3 text-sm text-slate-600">
                <span className="font-semibold text-navy">Anggota:</span> {karya.anggota.join(', ')}
              </p>
            )}

            <div className="mt-5 border-t border-slate-200 pt-5">
              <p className="text-sm text-slate-600">
                Mau tanya langsung soal strategi, keuangan, atau cara menghadapi juri? Booking sesi dengan tim ini.
              </p>
              {slotTerdekat ? (
                <p className="mt-4 text-sm">
                  <span className="block font-semibold text-navy">{karya.jumlah_jadwal_kosong} slot tersedia</span>
                  <span className="block text-slate-600">
                    Terdekat: {formatTanggalPanjang(slotTerdekat.tanggal)}, {rentangJam(slotTerdekat.jam_mulai, slotTerdekat.jam_selesai)}
                  </span>
                </p>
              ) : (
                <p className="mt-4 text-sm text-slate-600">Belum ada slot terbuka saat ini. Cek lagi nanti, ya.</p>
              )}
            </div>

            {penggunaAktif && penggunaAktif.peran !== 'user' ? (
              // Admin dan pemenang tidak bisa booking maupun melapor (server juga menolak: 403).
              <p className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">Booking dan laporan hanya untuk akun peserta.</p>
            ) : (
              <>
                <button onClick={keBooking} className="btn btn-navy mt-5 w-full">
                  Booking Konsultasi dengan Tim Ini
                </button>
                {!penggunaAktif && <p className="mt-3 text-center text-xs text-slate-600">Kamu perlu masuk sebagai peserta dulu.</p>}
              </>
            )}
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
            void kirimLaporan()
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
              maxLength={255}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Contoh: isi karya ini sama persis dengan proposal yang dipublikasikan tim lain di lomba X tahun 2023."
              className="input resize-none"
              required
            />
            <p className="hint text-right">{alasan.length}/255</p>
          </div>
          <PesanGalat pesan={galat} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setModalLapor(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" disabled={mengirim} className="btn btn-danger">
              {mengirim ? 'Mengirim...' : 'Kirim laporan'}
            </button>
          </div>
        </form>
      </Modal>
    </article>
  )
}

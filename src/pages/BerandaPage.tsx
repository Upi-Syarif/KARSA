import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigationType } from 'react-router-dom'
import { CaraKerja } from '../components/beranda/CaraKerja'
import { PembatasSobekan } from '../components/beranda/ArsipDekor'
import { ManfaatKarsa } from '../components/beranda/ManfaatKarsa'
import { KaryaCard } from '../components/karya/KaryaCard'
import { IkonCari, IkonSilang } from '../components/ui/Ikon'
import { Kosong } from '../components/ui/Kosong'
import { useSesi } from '../context/sesi-context'
import { apiKatalog } from '../lib/api'
import { useMuat } from '../lib/useMuat'
import { GagalMuat, Memuat } from '../components/ui/StatusMuat'
import { FOTO_HERO } from '../data/fotoHero'
import { LinkKatalog } from '../components/layout/LinkSection'
import { cx } from '../lib/format'
import { gulirKeSection, ID_KATALOG, sectionDiminta } from '../lib/sectionBeranda'
import { KATEGORI_LOMBA, NAMA_KATEGORI, type KaryaKatalog, type KategoriLomba, type Peringkat } from '../types/karsa'

/**
 * Sambungan foto Hero yang mulus (sama di semua ukuran layar, semuanya persentase).
 * Tiap foto melebar TUMPUK dari lebar kolom ke kiri dan ke kanan, jadi tepi foto bertumpuk.
 * Browser menumpuk gambar transparan (source-over), bukan menjumlahkannya: dua lapisan 50% hanya
 * menutup 75%. Karena itu foto di lapisan BAWAH tetap pekat sampai tepinya, dan hanya foto di
 * lapisan ATAS (yang dirender berikutnya) yang memudar masuk tepat di area tumpukan.
 * Hasilnya kepekatan total selalu 100%, jadi tidak ada garis sambungan. Kesamaran foto diatur di wadahnya
 * (satu opacity untuk ketiga foto sekaligus), bukan per foto, supaya area tumpukan tidak tampak lebih pekat.
 */
const TUMPUK = 0.12
const PUDAR = `${((2 * TUMPUK) / (1 + 2 * TUMPUK)) * 100}%`
const MASUK_DARI_KIRI = `linear-gradient(to right, transparent 0%, black ${PUDAR}, black 100%)`
/** Foto kiri: lapisan paling bawah, tanpa masker. Foto tengah & kanan: memudar masuk dari kiri. */
const MASKER_TEPI = ['none', MASUK_DARI_KIRI, MASUK_DARI_KIRI]
/** Foto memudar halus ke bawah (beberapa titik henti supaya kurvanya lembut, tanpa garis). */
const MASKER_BAWAH = 'linear-gradient(to bottom, black 0%, black 50%, rgb(0 0 0 / 0.6) 66%, rgb(0 0 0 / 0.25) 78%, transparent 88%)'
const GAYA_LEBAR_FOTO = { left: `${-TUMPUK * 100}%`, width: `${(1 + 2 * TUMPUK) * 100}%` }

type FilterKategori = 'Semua' | KategoriLomba
const PILIHAN_FILTER: FilterKategori[] = ['Semua', ...KATEGORI_LOMBA]

/** Huruf kecil tanpa aksen, untuk pencarian yang tidak peka huruf besar/kecil maupun aksen. */
const normalisasi = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const rankPeringkat: Record<Peringkat, number> = { 'Juara 1': 0, 'Juara 2': 1, 'Juara 3': 2, 'Best Finalist': 3, Harapan: 4 }

export function BerandaPage() {
  const { penggunaAktif } = useSesi()
  // Katalog dari API: hanya karya berstatus 'disetujui'.
  const katalog = useMuat(apiKatalog.daftar, 'katalog')

  // Datang dari halaman lain lewat LinkSection (menu Navbar, tombol Katalog): lompat instan ke section itu
  // (setelah ScrollRestoration membawa ke atas).
  // Saat Back/Forward (POP) dibiarkan: posisi terakhir dipulihkan ScrollRestoration.
  const lokasi = useLocation()
  const jenisNavigasi = useNavigationType()
  useEffect(() => {
    const tujuan = sectionDiminta(lokasi.state)
    if (jenisNavigasi !== 'POP' && tujuan) gulirKeSection(tujuan, 'instant')
  }, [lokasi.key, lokasi.state, jenisNavigasi])

  const karyaTampil = useMemo(
    () =>
      [...(katalog.data ?? [])].sort(
        (a, b) => b.lomba.tahun - a.lomba.tahun || rankPeringkat[a.peringkat] - rankPeringkat[b.peringkat] || b.karya_id - a.karya_id,
      ),
    [katalog.data],
  )

  // Katalog: filter kategori (Semua / BPC / BCC) + pencarian teks, keduanya bekerja bersamaan.
  const [filter, setFilter] = useState<FilterKategori>('Semua')
  const [cari, setCari] = useState('')
  const inputCari = useRef<HTMLInputElement>(null)
  const hasilKatalog = useRef<HTMLDivElement>(null)
  // Pencarian sudah real-time; Enter / tombol "Cari" menutup keyboard HP dan membawa mata ke hasil.
  const kirimCari = (e: FormEvent) => {
    e.preventDefault()
    inputCari.current?.blur()
    hasilKatalog.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const kataKunci = normalisasi(cari).split(/\s+/).filter(Boolean)
  // Cocok bila SETIAP kata ditemukan di judul, nama lomba, nama tim, atau kampus.
  const cocokCari = (k: KaryaKatalog) => {
    if (kataKunci.length === 0) return true
    const teks = normalisasi([k.judul, k.lomba.nama_lomba, k.tim.nama_tim, k.tim.kampus].join(' '))
    return kataKunci.every((kata) => teks.includes(kata))
  }
  const cocokFilter = (k: KaryaKatalog, f: FilterKategori) => f === 'Semua' || k.lomba.kategori === f
  const karyaKatalog = karyaTampil.filter((k) => cocokFilter(k, filter) && cocokCari(k))
  const jumlahPer = (f: FilterKategori) => karyaTampil.filter((k) => cocokFilter(k, f) && cocokCari(k)).length
  const sedangMencari = kataKunci.length > 0
  // Angka di filter hanya tampil bila katalog benar-benar termuat; saat memuat atau layanan tidak tersedia
  // disembunyikan supaya tidak terlihat seperti katalog kosong (0).
  const adaData = katalog.data !== null
  const teksPenghitung = !adaData
    ? katalog.galat
      ? 'Katalog sedang tidak tersedia'
      : 'Memuat katalog'
    : sedangMencari
    ? `${karyaKatalog.length} karya cocok dengan "${cari.trim()}"${filter === 'Semua' ? '' : ` di ${filter}`}`
    : filter === 'Semua'
      ? `${karyaKatalog.length} karya tersedia`
      : `Menampilkan ${karyaKatalog.length} karya ${filter}`

  return (
    <>
      <title>KARSA: Arsip karya juara BCC dan BPC</title>
      {/* Satu lembar kertas bergrid untuk Hero, Manfaat, Cara kerja, dan Katalog: grid menyambung
          tanpa garis potong, jadi Hero melebur ke section di bawahnya tanpa batas terang-gelap. */}
      {/* -mb-20 pb-20: grid menyambung sampai Footer (menutup mt-20 Footer), tanpa pita polos. */}
      <div className="tekstur-kertas -mb-20 bg-[#F8FAFC] pb-20">
      {/* ============================ HERO ============================ */}
      {/* Tinggi mengikuti isi: teks + tombol, lalu pembatas sobekan. */}
      <section className="relative isolate flex flex-col overflow-hidden text-navy">
        {/* Kolase foto pemenang. Daftar foto ada di FOTO_HERO (src/data/fotoHero.ts).
            3 kolom tanpa celah; tiap foto melebar ke kedua sisi dan dimasker silang-pudar (lihat TUMPUK)
            agar sambungannya membaur seperti satu panorama di semua ukuran layar. */}
        {/* Foto dibuat samar sebagai tekstur: satu opacity + grayscale + blur tipis untuk ketiganya sekaligus. */}
        {/* Masker bawah: foto sudah habis sebelum area transisi, jadi tidak ada garis potong di tepi bawah */}
        <div
          aria-hidden
          className="absolute inset-0 -z-20 grid grid-cols-3 grid-rows-1 gap-0 opacity-[0.22] blur-[1px] grayscale-[30%]"
          style={{ maskImage: MASKER_BAWAH, WebkitMaskImage: MASKER_BAWAH }}
        >
          {FOTO_HERO.slice(0, 3).map((f, i) => {
            const masker = MASKER_TEPI[i] ?? MASKER_TEPI[1]
            return (
              <div key={f.src + i} className="relative min-h-0">
                <img
                  src={f.src}
                  alt=""
                  width={1050}
                  height={1400}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="absolute inset-y-0 h-full max-w-none object-cover object-center"
                  style={{ ...GAYA_LEBAR_FOTO, filter: f.filter, maskImage: masker, WebkitMaskImage: masker }}
                />
              </div>
            )
          })}
        </div>
        {/* Tint putih: tipis di atas supaya siluet pemenang tetap terasa, makin pekat ke bawah */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-white/30 via-white/45 to-white/70" />
        {/* Sorot terang tepat di belakang blok teks, supaya judul navy tidak bersaing dengan wajah/piala */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_45%_at_50%_50%,rgb(248_250_252/0.85),transparent_80%)]"
        />
        {/* Dasar Hero memudar ke warna kertas, supaya foto hilang sebelum section berikutnya */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-b from-transparent to-[#F8FAFC] md:h-56"
        />
        {/* Grid kertas paling atas (di atas foto, tint, dan pudaran) supaya polanya menyambung tanpa jeda ke section berikutnya */}
        <div aria-hidden className="tekstur-kertas absolute inset-0 -z-10" />

        <div className="wadah relative z-10 flex justify-center pt-20 sm:pt-28 lg:pt-32">
          <div className="animate-naik mx-auto flex max-w-4xl flex-col items-center text-center">
            <h1 className="text-[2.6rem] leading-[1.05] font-extrabold text-navy sm:text-6xl lg:text-7xl">
              Belajar langsung dari karya sang {' '}
              <span className="relative inline-block">
                juara
                <svg aria-hidden className="absolute -bottom-2 left-0 -z-10 w-full text-gold" viewBox="0 0 200 12" preserveAspectRatio="none">
                  <path d="M2 9 C 50 2, 150 2, 198 8" pathLength={1} className="coretan-tangan" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:mt-8 sm:text-lg">
              KARSA mengumpulkan karya juara Business Case Competition (BCC) dan Business Plan Competition (BPC), lengkap dengan ringkasan dan
               catatan dari timnya soal kenapa karya itu bisa menang. 
              Masih ada yang bikin bingung? Booking sesi konsultasi langsung dengan timnya.
            </p>
            <div className="mx-auto mt-8 flex w-full max-w-sm flex-col gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center">
              <LinkKatalog className="btn btn-gold px-7 py-3.5 text-base font-bold hover:bg-gold-600 hover:brightness-100">
                Lihat katalog karya
              </LinkKatalog>
              {!penggunaAktif && (
                <Link to="/daftar" className="btn border border-navy/25 bg-white px-7 py-3.5 text-base text-navy hover:border-navy/45 hover:bg-navy/[0.04]">
                  Daftar sebagai peserta
                </Link>
              )}
            </div>
          </div>
        </div>
        {/* Pembatas sobekan, sama dengan yang di atas Katalog. mt = padding atas section Manfaat,
            jadi garis tepat di tengah antara tombol CTA dan judul berikutnya. */}
        <PembatasSobekan className="wadah relative z-10 mt-12 md:mt-16" />
      </section>

      <div className="relative">
        {/* ========================= MANFAAT (berkas 01) ========================= */}
        <ManfaatKarsa />

        {/* ========================= CARA KERJA (berkas 02) ========================= */}
        <CaraKerja />

        {/* Pembatas sobekan dokumen antara Cara kerja dan Katalog */}
        <PembatasSobekan className="wadah" />

        {/* ========================= KATALOG ========================= */}
        <section id={ID_KATALOG} className="scroll-mt-20 py-20 sm:py-24">
          <div className="wadah">
            <h2 className="text-3xl font-extrabold text-navy sm:text-4xl">Karya juara yang bisa kamu pelajari</h2>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div
                role="group"
                aria-label="Filter kategori lomba"
                className="inline-flex shrink-0 self-start rounded-full border border-slate-200 bg-white p-1"
              >
                {PILIHAN_FILTER.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    aria-pressed={filter === f}
                    title={f === 'Semua' ? 'Semua kategori' : NAMA_KATEGORI[f]}
                    className={cx(
                      'inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 text-sm min-[360px]:px-3.5 sm:gap-1.5 font-semibold transition sm:min-h-9 sm:px-5',
                      filter === f ? 'bg-gold text-navy' : 'text-slate-600 hover:bg-slate-100 hover:text-navy',
                    )}
                  >
                    {f}
                    {adaData && (
                      <span className={cx('text-xs font-medium', filter === f ? 'text-navy/70' : 'text-slate-500')}>{jumlahPer(f)}</span>
                    )}
                  </button>
                ))}
              </div>

              <form
                role="search"
                onSubmit={kirimCari}
                className="flex h-[52px] w-full min-w-0 items-center gap-1 rounded-full border border-slate-300 bg-white pr-1 pl-4 transition hover:border-slate-400 has-[input:focus-visible]:border-navy has-[input:focus-visible]:shadow-[0_0_0_3px_var(--color-gold)] sm:h-[46px] sm:flex-1"
              >
                <label htmlFor="cari-karya" className="sr-only">
                  Cari karya
                </label>
                <IkonCari size={18} className="shrink-0 text-slate-500" />
                <input
                  ref={inputCari}
                  id="cari-karya"
                  type="search"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setCari('')}
                  placeholder="Cari judul karya, nama tim, atau lomba..."
                  autoComplete="off"
                  enterKeyHint="search"
                  className="kotak-cari h-full min-w-0 flex-1 bg-transparent px-2 text-[15px] text-navy placeholder:text-slate-500 focus-visible:shadow-none focus-visible:outline-none"
                />
                {cari && (
                  <button
                    type="button"
                    onClick={() => {
                      setCari('')
                      inputCari.current?.focus()
                    }}
                    aria-label="Hapus kata kunci pencarian"
                    className="grid size-9 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy"
                  >
                    <IkonSilang size={16} />
                  </button>
                )}
                <button
                  type="submit"
                  className="h-11 shrink-0 rounded-full bg-gold px-5 text-sm font-bold text-navy transition hover:brightness-105 active:translate-y-px sm:h-9 sm:px-6"
                >
                  Cari
                </button>
              </form>
            </div>
            {/* Penghitung tidak ditampilkan; hanya diumumkan ke pembaca layar. Blok ini juga tujuan gulir tombol "Cari". */}
            <div ref={hasilKatalog} className="h-10 scroll-mt-24">
              <p className="sr-only" aria-live="polite">
                {teksPenghitung}
              </p>
            </div>

            {katalog.memuat ? (
              <Memuat teks="Memuat katalog karya..." />
            ) : katalog.galat ? (
              <GagalMuat galat={katalog.galat} onCobaLagi={katalog.muatUlang} />
            ) : karyaTampil.length === 0 ? (
              <Kosong judul="Katalog masih kosong">Karya juara pilihan KARSA akan muncul di sini.</Kosong>
            ) : karyaKatalog.length === 0 && sedangMencari ? (
              <Kosong
                judul={`Belum ada karya yang cocok dengan "${cari.trim()}"${filter === 'Semua' ? '' : ` di ${filter}`}`}
                aksi={
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={() => setCari('')} className="btn btn-navy">
                      Hapus pencarian
                    </button>
                    {filter !== 'Semua' && karyaTampil.some(cocokCari) && (
                      <button type="button" onClick={() => setFilter('Semua')} className="btn btn-outline">
                        Cari di semua kategori
                      </button>
                    )}
                  </div>
                }
              >
                Coba kata kunci lain, misalnya nama kampus, nama tim, atau sebagian judul karya.
              </Kosong>
            ) : karyaKatalog.length === 0 ? (
              <Kosong
                judul={`Belum ada karya ${filter} di katalog`}
                aksi={
                  <button type="button" onClick={() => setFilter('Semua')} className="btn btn-navy">
                    Lihat semua karya
                  </button>
                }
              >
                Karya {filter === 'Semua' ? '' : NAMA_KATEGORI[filter]} pilihan KARSA akan muncul di sini. Sambil menunggu,
                kamu bisa belajar dari karya kategori lain dulu.
              </Kosong>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {karyaKatalog.map((k) => (
                  <KaryaCard key={k.karya_id} karya={k} />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
      </div>
    </>
  )
}

import { apiKatalog } from '../../lib/api'
import { cx } from '../../lib/format'
import { useMuat } from '../../lib/useMuat'
import { LinkKatalog } from '../layout/LinkSection'
import { useTerlihat } from '../../lib/useTerlihat'
import { CoretanKilau, PanahCatatan, Selotip, Stabilo } from './ArsipDekor'
import { KartuContohKarya } from './KartuContohKarya'
import { PodiumManfaat } from './PodiumManfaat'

const CATATAN = ['Ringkasan karya yang mudah dipahami', 'Blok "Kenapa Karya Ini Menang"', 'Semua karya sudah dicek admin']

/** Contoh isi sobekan tiket. Ilustrasi, diberi label CONTOH; bukan data booking sungguhan. */
const CONTOH_TIKET = ['SAB, 5 DES', '19.00–19.30', 'TOPIK: KEUANGAN', 'TIM ARUNIKA']

/**
 * Section "Apa yang kamu dapat di KARSA" bertema map arsip:
 * tumpukan kertas berkas (arsip karya) dan tiket booking (konsultasi).
 */
export function ManfaatKarsa() {
  // Topik konsultasi dari database; bila belum termuat atau gagal, daftarnya tidak ditampilkan.
  const topik = useMuat(apiKatalog.topik, 'topik')
  const stempel = useTerlihat<HTMLDivElement>()

  return (
    <section
      id="tentang"
      className="relative scroll-mt-20 pt-12 pb-20 sm:pb-28 md:pt-16"
    >
      <div className="wadah">
        {/* Judul + berkas contoh karya (asimetris: teks lebih lebar, berkas di kanan) */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          {/* Kolom kiri setinggi kolom kanan; podium didorong ke bawah supaya garis dasarnya sejajar dengan bawah kartu foto */}
          <div className="flex max-w-2xl flex-col">
            <h2 className="relative isolate text-3xl font-extrabold text-navy sm:text-5xl">
              Apa yang kamu dapat di{' '}
              <span className="relative inline-block">
                <Stabilo>KARSA</Stabilo>
                <CoretanKilau className="absolute -top-4 -right-7 size-7 text-navy sm:-top-5 sm:-right-9 sm:size-9" />
              </span>
            </h2>
            {/* Podium 3 penjelasan (menggantikan paragraf pembuka) */}
            <div className="mt-10 lg:mt-auto lg:pt-10">
              <PodiumManfaat />
            </div>
          </div>
          <KartuContohKarya />
        </div>

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Tumpukan kertas berkas */}
          <div className="relative pt-3 lg:col-span-6">
            <div aria-hidden className="absolute inset-0 top-3 -rotate-1 rounded-[8px] border border-garis bg-[#F1EBDD] sm:-rotate-3" />
            <div aria-hidden className="absolute inset-0 top-3 rotate-1 rounded-[8px] border border-garis bg-[#F6F1E5] sm:rotate-2" />
            <article className="relative rounded-[8px] border border-garis bg-kertas p-7 pb-24 shadow-[0_10px_24px_-18px_rgb(20_33_61/0.5)] sm:-rotate-[0.5deg] sm:p-9 sm:pb-24">
              <Selotip className="-top-3 left-10 -rotate-3" />
              <h3 className="max-w-md text-2xl font-extrabold text-navy sm:text-3xl">Arsip karya juara + analisis kemenangannya</h3>
              <p className="mt-3 max-w-lg text-slate-600">
                Bukan sekadar file juara. Tiap karya dilengkapi penjelasan dari timnya sendiri soal apa yang membuat juri
                memilih mereka.
              </p>
              {/* Catatan pinggir: panah goresan tangan, bukan ikon centang */}
              <ul className="mt-6 space-y-2.5 border-l-2 border-dashed border-gold/70 pl-4">
                {CATATAN.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-[15px] text-navy/85">
                    <PanahCatatan className="mt-1.5 h-3 w-6 shrink-0 text-navy/55" />
                    {t}
                  </li>
                ))}
              </ul>
              <LinkKatalog
                className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4 hover:decoration-navy"
              >
                Lihat karya <span aria-hidden>→</span>
              </LinkKatalog>
              {/* Stempel: muncul sekali saat terlihat */}
              <div ref={stempel.ref} aria-hidden className="absolute right-5 bottom-6 -rotate-12 opacity-80 sm:right-7">
                <div
                  className={cx(
                    'rounded-[6px] border-4 border-double border-navy px-3 py-1.5 font-mono text-xs font-bold tracking-[0.15em] text-navy sm:text-sm',
                    stempel.terlihat ? 'animasi-stempel' : 'opacity-0',
                  )}
                >
                  DICEK ADMIN
                </div>
              </div>
            </article>
          </div>

          {/* Tiket booking */}
          <div className="lg:col-span-6 lg:mt-16">
            <article className="tiket-perforasi relative flex flex-col overflow-hidden rounded-[10px] bg-navy text-white sm:flex-row lg:rotate-1">
              <div className="flex-1 p-7 pl-9 sm:p-8 sm:pl-10">
                <h3 className="max-w-xs text-2xl font-extrabold sm:text-3xl">Konsultasi terjadwal dengan tim juara</h3>
                <p className="mt-3 text-white/75">
                  Pilih slot yang dibuka tim juara, tentukan topiknya, langsung terkonfirmasi. Tidak perlu chat pribadi atau
                  spam DM. Semua lewat jadwal dan link meeting yang tercatat di KARSA.
                </p>
                {topik.galat && (
                  <p className="mt-6 text-sm text-white/75">
                    Daftar topik belum bisa dimuat.{' '}
                    <button type="button" onClick={topik.muatUlang} className="min-h-11 font-semibold text-gold underline underline-offset-4">
                      Coba lagi
                    </button>
                  </p>
                )}
                {topik.data && topik.data.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Topik konsultasi">
                    {topik.data.map((t) => (
                      <li key={t.topik_id} className="rounded-[3px] border border-white/25 px-2 py-1 font-mono text-[11px] text-white/85">
                        {t.nama_topik}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Garis sobekan + takik di kedua ujung */}
              <div aria-hidden className="relative border-t-2 border-dashed border-white/25 sm:border-t-0 sm:border-l-2">
                <span className="absolute top-0 left-0 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F8FAFC]" />
                <span className="absolute top-0 right-0 size-5 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F8FAFC] sm:top-auto sm:right-auto sm:bottom-0 sm:left-0 sm:-translate-x-1/2 sm:translate-y-1/2" />
              </div>

              {/* Sobekan tiket */}
              <div className="p-6 pl-9 font-mono text-xs sm:w-44 sm:pl-6">
                <p className="text-[10px] font-bold tracking-[0.15em] text-white/60">CONTOH BOOKING</p>
                <ul className="mt-3 space-y-1.5">
                  {CONTOH_TIKET.map((baris, i) => (
                    <li key={baris} className={i === 0 ? 'text-base font-bold text-gold' : 'text-white/85'}>
                      {baris}
                    </li>
                  ))}
                </ul>
                <div
                  aria-hidden
                  className="mt-5 h-8 w-full max-w-36 opacity-50"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, #fff 0 2px, transparent 2px 4px, #fff 4px 5px, transparent 5px 8px, #fff 8px 11px, transparent 11px 13px)',
                  }}
                />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}

import { cx } from '../../lib/format'
import { Selotip } from './ArsipDekor'

const LANGKAH: { judul: string; isi: string }[] = [
  { judul: 'Baca karya juara', isi: 'Pelajari ringkasan dan alasan kenapa karya itu menang.' },
  { judul: 'Pilih jadwal', isi: 'Ambil slot yang dibuka tim juara, lalu tentukan topiknya.' },
  { judul: 'Ngobrol lewat meeting', isi: 'Link Meet/Zoom langsung muncul di Sesi Saya.' },
]

/** Rotasi kartu indeks bergantian. HP lebih tipis supaya tetap rapi. */
const ROTASI = ['-rotate-1 md:-rotate-2', 'rotate-[0.5deg] md:rotate-1', '-rotate-[0.5deg] md:-rotate-1']

/** Lengkung putus-putus kuning penghubung kartu: horizontal (md+) dan vertikal (HP). */
function Penghubung() {
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 96 40"
        fill="none"
        className="absolute top-10 -right-[4.5rem] z-10 hidden h-10 w-24 md:block"
      >
        <path d="M4 30C26 4 64 2 88 22" stroke="#FFC928" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
        <path d="M80 16l8 6-9 3" stroke="#FFC928" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg aria-hidden viewBox="0 0 40 56" fill="none" className="absolute -bottom-12 left-12 z-10 h-14 w-10 md:hidden">
        <path d="M8 4C32 16 32 36 14 50" stroke="#FFC928" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
        <path d="M12 42l1 9 8-3" stroke="#FFC928" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  )
}

/**
 * Garis putus-putus kuning dari bawah berkas/tiket section sebelumnya menuju judul "Cara kerjanya":
 * titik simpul di awal, lengkung, lalu panah ke judul. Ukuran px tetap supaya garis tidak terdistorsi.
 * Blok ditarik ke atas (margin negatif) agar mulai di celah antar-section.
 */
function PenghubungSection() {
  return (
    <div aria-hidden className="pointer-events-none relative -mt-40 mb-3 h-40">
      <svg viewBox="0 0 160 160" fill="none" className="absolute bottom-0 left-0 h-40 w-40">
        <circle cx="120" cy="16" r="5" fill="#FFC928" stroke="#14213D" strokeWidth="1.5" />
        <path d="M120 24C122 70 70 70 52 96C40 114 34 128 30 146" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="6 7" strokeLinecap="round" />
        <path d="M22 138l8 10 7-11" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

/**
 * "Cara kerjanya" bertema map arsip: tiga kartu indeks bergaris dengan nomor berkas,
 * dihubungkan lengkung putus-putus kuning. Alur KARSA memang tiga langkah.
 */
export function CaraKerja() {
  return (
    <section id="cara-kerja" aria-labelledby="judul-cara-kerja" className="scroll-mt-20 py-20 sm:py-24">
      <div className="wadah">
        <PenghubungSection />
        <h2 id="judul-cara-kerja" className="text-3xl font-extrabold text-navy sm:text-4xl">
          Cara kerjanya
        </h2>
        <ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-12">
          {LANGKAH.map(({ judul, isi }, i) => (
            <li key={judul} className="relative">
              <div
                className={cx(
                  'kertas-bergaris relative h-full rounded-[6px] border border-garis p-6 pt-8 shadow-[0_8px_20px_-14px_rgb(20_33_61/0.45)]',
                  ROTASI[i],
                )}
              >
                {i === 1 && <Selotip className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />}
                <h3 className="text-xl font-bold text-navy">
                  {judul}
                </h3>
                <p className="mt-2 leading-7 text-slate-700">{isi}</p>
              </div>
              {i < LANGKAH.length - 1 && <Penghubung />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

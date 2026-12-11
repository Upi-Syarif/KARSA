import { cx } from '../../lib/format'
import { useTerlihat } from '../../lib/useTerlihat'

interface Pilar {
  no: '01' | '02' | '03'
  judul: string
  isi: string
  /** Tinggi pilar di md ke atas: tengah paling tinggi, kiri sedang, kanan paling rendah (anak tangga podium). */
  tinggi: string
}

/** Urutan DOM = urutan podium 2–1–3. */
const PILAR: Pilar[] = [
  {
    no: '02',
    judul: 'Arsip karya juara',
    isi: 'Karya juara BCC dan BPC terkumpul rapi dalam satu katalog.',
    tinggi: 'md:min-h-[19rem]',
  },
  {
    no: '01',
    judul: 'Alasan menangnya ditulis',
    isi: "Tiap karya punya blok 'Kenapa Karya Ini Menang' langsung dari timnya.",
    tinggi: 'md:min-h-[24rem]',
  },
  {
    no: '03',
    judul: 'Konsultasi terjadwal',
    isi: 'Pilih slot yang dibuka tim juara, link meeting otomatis muncul di Sesi Saya.',
    tinggi: 'md:min-h-[15.5rem]',
  },
]

/**
 * Podium editorial berisi tiga penjelasan KARSA (bukan link).
 * md ke atas: tiga pilar menempel urutan 2–1–3 di atas satu garis dasar navy; pilar 01 satu-satunya titik fokus (navy + garis kuning).
 * HP: bertumpuk 01, 02, 03 dari atas, masing-masing menapak di garis navy-nya sendiri.
 * Teks ada di dalam pilar; tidak ada ikon, badge, atau bayangan. Peringkat cukup ditandai indeks kecil #1/#2/#3
 * di pojok kanan atas: di layar lebar tinggi pilar sudah menunjukkan urutan, di HP (pilar bertumpuk sama tinggi)
 * indeks inilah yang menjaga urutan podium tetap terbaca.
 */
export function PodiumManfaat() {
  const { ref, terlihat } = useTerlihat<HTMLOListElement>()
  return (
    <ol ref={ref} className="flex flex-col gap-4 md:grid md:grid-cols-3 md:items-end md:gap-0 md:border-b-2 md:border-navy">
      {PILAR.map((p, i) => {
        const utama = p.no === '01'
        return (
          <li
            key={p.no}
            className={cx(
              'relative flex flex-col rounded-t-lg rounded-b-none border-b-2 border-b-navy px-5 pt-5 pb-6 md:border-b-0 lg:px-4 xl:px-5',
              p.tinggi,
              utama
                ? 'order-first z-10 bg-navy text-white md:order-none'
                : cx(
                    'border-x border-t border-slate-200 bg-white',
                    p.no === '02' ? 'order-2 border-t-navy/50 md:order-none md:-mr-px' : 'order-3 md:order-none md:-ml-px',
                  ),
              terlihat ? 'animate-podium' : 'md:opacity-0',
            )}
            style={terlihat ? { animationDelay: `${i * 110}ms` } : undefined}
          >
            {utama && <span aria-hidden className="absolute inset-x-0 top-0 h-1 rounded-t-lg bg-gold" />}
            <span
              aria-hidden
              className={cx('absolute top-5 right-5 font-mono text-xs leading-none font-semibold lg:right-4 xl:right-5', utama ? 'text-gold' : 'text-slate-500')}
            >
              #{Number(p.no)}
            </span>
            <span className="sr-only">Peringkat {Number(p.no)}: </span>
            <h3 className={cx('pr-8 text-lg leading-snug font-bold', utama ? 'text-white' : 'text-navy')}>{p.judul}</h3>
            <p className={cx('mt-1.5 text-sm leading-relaxed', utama ? 'text-slate-300' : 'text-slate-600')}>{p.isi}</p>
          </li>
        )
      })}
    </ol>
  )
}

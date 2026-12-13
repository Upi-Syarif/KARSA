import { cx } from '../../lib/format'
import { useTerlihat } from '../../lib/useTerlihat'

interface Pilar {
  posisi: 1 | 2 | 3
  judul: string
  isi: string
  /** Tinggi pilar di md ke atas: tengah paling tinggi, kiri sedang, kanan paling rendah (anak tangga podium). */
  tinggi: string
}

/** Urutan DOM = urutan podium #2 – #1 – #3. */
const PILAR: Pilar[] = [
  {
    posisi: 2,
    judul: 'Arsip karya juara',
    isi: 'Karya juara BCC dan BPC terkumpul rapi dalam satu katalog.',
    tinggi: 'md:min-h-[19rem]',
  },
  {
    posisi: 1,
    judul: 'Alasan menangnya ditulis',
    isi: "Tiap karya punya blok 'Kenapa Karya Ini Menang' langsung dari timnya.",
    tinggi: 'md:min-h-[24rem]',
  },
  {
    posisi: 3,
    judul: 'Konsultasi terjadwal',
    isi: 'Pilih slot yang dibuka tim juara, link meeting otomatis muncul di Sesi Saya.',
    tinggi: 'md:min-h-[15.5rem]',
  },
]

/**
 * Podium editorial berisi tiga penjelasan KARSA (bukan link).
 * md ke atas: tiga pilar menempel urutan #2 – #1 – #3 di atas satu garis dasar navy; pilar tengah navy jadi
 * satu-satunya titik fokus, urutan podium terbaca dari tinggi pilar. HP: bertumpuk #1, #2, #3, masing-masing
 * menapak di garis navy-nya sendiri. Isi pilar hanya judul + keterangan: tanpa label nomor, ikon, badge, atau bayangan.
 */
export function PodiumManfaat() {
  const { ref, terlihat } = useTerlihat<HTMLOListElement>()
  return (
    <ol ref={ref} className="flex flex-col gap-4 md:grid md:grid-cols-3 md:items-end md:gap-0 md:border-b-2 md:border-navy">
      {PILAR.map((p, i) => {
        const utama = p.posisi === 1
        return (
          <li
            key={p.posisi}
            className={cx(
              'relative flex flex-col rounded-t-lg border-b-2 border-b-navy px-5 pt-5 pb-6 md:border-b-0 lg:px-4 xl:px-5',
              p.tinggi,
              utama
                ? 'order-first z-10 bg-navy text-white md:order-none'
                : cx(
                    'border-x border-t border-slate-200 bg-white',
                    p.posisi === 2 ? 'order-2 md:order-none md:-mr-px' : 'order-3 md:order-none md:-ml-px',
                  ),
              terlihat ? 'animate-podium' : 'md:opacity-0',
            )}
            style={terlihat ? { animationDelay: `${i * 110}ms` } : undefined}
          >
            {/* Hanya judul + keterangan. Urutan podium untuk pembaca layar saja (urutan DOM #2–#1–#3). */}
            <h3 className={cx('text-lg leading-snug font-bold', utama ? 'text-white' : 'text-navy')}>
              <span className="sr-only">Peringkat {p.posisi}: </span>
              {p.judul}
            </h3>
            <p className={cx('mt-1.5 text-sm leading-relaxed', utama ? 'text-slate-200' : 'text-slate-600')}>{p.isi}</p>
          </li>
        )
      })}
    </ol>
  )
}

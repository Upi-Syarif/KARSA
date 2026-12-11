import { Link } from 'react-router-dom'
import { useKarsa } from '../../context/karsa-context'
import type { Karya } from '../../types/karsa'
import { FotoTim } from '../ui/FotoTim'

/**
 * Kartu katalog versi editorial: foto bersih tanpa tempelan, lalu tiga lapis teks
 * (kategori · lomba, judul, tim & kampus). Peringkat dan kode arsip ada di halaman detail.
 */
export function KaryaCard({ karya }: { karya: Karya }) {
  const { cariTim, cariLomba } = useKarsa()
  const tim = cariTim(karya.tim_id)
  const lomba = cariLomba(karya.lomba_id)
  if (!tim || !lomba) return null

  return (
    <Link
      to={`/karya/${karya.karya_id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(20_33_61/0.45)]"
    >
      <div className="aspect-[4/3] overflow-hidden bg-navy">
        <FotoTim tim={tim} className="size-full transition duration-500 group-hover:scale-105" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-1 text-xs text-slate-500">
          <span className="font-semibold tracking-wider text-navy uppercase">{lomba.kategori}</span>
          <span aria-hidden> · </span>
          {lomba.nama_lomba}
        </p>
        <h3 className="mt-2.5 line-clamp-2 text-lg leading-snug font-bold text-navy">{karya.judul}</h3>
        <div className="mt-auto min-w-0 pt-5">
          <div className="border-t border-slate-200 pt-4 text-sm">
            <p className="truncate font-semibold text-ink">Tim {tim.nama_tim}</p>
            <p className="truncate text-slate-500">{tim.kampus}</p>
          </div>
        </div>
      </div>
    </Link>
  )
}

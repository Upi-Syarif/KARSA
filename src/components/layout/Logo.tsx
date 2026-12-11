import { Link } from 'react-router-dom'
import { cx } from '../../lib/format'

/**
 * Wordmark teks sementara. Logo final belum ditentukan pemilik produk (R-23),
 * jadi yang tampil adalah nama produk dengan garis tiga warna medali sebagai motif.
 */
export function Logo({ terang = true, className }: { terang?: boolean; className?: string }) {
  return (
    <Link to="/" className={cx('group inline-flex min-h-11 flex-col justify-center gap-1', className)} aria-label="KARSA, ke beranda">
      <span className={cx('font-display text-2xl leading-none font-extrabold tracking-tight', terang ? 'text-white' : 'text-navy')}>
        KARSA
      </span>
      <span aria-hidden className="flex h-1 w-full overflow-hidden rounded-full">
        <span className="flex-1 bg-silver" />
        <span className="flex-[1.4] bg-gold transition-all group-hover:flex-[2.4]" />
        <span className="flex-1 bg-bronze" />
      </span>
    </Link>
  )
}

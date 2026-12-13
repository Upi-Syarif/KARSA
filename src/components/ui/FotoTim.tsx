import { useState } from 'react'
import { cx, inisial } from '../../lib/format'
import type { Tim } from '../../types/karsa'

/** Foto tim dengan cadangan inisial bila gambar gagal dimuat. */
export function FotoTim({
  tim,
  className,
  besar,
  prioritas,
}: {
  /** Tim dari data tiruan atau dari API (foto_url API bisa null). */
  tim: Pick<Tim, 'nama_tim' | 'kampus'> & { foto_url: string | null }
  className?: string
  besar?: boolean
  /** true untuk foto utama di atas lipatan: dimuat segera dengan prioritas tinggi (R-40). */
  prioritas?: boolean
}) {
  const [gagal, setGagal] = useState(false)
  if (gagal || !tim.foto_url) {
    return (
      <div
        className={cx('pola-grid grid place-items-center bg-navy font-display font-bold text-gold', className)}
        role="img"
        aria-label={`Foto tim ${tim.nama_tim}`}
      >
        <span className={besar ? 'text-5xl' : 'text-2xl'}>{inisial(tim.nama_tim)}</span>
      </div>
    )
  }
  return (
    <img
      src={tim.foto_url}
      alt={`Tim ${tim.nama_tim} dari ${tim.kampus} bersama piala/plakat kemenangan`}
      width={900}
      height={675}
      loading={prioritas ? 'eager' : 'lazy'}
      fetchPriority={prioritas ? 'high' : 'auto'}
      decoding="async"
      onError={() => setGagal(true)}
      className={cx('object-cover', className)}
    />
  )
}

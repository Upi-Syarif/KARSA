import { cx } from '../../lib/format'

/** Kotak pesan galat di form. */
export function PesanGalat({ pesan, className }: { pesan: string | null; className?: string }) {
  if (!pesan) return null
  return (
    <p role="alert" className={cx('rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800', className)}>
      {pesan}
    </p>
  )
}

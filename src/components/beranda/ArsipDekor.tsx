/**
 * Elemen dekoratif tema "map arsip juara" (KARSA = Katalog Arsip ...).
 * Semua SVG inline buatan sendiri, dekoratif (aria-hidden) kecuali teks label.
 */
import type { ReactNode } from 'react'
import { cx } from '../../lib/format'

/** Pembatas sobekan dokumen: garis potong putus-putus, tanda + di kedua ujung, gunting di kiri. */
export function PembatasSobekan({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cx('flex items-center gap-2 text-navy/35', className)}>
      <span className="font-mono text-lg leading-none">+</span>
      <svg viewBox="0 0 24 24" className="size-5 shrink-0 -rotate-90 text-navy/45" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="6" cy="7" r="3" />
        <circle cx="6" cy="17" r="3" />
        <path d="M8.5 8.6 20 18M8.5 15.4 20 6" />
      </svg>
      <span className="h-0 flex-1 border-t-2 border-dashed border-navy/20" />
      <span className="font-mono text-lg leading-none">+</span>
    </div>
  )
}

/** Kata yang dicoret stabilo kuning: garis tebal miring di belakang teks. */
export function Stabilo({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      <span
        aria-hidden
        className="absolute inset-x-[-0.12em] bottom-[0.06em] -z-10 h-[0.48em] -rotate-2 skew-x-[-14deg] rounded-[3px] bg-gold"
      />
      {children}
    </span>
  )
}

/** Potongan selotip kuning semi-transparan dengan tepi sobek. */
export function Selotip({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx('absolute block h-6 w-20 bg-gold/70 shadow-[0_1px_2px_rgb(20_33_61/0.15)]', className)}
      style={{ clipPath: 'polygon(3% 8%, 97% 0, 100% 50%, 96% 100%, 4% 94%, 0 45%)' }}
    />
  )
}

/** Penjepit kertas (paperclip) logam. */
export function PenjepitKertas({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 64" className={cx('absolute block', className)} fill="none">
      <path
        d="M8 22V10a4 4 0 0 1 8 0v38a7 7 0 0 1-14 0V16"
        stroke="#64748B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M8 22v24a3 3 0 0 0 6 0V18" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

/** Tiga goresan tangan penanda di dekat judul (bukan glyph bintang). */
export function CoretanKilau({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={cx('block', className)} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <path d="M6 30c3-2 6-5 9-8" />
      <path d="M19 6c.5 4 .6 8 .2 12" />
      <path d="M33 13c-3 1.6-5.5 3.6-7.6 6" />
    </svg>
  )
}

/** Panah kecil goresan tangan untuk catatan pinggir. */
export function PanahCatatan({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 26 14" className={cx('block', className)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1.5 8.5c5-1.2 10.5-1.6 19-1" />
      <path d="M16.5 3.2 21.5 7.4l-4.6 4" />
    </svg>
  )
}

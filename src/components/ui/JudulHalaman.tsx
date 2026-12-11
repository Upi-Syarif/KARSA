import type { ReactNode } from 'react'

/** Pita judul halaman bernuansa navy dengan tekstur grid. */
export function JudulHalaman({
  label,
  judul,
  deskripsi,
  aksi,
  children,
}: {
  label?: string
  judul: ReactNode
  deskripsi?: ReactNode
  aksi?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="pola-grid relative overflow-hidden bg-navy text-white">
      <div aria-hidden className="absolute -top-24 -right-16 size-72 rounded-full border-[28px] border-gold/10" />
      <div aria-hidden className="absolute bottom-0 left-0 h-1 w-1/3 bg-gold" />
      <div className="wadah relative py-10 sm:py-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {label && (
              <p className="mb-2 text-sm font-semibold text-gold">{label}</p>
            )}
            <h1 className="text-3xl font-extrabold sm:text-4xl">{judul}</h1>
            {deskripsi && <p className="mt-3 text-[15px] leading-relaxed text-white/75">{deskripsi}</p>}
          </div>
          {aksi}
        </div>
        {children}
      </div>
    </section>
  )
}

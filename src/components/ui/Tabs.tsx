import { useEffect, useRef } from 'react'
import { cx } from '../../lib/format'

export interface ItemTab<K extends string> {
  kunci: K
  label: string
  jumlah?: number
}

export function Tabs<K extends string>({
  daftar,
  aktif,
  onPilih,
}: {
  daftar: ItemTab<K>[]
  aktif: K
  onPilih: (k: K) => void
}) {
  const wadah = useRef<HTMLDivElement>(null)

  // Pastikan tab aktif selalu terlihat saat bar tab perlu digeser (layar HP)
  useEffect(() => {
    const el = wadah.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    const kotak = wadah.current
    if (!el || !kotak) return
    kotak.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' })
  }, [aktif])

  return (
    <div ref={wadah} className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <div role="tablist" className="inline-flex min-w-full gap-1 rounded-2xl bg-white p-1.5 ring-1 ring-slate-200 sm:min-w-0">
        {daftar.map((t) => (
          <button
            key={t.kunci}
            role="tab"
            aria-selected={aktif === t.kunci}
            onClick={() => onPilih(t.kunci)}
            className={cx(
              'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition sm:flex-none',
              aktif === t.kunci ? 'bg-navy text-white shadow' : 'text-slate-600 hover:bg-slate-100 hover:text-navy',
            )}
          >
            {t.label}
            {t.jumlah !== undefined && t.jumlah > 0 && (
              <span
                className={cx(
                  'rounded-full px-1.5 py-0.5 text-[11px] font-bold',
                  aktif === t.kunci ? 'bg-gold text-navy' : 'bg-navy/10 text-navy',
                )}
              >
                {t.jumlah}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

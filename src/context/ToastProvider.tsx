import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { cx } from '../lib/format'
import { ToastContext, type JenisToast } from './toast-context'

interface Toast {
  id: number
  pesan: string
  jenis: JenisToast
}

let urutan = 0

const ikon: Record<JenisToast, string> = { sukses: '✓', galat: '!', info: 'i' }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [daftar, setDaftar] = useState<Toast[]>([])

  const tutup = useCallback((id: number) => setDaftar((d) => d.filter((t) => t.id !== id)), [])

  const tampilkan = useCallback(
    (pesan: string, jenis: JenisToast = 'sukses') => {
      const id = ++urutan
      setDaftar((d) => [...d.slice(-2), { id, pesan, jenis }])
      setTimeout(() => tutup(id), 4200)
    },
    [tutup],
  )

  const value = useMemo(() => ({ tampilkan }), [tampilkan])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:pr-6"
      >
        {daftar.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cx(
              'toast-masuk pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg',
              t.jenis === 'sukses' && 'border-navy/10 bg-navy text-white',
              t.jenis === 'galat' && 'border-red-200 bg-red-50 text-red-900',
              t.jenis === 'info' && 'border-slate-200 bg-white text-ink',
            )}
          >
            <span
              className={cx(
                'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-bold',
                t.jenis === 'sukses' && 'bg-gold text-navy',
                t.jenis === 'galat' && 'bg-red-600 text-white',
                t.jenis === 'info' && 'bg-navy text-white',
              )}
            >
              {ikon[t.jenis]}
            </span>
            <p className="flex-1 leading-snug">{t.pesan}</p>
            <button onClick={() => tutup(t.id)} className="-my-2 -mr-2 grid size-11 shrink-0 place-items-center opacity-70 hover:opacity-100" aria-label="Tutup notifikasi">
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { IkonSilang } from './Ikon'

interface Props {
  terbuka: boolean
  onTutup: () => void
  judul: string
  deskripsi?: ReactNode
  children: ReactNode
}

export function Modal({ terbuka, onTutup, judul, deskripsi, children }: Props) {
  const idJudul = useId()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!terbuka) return
    const sebelumnya = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const fokus = panel.current?.querySelector<HTMLElement>('textarea, input, select, button[data-autofocus]')
    fokus?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onTutup()
      // Kunci Tab di dalam dialog supaya fokus tidak lari ke halaman di belakangnya
      if (e.key !== 'Tab' || !panel.current) return
      const bisaFokus = panel.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)',
      )
      const pertama = bisaFokus[0]
      const terakhir = bisaFokus[bisaFokus.length - 1]
      if (e.shiftKey && document.activeElement === pertama) {
        e.preventDefault()
        terakhir?.focus()
      } else if (!e.shiftKey && document.activeElement === terakhir) {
        e.preventDefault()
        pertama?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
      sebelumnya?.focus()
    }
  }, [terbuka, onTutup])

  if (!terbuka) return null

  // Dirender langsung ke <body>: wadah beranimasi (animate-naik menyisakan transform) membuat
  // position: fixed terkunci di wadah itu, sehingga latar gelap tidak menutup seluruh layar.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-navy-900/70" onClick={onTutup} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        className="animate-naik relative max-h-[92svh] w-full overflow-y-auto rounded-t-3xl border-t-4 border-gold bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-7"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id={idJudul} className="text-xl font-bold text-navy">
              {judul}
            </h2>
            {deskripsi && <div className="mt-1 text-sm text-slate-600">{deskripsi}</div>}
          </div>
          <button onClick={onTutup} className="btn-ghost -mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg" aria-label="Tutup">
            <IkonSilang />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

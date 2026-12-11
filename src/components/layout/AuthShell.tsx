import type { ReactNode } from 'react'
import { IkonCentang } from '../ui/Ikon'

const MANFAAT = [
  'Booking sesi konsultasi dengan tim juara, langsung terkonfirmasi.',
  'Lihat jadwal dan link meeting di halaman Sesi Saya.',
  'Batalkan sesi kalau berhalangan, slotnya dibuka lagi untuk peserta lain.',
  'Laporkan karya yang bermasalah supaya dicek admin.',
]

/** Kerangka halaman masuk/daftar: panel navy berisi fungsi akun (desktop), form di kanan. */
export function AuthShell({ judul, subjudul, children }: { judul: string; subjudul: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-[0.9fr_1.1fr]">
      <div className="pola-grid relative hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col lg:justify-center lg:p-12">
        <div aria-hidden className="absolute -right-24 -bottom-24 size-96 rounded-full border-[40px] border-gold/10" />
        <div className="relative max-w-md">
          <p className="font-display text-3xl leading-snug font-bold">Yang bisa kamu lakukan dengan akun peserta</p>
          <ul className="mt-8 space-y-4">
            {MANFAAT.map((m) => (
              <li key={m} className="flex gap-3 text-white/85">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gold text-navy">
                  <IkonCentang size={14} strokeWidth={3} />
                </span>
                {m}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-white/70">Akun tim pemenang dan admin dibuatkan langsung oleh admin KARSA.</p>
        </div>
      </div>
      <div className="pola-titik flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-extrabold text-navy sm:text-4xl">{judul}</h1>
          <p className="mt-2 text-slate-600">{subjudul}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}

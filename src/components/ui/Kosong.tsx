import type { ReactNode } from 'react'
import { IkonFile } from './Ikon'

export function Kosong({ judul, children, aksi }: { judul: string; children?: ReactNode; aksi?: ReactNode }) {
  return (
    <div className="pola-diagonal rounded-2xl border border-dashed border-navy/20 px-6 py-12 text-center">
      <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-white text-navy ring-1 ring-navy/10">
        <IkonFile size={22} />
      </div>
      <p className="font-display text-lg font-bold text-navy">{judul}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">{children}</p>}
      {aksi && <div className="mt-5 flex justify-center">{aksi}</div>}
    </div>
  )
}

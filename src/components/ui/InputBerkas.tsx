import { useId, useRef } from 'react'
import { BATAS_UNGGAH_BYTE } from '../../lib/berkas'
import { cx } from '../../lib/format'
import { IkonFile, IkonSilang, IkonUnggah } from './Ikon'

function ukuran(byte: number) {
  return byte > 1_000_000 ? `${(byte / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(byte / 1000))} KB`
}

interface Props {
  label: string
  wajib?: boolean
  accept: string
  keterangan: string
  berkas: File | null
  onPilih: (f: File | null) => void
  onGalat: (pesan: string) => void
}

/** Area unggah berkas dengan tampilan nama & ukuran file yang dipilih. */
export function InputBerkas({ label, wajib, accept, keterangan, berkas, onPilih, onGalat }: Props) {
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)

  const pilih = (f: File | undefined) => {
    if (!f) return
    const ekstensi = accept.split(',').map((x) => x.trim().toLowerCase())
    if (!ekstensi.some((e) => f.name.toLowerCase().endsWith(e))) {
      onGalat(`Format ${label.toLowerCase()} harus ${ekstensi.join(', ')}.`)
      return
    }
    if (f.size > BATAS_UNGGAH_BYTE) {
      onGalat(`Ukuran ${label.toLowerCase()} maksimal 10 MB.`)
      return
    }
    onPilih(f)
  }

  return (
    <div>
      <span className="label">
        {label} {wajib ? <span className="text-red-600">*</span> : <span className="font-normal text-slate-500">(opsional)</span>}
      </span>
      <input
        ref={ref}
        id={id}
        type="file"
        accept={accept}
        className="peer sr-only"
        onChange={(e) => pilih(e.target.files?.[0])}
      />
      {berkas ? (
        <div className="flex items-center gap-3 rounded-xl border-2 border-navy/15 bg-white p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-navy text-gold">
            <IkonFile size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-ink">{berkas.name}</span>
            <span className="block text-xs text-slate-500">{ukuran(berkas.size)}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              onPilih(null)
              if (ref.current) ref.current.value = ''
            }}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-red-600"
            aria-label={`Hapus ${label}`}
          >
            <IkonSilang size={16} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            pilih(e.dataTransfer.files[0])
          }}
          className={cx(
            'flex cursor-pointer flex-col peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-navy/50 hover:bg-gold-100/30',
          )}
        >
          <IkonUnggah size={22} className="text-navy" />
          <span className="text-sm font-semibold text-navy">Pilih atau seret file ke sini</span>
          <span className="text-xs text-slate-500">{keterangan}</span>
        </label>
      )}
    </div>
  )
}

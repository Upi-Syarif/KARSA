import { cx } from '../../lib/format'
import type { KategoriLomba, Peringkat, StatusKarya, StatusKonsultasi, TingkatLomba } from '../../types/karsa'

const gayaPeringkat: Record<Peringkat, string> = {
  'Juara 1': 'bg-gold text-navy ring-gold-600/40',
  'Juara 2': 'bg-silver text-navy ring-slate-400/50',
  'Juara 3': 'bg-bronze text-navy ring-orange-700/30',
  'Best Finalist': 'bg-navy text-gold ring-gold/50',
  Harapan: 'bg-white text-navy ring-navy/20',
}

export function PeringkatBadge({ peringkat, className }: { peringkat: Peringkat; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ring-1',
        gayaPeringkat[peringkat],
        className,
      )}
    >
      {peringkat}
    </span>
  )
}

const gayaStatusKarya: Record<StatusKarya, { label: string; kelas: string }> = {
  menunggu: { label: 'Menunggu', kelas: 'bg-amber-50 text-amber-800 ring-amber-200' },
  disetujui: { label: 'Disetujui', kelas: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  ditolak: { label: 'Ditolak', kelas: 'bg-red-50 text-red-800 ring-red-200' },
  dihapus: { label: 'Dihapus admin', kelas: 'bg-slate-100 text-slate-600 ring-slate-200' },
}

export function StatusKaryaBadge({ status }: { status: StatusKarya }) {
  const g = gayaStatusKarya[status]
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1', g.kelas)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {g.label}
    </span>
  )
}

export function StatusSesiBadge({ status }: { status: StatusKonsultasi }) {
  return status === 'terjadwal' ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      Terjadwal
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      Dibatalkan
    </span>
  )
}

export function KategoriBadge({ kategori }: { kategori: KategoriLomba }) {
  return (
    <span className="rounded-md bg-navy px-1.5 py-0.5 text-[11px] font-bold text-gold">
      {kategori}
    </span>
  )
}

const labelTingkat: Record<TingkatLomba, string> = {
  kampus: 'Tingkat kampus',
  nasional: 'Nasional',
  internasional: 'Internasional',
}

export function TingkatLabel({ tingkat }: { tingkat: TingkatLomba }) {
  return <>{labelTingkat[tingkat]}</>
}

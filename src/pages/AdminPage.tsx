import { useRef, type KeyboardEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DaftarLaporan } from '../components/admin/DaftarLaporan'
import { KelolaAkunPemenang } from '../components/admin/KelolaAkunPemenang'
import { apiAdmin } from '../lib/api'
import { cx } from '../lib/format'
import { useMuat } from '../lib/useMuat'

type KunciTab = 'laporan' | 'akun'
const TAB_VALID: KunciTab[] = ['laporan', 'akun']

/**
 * Dashboard Admin bergaya halaman detail karya: metadata, judul, dan tab langsung di atas kertas bergrid,
 * isi tab mengalir tanpa kotak pembungkus. Semua angka dan isi diambil dari api/admin/*.
 */
export function AdminPage() {
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab') as KunciTab | null
  // Tab yang tidak dikenal (termasuk tautan ke tab lama yang sudah dihapus) jatuh ke Laporan Karya.
  const tab: KunciTab = tabParam && TAB_VALID.includes(tabParam) ? tabParam : 'laporan'
  const pilihTab = (t: KunciTab) => setParams(t === 'laporan' ? {} : { tab: t })
  const tombolTab = useRef<Record<KunciTab, HTMLButtonElement | null>>({ laporan: null, akun: null })

  const statistik = useMuat(apiAdmin.statistik, 'admin-statistik')
  const s = statistik.data

  // Metadata ringkas di atas judul, seperti baris kategori di halaman detail karya.
  const metadata = s
    ? [
        'Admin',
        s.laporan_baru > 0 ? `${s.laporan_baru} laporan perlu ditinjau` : 'Tidak ada laporan baru',
        `${s.karya_tayang} karya tayang`,
        `${s.akun_pemenang} akun pemenang`,
      ].join(' · ')
    : 'Admin'

  const daftarTab: { kunci: KunciTab; label: string }[] = [
    { kunci: 'laporan', label: s && s.laporan_baru > 0 ? `Laporan Karya (${s.laporan_baru})` : 'Laporan Karya' },
    { kunci: 'akun', label: 'Akun Pemenang' },
  ]

  // Panah kiri/kanan berpindah tab (pola tablist WAI-ARIA).
  const geserTab = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const i = TAB_VALID.indexOf(tab)
    const berikut = TAB_VALID[(i + (e.key === 'ArrowRight' ? 1 : -1) + TAB_VALID.length) % TAB_VALID.length]
    pilihTab(berikut)
    tombolTab.current[berikut]?.focus()
  }

  return (
    // Kanvas kertas bergrid seperti halaman detail karya; -mb-20 menutup margin atas Footer.
    <div className="tekstur-kertas -mb-20 min-h-[calc(100svh-4rem)] bg-[#F8FAFC] pb-20">
      <title>Dashboard Admin | KARSA</title>

      <div className="wadah pt-10 sm:pt-14">
        <header>
          <p className="text-xs font-medium tracking-wide text-slate-600 uppercase">{metadata}</p>
          <h1 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">Dashboard Admin</h1>
          <p className="mt-1 text-sm text-slate-600">Tindak lanjuti laporan peserta dan pantau akun tim pemenang.</p>
        </header>

        {/* Tab teks yang menyatu dengan garis pemisah halaman */}
        <div role="tablist" aria-label="Bagian dashboard admin" className="mt-6 flex gap-8 overflow-x-auto border-b border-slate-200">
          {daftarTab.map((t) => {
            const aktif = tab === t.kunci
            return (
              <button
                key={t.kunci}
                ref={(el) => {
                  tombolTab.current[t.kunci] = el
                }}
                id={`tab-${t.kunci}`}
                role="tab"
                aria-selected={aktif}
                aria-controls={`panel-${t.kunci}`}
                tabIndex={aktif ? 0 : -1}
                onClick={() => pilihTab(t.kunci)}
                onKeyDown={geserTab}
                className={cx(
                  '-mb-px min-h-11 border-b-2 pb-3 text-sm whitespace-nowrap transition',
                  aktif ? 'border-navy font-semibold text-navy' : 'border-transparent text-slate-600 hover:text-navy',
                )}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        <div key={tab} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 'laporan' && <DaftarLaporan onBerubah={statistik.muatUlang} />}
          {tab === 'akun' && <KelolaAkunPemenang onBerubah={statistik.muatUlang} />}
        </div>
      </div>
    </div>
  )
}

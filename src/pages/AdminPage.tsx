import { useRef, type KeyboardEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DaftarLaporan } from '../components/admin/DaftarLaporan'
import { KelolaAkunPemenang } from '../components/admin/KelolaAkunPemenang'
import { useKarsa } from '../context/karsa-context'
import { cx } from '../lib/format'

type KunciTab = 'laporan' | 'akun'
const TAB_VALID: KunciTab[] = ['laporan', 'akun']

/**
 * Halaman kerja admin: judul + satu baris jumlah, lalu satu lembar kerja putih yang memuat
 * bilah tab (krem) dan isinya. Tidak ada kotak KPI; angka ditulis sebagai kalimat.
 */
export function AdminPage() {
  const { db } = useKarsa()
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab') as KunciTab | null
  // Tab yang tidak dikenal (termasuk tautan ke tab lama yang sudah dihapus) jatuh ke Laporan karya.
  const tab: KunciTab = tabParam && TAB_VALID.includes(tabParam) ? tabParam : 'laporan'
  const pilihTab = (t: KunciTab) => setParams(t === 'laporan' ? {} : { tab: t })
  const tombolTab = useRef<Record<KunciTab, HTMLButtonElement | null>>({ laporan: null, akun: null })

  const laporan = db.laporan.filter((l) => l.status === 'menunggu').length
  const pemenang = db.pengguna.filter((p) => p.peran === 'pemenang').length
  const tayang = db.karya.filter((k) => k.status === 'disetujui').length

  const ringkasan = [
    laporan > 0 ? `${laporan} laporan perlu ditinjau` : 'Tidak ada laporan baru',
    `${tayang} karya tayang`,
    `${pemenang} akun pemenang`,
  ].join(' · ')

  const daftarTab: { kunci: KunciTab; label: string }[] = [
    { kunci: 'laporan', label: laporan > 0 ? `Laporan karya (${laporan})` : 'Laporan karya' },
    { kunci: 'akun', label: 'Akun pemenang' },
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
    // Kanvas kertas bergrid seperti Beranda dan Sesi Saya; -mb-20 menutup margin atas Footer.
    <div className="tekstur-kertas -mb-20 min-h-[calc(100svh-4rem)] bg-[#F8FAFC] pb-20">
      <title>Kelola KARSA | Admin</title>

      <header className="wadah pt-10 sm:pt-14">
        <h1 className="text-2xl font-bold text-navy">Kelola KARSA</h1>
        <p className="mt-1 text-sm text-slate-600">{ringkasan}</p>
      </header>

      {/* Satu lembar kerja: bilah tab di atas, isi tab di bawahnya */}
      <div className="wadah pt-8">
        <section className="overflow-hidden rounded-lg border border-navy/20 bg-white">
          <div
            role="tablist"
            aria-label="Bagian halaman admin"
            className="flex gap-6 overflow-x-auto border-b border-navy/15 bg-kertas px-4 sm:px-6"
          >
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
                    '-mb-px min-h-12 border-b-2 text-sm whitespace-nowrap transition',
                    aktif ? 'border-navy font-semibold text-navy' : 'border-transparent text-slate-600 hover:text-navy',
                  )}
                >
                  {t.label}
                </button>
              )
            })}
          </div>

          <div key={tab} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
            {tab === 'laporan' && <DaftarLaporan />}
            {tab === 'akun' && <KelolaAkunPemenang />}
          </div>
        </section>
      </div>
    </div>
  )
}

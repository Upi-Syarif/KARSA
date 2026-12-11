import { useSearchParams } from 'react-router-dom'
import { AntreanVerifikasi } from '../components/admin/AntreanVerifikasi'
import { DaftarLaporan } from '../components/admin/DaftarLaporan'
import { KelolaAkunPemenang } from '../components/admin/KelolaAkunPemenang'
import { JudulHalaman } from '../components/ui/JudulHalaman'
import { Tabs } from '../components/ui/Tabs'
import { useKarsa } from '../context/karsa-context'

type KunciTab = 'verifikasi' | 'laporan' | 'akun'
const TAB_VALID: KunciTab[] = ['verifikasi', 'laporan', 'akun']

export function AdminPage() {
  const { db } = useKarsa()
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab') as KunciTab | null
  const tab: KunciTab = tabParam && TAB_VALID.includes(tabParam) ? tabParam : 'verifikasi'

  const antrean = db.karya.filter((k) => k.status === 'menunggu').length
  const laporan = db.laporan.filter((l) => l.status === 'menunggu').length
  const pemenang = db.pengguna.filter((p) => p.peran === 'pemenang').length
  const tayang = db.karya.filter((k) => k.status === 'disetujui').length

  return (
    <>
      <title>Dashboard Admin | KARSA</title>
      <JudulHalaman
        label="Dashboard Admin"
        judul="Jaga kualitas arsip KARSA"
        deskripsi="Verifikasi karya baru, tindak lanjuti laporan peserta, dan buatkan akun untuk tim pemenang."
      >
        <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Menunggu verifikasi', nilai: antrean, sorot: antrean > 0 },
            { label: 'Laporan baru', nilai: laporan, sorot: laporan > 0 },
            { label: 'Karya tayang', nilai: tayang },
            { label: 'Akun pemenang', nilai: pemenang },
          ].map((s) => (
            <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <dt className="text-xs text-white/60">{s.label}</dt>
              <dd className={`font-display text-3xl font-extrabold ${s.sorot ? 'text-gold' : 'text-white'}`}>{s.nilai}</dd>
            </div>
          ))}
        </dl>
      </JudulHalaman>

      <div className="wadah space-y-8 py-8 sm:py-10">
        <Tabs<KunciTab>
          daftar={[
            { kunci: 'verifikasi', label: 'Antrean Verifikasi', jumlah: antrean },
            { kunci: 'laporan', label: 'Laporan Karya', jumlah: laporan },
            { kunci: 'akun', label: 'Akun Pemenang' },
          ]}
          aktif={tab}
          onPilih={(t) => setParams(t === 'verifikasi' ? {} : { tab: t })}
        />
        <div key={tab} className="animate-naik">
          <h2 className="sr-only">{{ verifikasi: 'Antrean Verifikasi', laporan: 'Laporan Karya', akun: 'Akun Pemenang' }[tab]}</h2>
          {tab === 'verifikasi' && <AntreanVerifikasi />}
          {tab === 'laporan' && <DaftarLaporan />}
          {tab === 'akun' && <KelolaAkunPemenang />}
        </div>
      </div>
    </>
  )
}

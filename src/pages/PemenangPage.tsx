import { useSearchParams } from 'react-router-dom'
import { KelolaSlot } from '../components/pemenang/KelolaSlot'
import { SesiBookingTim } from '../components/pemenang/SesiBookingTim'
import { FotoTim } from '../components/ui/FotoTim'
import { JudulHalaman } from '../components/ui/JudulHalaman'
import { Kosong } from '../components/ui/Kosong'
import { GagalMuat, Memuat } from '../components/ui/StatusMuat'
import { Tabs } from '../components/ui/Tabs'
import { useKarsa } from '../context/karsa-context'
import { apiPemenang } from '../lib/api'
import { labelTim } from '../lib/format'
import { useMuat } from '../lib/useMuat'

type KunciTab = 'jadwal' | 'sesi'
const TAB_VALID: KunciTab[] = ['jadwal', 'sesi']

/**
 * Ruang Pemenang: satu akun per tim, hanya mengatur jadwal tim dan melihat sesi booking.
 * Karya diunggah dan dikelola admin, jadi tidak ada form unggah di sini.
 */
export function PemenangPage() {
  const { penggunaAktif } = useKarsa()
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab') as KunciTab | null
  const tab: KunciTab = tabParam && TAB_VALID.includes(tabParam) ? tabParam : 'jadwal'
  const pilihTab = (t: KunciTab) => {
    // Pindah tab = navigasi maju; ScrollRestoration membawa layar ke atas secara instan.
    setParams(t === 'jadwal' ? {} : { tab: t })
  }

  // Tim diambil API lewat anggota_tim (bukan data tiruan).
  const data = useMuat(apiPemenang.jadwal, `jadwal-pemenang:${penggunaAktif?.pengguna_id ?? '-'}`)

  if (data.memuat) return <Memuat teks="Memuat jadwal tim..." className="wadah py-24 text-center text-sm text-slate-600" />
  if (data.galat?.status === 403) {
    return (
      <div className="wadah py-20">
        <Kosong judul="Akun kamu belum ditautkan ke tim">{data.galat.message}</Kosong>
      </div>
    )
  }
  if (data.galat || !data.data) {
    return (
      <div className="wadah py-20">
        {data.galat && <GagalMuat galat={data.galat} onCobaLagi={data.muatUlang} />}
      </div>
    )
  }

  const { tim, jadwal } = data.data
  const jadwalMendatang = jadwal.filter((s) => s.status !== 'sudah_lewat').length
  const sesiMendatang = jadwal.filter((s) => s.status === 'dipesan').length

  return (
    <>
      <title>Ruang Pemenang | KARSA</title>
      <JudulHalaman
        label="Ruang Pemenang"
        judul={`Halo, ${penggunaAktif?.nama.split(' ')[0]}!`}
        deskripsi="Atur jadwal konsultasi tim kamu dan lihat siapa saja yang sudah booking."
        aksi={
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <FotoTim tim={tim} className="size-12 rounded-xl" />
            <div className="min-w-0">
              <p className="truncate font-display font-bold">{labelTim(tim.nama_tim)}</p>
              <p className="truncate text-xs text-white/60">{tim.kampus}</p>
            </div>
          </div>
        }
      />
      <div className="wadah space-y-8 py-8 sm:py-10">
        <Tabs<KunciTab>
          daftar={[
            { kunci: 'jadwal', label: 'Atur Jadwal', jumlah: jadwalMendatang },
            { kunci: 'sesi', label: 'Sesi Booking', jumlah: sesiMendatang },
          ]}
          aktif={tab}
          onPilih={pilihTab}
        />
        <div key={tab} className="animate-naik">
          <h2 className="sr-only">{tab === 'jadwal' ? 'Atur Jadwal' : 'Sesi Booking'}</h2>
          {tab === 'jadwal' && <KelolaSlot jadwal={jadwal} onBerubah={data.muatUlang} />}
          {tab === 'sesi' && <SesiBookingTim onBerubah={data.muatUlang} />}
        </div>
      </div>
    </>
  )
}

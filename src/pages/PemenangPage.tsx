import { useSearchParams } from 'react-router-dom'
import { FormUnggahKarya } from '../components/pemenang/FormUnggahKarya'
import { KaryaTimSaya } from '../components/pemenang/KaryaTimSaya'
import { KelolaSlot } from '../components/pemenang/KelolaSlot'
import { FotoTim } from '../components/ui/FotoTim'
import { JudulHalaman } from '../components/ui/JudulHalaman'
import { Kosong } from '../components/ui/Kosong'
import { Tabs } from '../components/ui/Tabs'
import { useKarsa } from '../context/karsa-context'
import { slotSudahLewat } from '../lib/format'

type KunciTab = 'karya' | 'unggah' | 'slot'
const TAB_VALID: KunciTab[] = ['karya', 'unggah', 'slot']

export function PemenangPage() {
  const { db, timSaya, penggunaAktif } = useKarsa()
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab') as KunciTab | null
  const tab: KunciTab = tabParam && TAB_VALID.includes(tabParam) ? tabParam : 'karya'
  const pilihTab = (t: KunciTab) => {
    // Pindah tab = navigasi maju; ScrollRestoration membawa layar ke atas secara instan.
    setParams(t === 'karya' ? {} : { tab: t })
  }

  if (!timSaya) {
    return (
      <div className="wadah py-20">
        <Kosong judul="Akun kamu belum ditautkan ke tim">Hubungi admin KARSA supaya akun ini ditautkan ke tim pemenang yang sesuai.</Kosong>
      </div>
    )
  }

  const jumlahKarya = db.karya.filter((k) => k.tim_id === timSaya.tim_id).length
  const slotMendatang = db.slot_konsultasi.filter((s) => s.tim_id === timSaya.tim_id && !slotSudahLewat(s.tanggal, s.jam_selesai)).length

  return (
    <>
      <title>Ruang Pemenang | KARSA</title>
      <JudulHalaman
        label="Ruang Pemenang"
        judul={`Halo, ${penggunaAktif?.nama.split(' ')[0]}!`}
        deskripsi="Kelola karya dan jadwal konsultasi tim kamu dari satu tempat."
        aksi={
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <FotoTim tim={timSaya} className="size-12 rounded-xl" />
            <div className="min-w-0">
              <p className="truncate font-display font-bold">Tim {timSaya.nama_tim}</p>
              <p className="truncate text-xs text-white/60">{timSaya.kampus}</p>
            </div>
          </div>
        }
      />
      <div className="wadah space-y-8 py-8 sm:py-10">
        <Tabs<KunciTab>
          daftar={[
            { kunci: 'karya', label: 'Karya Tim Saya', jumlah: jumlahKarya },
            { kunci: 'unggah', label: 'Unggah Karya Baru' },
            { kunci: 'slot', label: 'Kelola Slot Konsultasi', jumlah: slotMendatang },
          ]}
          aktif={tab}
          onPilih={pilihTab}
        />
        <div key={tab} className="animate-naik">
          <h2 className="sr-only">{{ karya: 'Karya Tim Saya', unggah: 'Unggah Karya Baru', slot: 'Kelola Slot Konsultasi' }[tab]}</h2>
          {tab === 'karya' && <KaryaTimSaya tim={timSaya} keUnggah={() => pilihTab('unggah')} />}
          {tab === 'unggah' && <FormUnggahKarya onSelesai={() => pilihTab('karya')} />}
          {tab === 'slot' && <KelolaSlot tim={timSaya} />}
        </div>
      </div>
    </>
  )
}

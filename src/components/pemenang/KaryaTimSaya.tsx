import { Link } from 'react-router-dom'
import { useKarsa } from '../../context/karsa-context'
import { formatWaktuSingkat } from '../../lib/format'
import type { StatusKarya, Tim } from '../../types/karsa'
import { KategoriBadge, PeringkatBadge, StatusKaryaBadge } from '../ui/Badge'
import { IkonPanah, IkonTambah } from '../ui/Ikon'
import { Kosong } from '../ui/Kosong'

const urutStatus: StatusKarya[] = ['menunggu', 'disetujui', 'ditolak', 'dihapus']

export function KaryaTimSaya({ tim, keUnggah }: { tim: Tim; keUnggah: () => void }) {
  const { db, cariLomba } = useKarsa()
  const daftar = db.karya.filter((k) => k.tim_id === tim.tim_id).sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))
  const jumlah = (s: StatusKarya) => daftar.filter((k) => k.status === s).length

  if (daftar.length === 0) {
    return (
      <Kosong
        judul="Tim kamu belum mengunggah karya"
        aksi={
          <button onClick={keUnggah} className="btn btn-gold">
            <IkonTambah size={16} /> Unggah karya pertama
          </button>
        }
      >
        Bagikan karya juara tim kamu supaya peserta lain bisa belajar darinya.
      </Kosong>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {urutStatus.map((s) => (
          <div key={s} className="kartu flex items-center justify-between p-4">
            <StatusKaryaBadge status={s} />
            <span className="font-display text-2xl font-extrabold text-navy">{jumlah(s)}</span>
          </div>
        ))}
      </div>

      <ul className="space-y-3">
        {daftar.map((k) => {
          const lomba = cariLomba(k.lomba_id)
          return (
            <li key={k.karya_id} className="kartu p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusKaryaBadge status={k.status} />
                    <PeringkatBadge peringkat={k.peringkat} />
                  </div>
                  <h3 className="text-lg leading-snug font-bold text-navy">{k.judul}</h3>
                  <p className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                    {lomba && <KategoriBadge kategori={lomba.kategori} />}
                    {lomba?.nama_lomba} · {lomba?.tahun}
                    <span className="text-slate-300">|</span>
                    Diunggah {formatWaktuSingkat(k.dibuat_pada)}
                  </p>
                </div>
                {k.status === 'disetujui' && (
                  <Link to={`/karya/${k.karya_id}`} className="btn btn-sm btn-outline shrink-0 self-start">
                    Lihat di katalog <IkonPanah size={14} />
                  </Link>
                )}
              </div>
              {k.status === 'ditolak' && k.alasan_penolakan && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm">
                  <p className="font-semibold text-red-800">Alasan penolakan dari admin</p>
                  <p className="mt-1 text-red-900/80">{k.alasan_penolakan}</p>
                  <p className="mt-2 text-xs text-red-900/60">Perbaiki sesuai catatan lalu unggah ulang lewat tab "Unggah Karya Baru".</p>
                </div>
              )}
              {k.status === 'menunggu' && (
                <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  Sedang dicek admin. Karya akan tampil di katalog setelah disetujui.
                </p>
              )}
              {k.status === 'dihapus' && (
                <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                  Karya ini diturunkan dari katalog oleh admin setelah menerima laporan.
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

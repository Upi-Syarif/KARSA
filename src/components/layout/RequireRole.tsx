import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useKarsa } from '../../context/karsa-context'
import type { Peran } from '../../types/karsa'
import { BERANDA_PERAN } from '../../lib/peran'

const nama: Record<Peran, string> = { user: 'peserta (User)', pemenang: 'tim Pemenang', admin: 'Admin' }

/** Membatasi halaman untuk peran tertentu. Pengunjung diarahkan ke /masuk. */
export function RequireRole({ peran, children }: { peran: Peran; children: ReactNode }) {
  const { penggunaAktif, memuatSesi } = useKarsa()
  const lokasi = useLocation()

  // Jangan mengalihkan ke /masuk sebelum API menjawab siapa yang login.
  if (memuatSesi) {
    return (
      <p role="status" className="wadah py-24 text-center text-sm text-slate-600">
        Memeriksa sesi masuk...
      </p>
    )
  }

  if (!penggunaAktif) {
    return <Navigate to="/masuk" replace state={{ dari: lokasi.pathname, perlu: peran }} />
  }

  if (penggunaAktif.peran !== peran) {
    return (
      <div className="wadah py-20">
        <div className="pola-diagonal mx-auto max-w-lg rounded-3xl border border-navy/10 bg-white p-8 text-center">
          <p className="font-display text-5xl font-extrabold text-gold">403</p>
          <h1 className="mt-3 text-2xl font-bold text-navy">Halaman ini khusus akun {nama[peran]}</h1>
          <p className="mt-2 text-sm text-slate-600">
            Kamu sedang masuk sebagai {nama[penggunaAktif.peran]}. Masuk dengan akun yang sesuai untuk membuka halaman ini.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to={BERANDA_PERAN[penggunaAktif.peran]} className="btn btn-outline">
              Ke halaman saya
            </Link>
            <Link to="/masuk" state={{ dari: lokasi.pathname, perlu: peran }} className="btn btn-navy">
              Masuk dengan akun lain
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

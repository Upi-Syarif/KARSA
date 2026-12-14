import { Link } from 'react-router-dom'
import { useSesi } from '../../context/sesi-context'
import { SECTION_BERANDA } from '../../lib/sectionBeranda'
import { Logo } from './Logo'
import { LinkSection } from './LinkSection'

const TAHUN = new Date().getFullYear()

const KELAS_TAUTAN = 'inline-flex min-h-11 items-center text-white/75 hover:text-gold sm:min-h-9'

/**
 * Footer: identitas KARSA di kiri, tautan di kanan (section Beranda + akun).
 * Tautan Masuk/Buat akun hanya untuk pengunjung yang belum login.
 */
export function Footer() {
  const { penggunaAktif, memuatSesi } = useSesi()
  const tamu = !memuatSesi && !penggunaAktif

  return (
    <footer className="relative mt-20 bg-navy-900 text-white">
      <div aria-hidden className="absolute inset-x-0 top-0 flex h-1.5">
        <span className="flex-1 bg-silver" />
        <span className="flex-[1.4] bg-gold" />
        <span className="flex-1 bg-bronze" />
      </div>
      <div className="wadah grid gap-10 py-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-16">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-white/65">
            <strong className="text-white">Katalog Arsip Referensi Sharing Antar Juara.</strong> Tempat belajar dari karya juara
            BCC dan BPC, lengkap dengan alasan kenapa karya itu menang, plus sesi konsultasi terjadwal bareng timnya.
          </p>
        </div>

        <nav aria-label="Tautan footer" className="flex gap-12 text-sm sm:gap-16 md:justify-self-end">
          <div>
            <p className="font-semibold text-white">Jelajahi</p>
            <ul className="mt-2">
              {SECTION_BERANDA.map((s) => (
                <li key={s.id}>
                  <LinkSection ke={s.id} className={KELAS_TAUTAN}>
                    {s.label}
                  </LinkSection>
                </li>
              ))}
            </ul>
          </div>
          {tamu && (
            <div>
              <p className="font-semibold text-white">Akun</p>
              <ul className="mt-2">
                <li>
                  <Link to="/masuk" className={KELAS_TAUTAN}>
                    Masuk
                  </Link>
                </li>
                <li>
                  <Link to="/daftar" className={KELAS_TAUTAN}>
                    Buat akun
                  </Link>
                </li>
              </ul>
            </div>
          )}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="wadah py-5 text-xs text-white/60">© {TAHUN} KARSA. Dibuat oleh mahasiswa, untuk mahasiswa.</p>
      </div>
    </footer>
  )
}

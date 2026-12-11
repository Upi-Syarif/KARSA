import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LinkSection } from './LinkSection'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { cx } from '../../lib/format'
import { SECTION_BERANDA } from '../../lib/sectionBeranda'
import { useSectionAktif } from '../../lib/useSectionAktif'
import { IkonMenu, IkonSilang } from '../ui/Ikon'
import { Logo } from './Logo'


/** Menu khusus akun yang sedang login, tampil setelah tiga menu section Beranda. */
function useMenuPeran() {
  const { penggunaAktif } = useKarsa()
  if (penggunaAktif?.peran === 'user') return [{ ke: '/sesi-saya', label: 'Sesi Saya' }]
  if (penggunaAktif?.peran === 'pemenang') return [{ ke: '/pemenang', label: 'Ruang Pemenang' }]
  if (penggunaAktif?.peran === 'admin') return [{ ke: '/admin', label: 'Dashboard Admin' }]
  return []
}

/** Siluet pengguna standar (kepala + bahu) untuk akun tanpa foto profil. */
function IkonProfil() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 19.25c0-3.6 3.25-6 7.25-6s7.25 2.4 7.25 6v.25a.75.75 0 0 1-.75.75H5.5a.75.75 0 0 1-.75-.75v-.25Z" />
    </svg>
  )
}

export function Navbar() {
  const { penggunaAktif, keluar } = useKarsa()
  const { tampilkan } = useToast()
  const menu = useMenuPeran()
  const navigate = useNavigate()
  const lokasi = useLocation()
  const [bukaMenu, setBukaMenu] = useState(false)

  const [sedangKeluar, setSedangKeluar] = useState(false)
  const onKeluar = async () => {
    setSedangKeluar(true)
    // Pindah ke Beranda dulu: kalau sesi dihapus saat masih di halaman berpelindung,
    // RequireRole akan lebih dulu melempar ke /masuk dengan pesan "perlu masuk".
    setBukaMenu(false)
    navigate('/')
    try {
      await keluar()
      tampilkan('Kamu sudah keluar. Sampai ketemu lagi!', 'info')
    } catch (e) {
      tampilkan(e instanceof Error ? e.message : 'Gagal keluar. Coba lagi.', 'galat')
    } finally {
      setSedangKeluar(false)
    }
  }

  // Di Beranda: section yang sedang dibaca. Di detail karya: Katalog Karya tetap aktif.
  const sectionAktif = useSectionAktif(lokasi.pathname === '/')
  const aktifSection = (id: string) => sectionAktif === id || (id === 'katalog' && lokasi.pathname.startsWith('/karya/'))

  // Indikator aktif: teks kuning + garis kuning tipis di bawahnya.
  const kelasLink = (aktif: boolean) =>
    cx(
      'relative py-2 text-sm font-semibold whitespace-nowrap transition-colors',
      'after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold after:transition-opacity',
      aktif ? 'text-gold after:opacity-100' : 'text-slate-200 after:opacity-0 hover:text-gold',
    )
  const kelasLinkHp = (aktif: boolean) =>
    cx('border-b border-white/10 py-3 font-display text-lg font-bold', aktif ? 'text-gold' : 'text-white')

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy">
      <nav className="wadah flex h-16 items-center justify-between gap-4" aria-label="Navigasi utama">
        <Logo />

        {/* Desktop: 3 menu section Beranda + menu peran. Muncul mulai lg supaya muat bersama nama akun & Keluar. */}
        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          {SECTION_BERANDA.map((sec) => (
            <LinkSection
              key={sec.id}
              ke={sec.id}
              className={kelasLink(aktifSection(sec.id))}
              aria-current={aktifSection(sec.id) ? 'location' : undefined}
            >
              {sec.label}
            </LinkSection>
          ))}
          {menu.map((m) => (
            <NavLink key={m.ke} to={m.ke} className={({ isActive }) => kelasLink(isActive)}>
              {m.label}
            </NavLink>
          ))}
        </div>

        {/* Kanan: [ikon profil + nama] | Keluar selalu tampil di baris atas (HP sampai desktop),
            lalu tombol menu di bawah lg. Pengunjung: Masuk/Daftar (desktop) atau lewat menu (HP). */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {penggunaAktif ? (
            <>
              <div className="flex min-w-0 items-center gap-2" title={penggunaAktif.nama}>
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-slate-200"
                >
                  <IkonProfil />
                </span>
                {/* HP: nama depan saja; sm ke atas: nama lengkap, dipotong rapi sesuai ruang */}
                <span className="max-w-[72px] truncate text-sm font-medium text-white min-[375px]:max-w-[95px] sm:max-w-[160px] lg:max-w-[140px] xl:max-w-[220px]">
                  <span className="sm:hidden">{penggunaAktif.nama.split(' ')[0]}</span>
                  <span className="hidden sm:inline">{penggunaAktif.nama}</span>
                </span>
              </div>
              <span aria-hidden className="h-4 w-px shrink-0 bg-white/20" />
              <button
                onClick={onKeluar}
                disabled={sedangKeluar}
                className="min-h-11 shrink-0 text-sm text-slate-300 transition-colors hover:text-gold disabled:opacity-60 lg:min-h-0 lg:py-2"
              >
                Keluar
              </button>
            </>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link to="/masuk" className="btn btn-sm text-white hover:bg-white/10">
                Masuk
              </Link>
              <Link to="/daftar" className="btn btn-sm btn-gold">
                Daftar
              </Link>
            </div>
          )}

          {/* Tombol menu HP */}
          <button
            onClick={() => setBukaMenu((b) => !b)}
            className="grid size-11 shrink-0 place-items-center rounded-xl text-white hover:bg-white/10 lg:hidden"
            aria-expanded={bukaMenu}
            aria-controls="menu-hp"
            aria-label={bukaMenu ? 'Tutup menu' : 'Buka menu'}
          >
            {bukaMenu ? <IkonSilang size={22} /> : <IkonMenu size={22} />}
          </button>
        </div>
      </nav>

      {/* Panel menu HP */}
      {bukaMenu && (
        <div
          id="menu-hp"
          onClick={(e) => (e.target as HTMLElement).closest('a') && setBukaMenu(false)}
          className="animate-naik max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-white/10 bg-navy lg:hidden">
          <div className="wadah space-y-5 py-5">
            <div className="flex flex-col">
              {SECTION_BERANDA.map((sec) => (
                <LinkSection
                  key={sec.id}
                  ke={sec.id}
                  className={kelasLinkHp(aktifSection(sec.id))}
                  aria-current={aktifSection(sec.id) ? 'location' : undefined}
                >
                  {sec.label}
                </LinkSection>
              ))}
              {menu.map((m) => (
                <NavLink key={m.ke} to={m.ke} className={({ isActive }) => kelasLinkHp(isActive)}>
                  {m.label}
                </NavLink>
              ))}
            </div>
            {!penggunaAktif && (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/masuk" className="btn border border-white/20 text-white">
                  Masuk
                </Link>
                <Link to="/daftar" className="btn btn-gold">
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

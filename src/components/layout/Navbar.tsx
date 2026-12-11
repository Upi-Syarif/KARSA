import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LinkSection } from './LinkSection'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { cx, inisial } from '../../lib/format'
import { SECTION_BERANDA } from '../../lib/sectionBeranda'
import { useSectionAktif } from '../../lib/useSectionAktif'
import { IkonMenu, IkonSilang } from '../ui/Ikon'
import { Logo } from './Logo'

const labelPeran = { user: 'Peserta', pemenang: 'Pemenang', admin: 'Admin' } as const

/** Menu khusus akun yang sedang login, tampil setelah tiga menu section Beranda. */
function useMenuPeran() {
  const { penggunaAktif } = useKarsa()
  if (penggunaAktif?.peran === 'user') return [{ ke: '/sesi-saya', label: 'Sesi Saya' }]
  if (penggunaAktif?.peran === 'pemenang') return [{ ke: '/pemenang', label: 'Ruang Pemenang' }]
  if (penggunaAktif?.peran === 'admin') return [{ ke: '/admin', label: 'Dashboard Admin' }]
  return []
}

export function Navbar() {
  const { penggunaAktif, keluar, timSaya } = useKarsa()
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

        <div className="hidden items-center gap-3 lg:flex">
          {penggunaAktif ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-full bg-white/10 text-xs font-bold text-gold ring-1 ring-gold/40">
                  {inisial(penggunaAktif.nama)}
                </span>
                <span className="leading-tight">
                  <span className="block max-w-36 truncate text-sm font-semibold text-white">{penggunaAktif.nama}</span>
                  <span className="block text-[11px] text-white/55">
                    {labelPeran[penggunaAktif.peran]}
                    {timSaya && ` · ${timSaya.nama_tim}`}
                  </span>
                </span>
              </div>
              <button onClick={onKeluar} disabled={sedangKeluar} className="btn btn-sm border border-white/15 text-white hover:bg-white/10">
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/masuk" className="btn btn-sm text-white hover:bg-white/10">
                Masuk
              </Link>
              <Link to="/daftar" className="btn btn-sm btn-gold">
                Daftar
              </Link>
            </div>
          )}
        </div>

        {/* Tombol menu HP */}
        <button
          onClick={() => setBukaMenu((b) => !b)}
          className="grid size-11 place-items-center rounded-xl text-white hover:bg-white/10 lg:hidden"
          aria-expanded={bukaMenu}
          aria-controls="menu-hp"
          aria-label={bukaMenu ? 'Tutup menu' : 'Buka menu'}
        >
          {bukaMenu ? <IkonSilang size={22} /> : <IkonMenu size={22} />}
        </button>
      </nav>

      {/* Panel menu HP */}
      {bukaMenu && (
        <div
          id="menu-hp"
          onClick={(e) => (e.target as HTMLElement).closest('a') && setBukaMenu(false)}
          className="animate-naik max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-white/10 bg-navy lg:hidden">
          <div className="wadah space-y-5 py-5">
            {penggunaAktif && (
              <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                <span className="grid size-10 place-items-center rounded-full bg-gold font-bold text-navy">
                  {inisial(penggunaAktif.nama)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{penggunaAktif.nama}</p>
                  <p className="text-xs text-white/60">
                    {labelPeran[penggunaAktif.peran]}
                    {timSaya && ` · ${timSaya.nama_tim}`}
                  </p>
                </div>
              </div>
            )}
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
            {penggunaAktif ? (
              <button onClick={onKeluar} disabled={sedangKeluar} className="btn w-full border border-white/15 text-white">
                Keluar
              </button>
            ) : (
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

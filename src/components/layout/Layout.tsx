import { Outlet, ScrollRestoration } from 'react-router-dom'
import { BannerLayanan } from './BannerLayanan'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function Layout() {
  return (
    <div className="flex min-h-svh flex-col">
      {/* Navigasi maju (PUSH/REPLACE): langsung ke atas. Back/Forward (POP): posisi terakhir dipulihkan. Keduanya instan. */}
      <ScrollRestoration />
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2 focus:text-navy">
        Lewati ke konten
      </a>
      <Navbar />
      <BannerLayanan />
      <main id="konten" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

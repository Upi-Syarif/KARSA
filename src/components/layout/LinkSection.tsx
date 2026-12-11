import { Link, useLocation, type LinkProps } from 'react-router-dom'
import { gulirKeSection, ID_KATALOG, stateKeSection, type IdSection } from '../../lib/sectionBeranda'

type PropsLink = Omit<LinkProps, 'to' | 'state'>

/**
 * Link ke section Beranda tanpa meninggalkan # di URL.
 * Sudah di Beranda: scroll smooth ke section, tanpa menambah riwayat.
 * Dari halaman lain: pindah ke Beranda membawa state, lalu BerandaPage melompat instan ke section itu.
 */
export function LinkSection({ ke, onClick, ...props }: PropsLink & { ke: IdSection }) {
  const { pathname } = useLocation()
  return (
    <Link
      {...props}
      to="/"
      state={stateKeSection(ke)}
      onClick={(e) => {
        onClick?.(e)
        const bukaTabBaru = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0
        if (pathname !== '/' || e.defaultPrevented || bukaTabBaru) return
        e.preventDefault()
        // Satu frame kemudian: menu HP (bagian dari header sticky) sudah tertutup, jadi posisi tujuan tidak bergeser.
        requestAnimationFrame(() => gulirKeSection(ke, 'smooth'))
      }}
    />
  )
}

/** Link ke section Katalog (dipakai tombol Hero, Footer, Sesi Saya, detail karya, 404). */
export function LinkKatalog(props: PropsLink) {
  return <LinkSection ke={ID_KATALOG} {...props} />
}

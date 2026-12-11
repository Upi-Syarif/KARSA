import { useEffect, useState } from 'react'
import { SECTION_BERANDA, type IdSection } from './sectionBeranda'

/**
 * Section Beranda yang sedang dibaca: section terakhir yang judulnya sudah melewati
 * sepertiga atas layar. null saat masih di Hero atau saat tidak di Beranda.
 */
export function useSectionAktif(diBeranda: boolean): IdSection | null {
  const [aktif, setAktif] = useState<IdSection | null>(null)

  useEffect(() => {
    if (!diBeranda) return
    let frame = 0
    const hitung = () => {
      frame = 0
      const garis = window.innerHeight * 0.35
      let terbaru: IdSection | null = null
      for (const { id } of SECTION_BERANDA) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= garis) terbaru = id
      }
      setAktif(terbaru)
    }
    const jadwalkan = () => {
      if (!frame) frame = requestAnimationFrame(hitung)
    }
    hitung()
    window.addEventListener('scroll', jadwalkan, { passive: true })
    window.addEventListener('resize', jadwalkan)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', jadwalkan)
      window.removeEventListener('resize', jadwalkan)
    }
  }, [diBeranda])

  return diBeranda ? aktif : null
}

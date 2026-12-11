/** Section Beranda yang punya menu di Navbar, urut sesuai posisinya di halaman. */
export const SECTION_BERANDA = [
  { id: 'tentang', label: 'Tentang KARSA' },
  { id: 'cara-kerja', label: 'Cara Kerja' },
  { id: 'katalog', label: 'Katalog Karya' },
] as const

export type IdSection = (typeof SECTION_BERANDA)[number]['id']

export const ID_KATALOG: IdSection = 'katalog'

/** State navigasi ke Beranda yang meminta layar dibawa ke section tertentu (tanpa # di URL). */
export const stateKeSection = (id: IdSection) => ({ gulirKe: id })
export const STATE_KE_KATALOG = stateKeSection(ID_KATALOG)

export function sectionDiminta(state: unknown): IdSection | null {
  const id = (state as { gulirKe?: string } | null)?.gulirKe
  return SECTION_BERANDA.find((s) => s.id === id)?.id ?? null
}

/** Smooth hanya untuk klik eksplisit; pengguna reduced-motion selalu dapat lompatan instan. */
export function gulirKeSection(id: IdSection, behavior: ScrollBehavior) {
  const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: kurangiGerak ? 'instant' : behavior, block: 'start' })
}

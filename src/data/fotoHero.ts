/**
 * FOTO LATAR HERO BERANDA (kolase di belakang judul Hero).
 *
 * Tampil sebagai 3 kolom berjejer, masing-masing setinggi Hero, di semua ukuran layar.
 * File ada di `public/images/hero/`. Untuk mengganti: timpa file dengan nama yang sama,
 * atau taruh file baru di folder itu lalu ubah `src` di bawah (path diawali `/images/...`).
 *
 * Tips foto: portrait (mis. 1050×1400 px), < 300 KB, wajah/objek utama di tengah bingkai
 * karena kolom di HP hanya ±130 px lebar. Foto bersifat dekoratif (alt kosong di halaman),
 * `alt` di sini hanya catatan isi foto.
 */
export const FOTO_HERO: {
  src: string
  alt: string
  /** Opsional: CSS filter untuk menyamakan terang foto ini dengan foto lain (mis. foto malam). */
  filter?: string
}[] = [
  { src: '/images/hero/juara-1.jpg', alt: 'Tim Best Finalist Idea Track di Astranauts 2026' },
  {
    src: '/images/hero/juara-3.jpg',
    alt: 'Tim Juara Umum memegang piala di malam penganugerahan',
    // Foto malam: rata-rata kecerahan 74 vs ±116 di dua foto lain. Dengan filter ini jadi ±113.
    filter: 'brightness(1.6) contrast(0.95) saturate(1.05)',
  },
  { src: '/images/hero/juara-2.jpg', alt: 'Tim Second Place IT Centrum Startup Hackathon 2025' },
]

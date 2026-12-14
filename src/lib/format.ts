const pad = (n: number) => String(n).padStart(2, '0')

/** YYYY-MM-DD dalam zona waktu lokal. */
export function tanggalLokal(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function keDate(tanggal: string): Date {
  const [y, m, d] = tanggal.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** "Kamis, 5 Desember 2026" */
export function formatTanggalPanjang(tanggal: string): string {
  return keDate(tanggal).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Bagian-bagian tanggal untuk "kalender kecil" di kartu slot. */
export function pecahTanggal(tanggal: string) {
  const d = keDate(tanggal)
  return {
    hari: d.toLocaleDateString('id-ID', { weekday: 'short' }),
    tgl: d.getDate(),
    bulan: d.toLocaleDateString('id-ID', { month: 'short' }),
  }
}

/** "3 Des 2026" untuk timestamp ISO. */
export function formatWaktuSingkat(iso: string): string {
  // Waktu dari MySQL memakai spasi ("2026-12-02 08:20:00"); Safari hanya membaca bentuk ISO dengan "T".
  return new Date(iso.replace(' ', 'T')).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function rentangJam(mulai: string, selesai: string): string {
  return `${mulai.replace(':', '.')}–${selesai.replace(':', '.')} WIB`
}

export function inisial(nama: string): string {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]!.toUpperCase())
    .join('')
}

/**
 * "Tim Yu Ai Ai". Nama tim yang sudah diawali "Tim" (data contoh 02_data.sql, misalnya "Tim Aksara")
 * tidak diberi awalan lagi supaya tidak tertulis "Tim Tim Aksara".
 */
export function labelTim(nama: string): string {
  return /^tim\s/i.test(nama) ? nama : `Tim ${nama}`
}

export function cx(...kelas: Array<string | false | null | undefined>): string {
  return kelas.filter(Boolean).join(' ')
}

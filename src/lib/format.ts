const pad = (n: number) => String(n).padStart(2, '0')

/** YYYY-MM-DD dalam zona waktu lokal. */
export function tanggalLokal(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Tanggal hari ini ditambah `selisihHari`, format YYYY-MM-DD. */
export function tanggalRelatif(selisihHari: number): string {
  const d = new Date()
  d.setDate(d.getDate() + selisihHari)
  return tanggalLokal(d)
}

export function jamSekarang(): string {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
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
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function rentangJam(mulai: string, selesai: string): string {
  return `${mulai.replace(':', '.')}–${selesai.replace(':', '.')} WIB`
}

/** Apakah slot sudah lewat waktu mulainya. */
export function slotSudahLewat(tanggal: string, jam_mulai: string): boolean {
  const hariIni = tanggalLokal()
  if (tanggal !== hariIni) return tanggal < hariIni
  return jam_mulai <= jamSekarang()
}

export function waktuSekarangISO(): string {
  const d = new Date()
  return `${tanggalLokal(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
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

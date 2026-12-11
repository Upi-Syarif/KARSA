/**
 * Penyimpanan berkas sementara (mock storage).
 *
 * - Berkas yang diunggah lewat form disimpan sebagai data URL di localStorage
 *   (dibatasi ukurannya supaya kuota browser tidak penuh).
 * - Untuk data contoh / berkas yang terlalu besar, dibuatkan dokumen PDF ringkas
 *   berisi informasi karya sehingga tombol unduh tetap menghasilkan file yang bisa dibuka.
 *
 * Saat backend siap, modul ini cukup diganti dengan upload/download ke API.
 */

export type JenisBerkas = 'bukti' | 'cuplikan'

const PREFIX = 'karsa:berkas:'
export const BATAS_SIMPAN_BYTE = 1_500_000
export const BATAS_UNGGAH_BYTE = 10_000_000

const kunci = (karyaId: number, jenis: JenisBerkas) => `${PREFIX}${karyaId}:${jenis}`

function bacaSebagaiDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/** Menyimpan isi berkas. Mengembalikan false bila berkas terlalu besar untuk disimpan di browser. */
export async function simpanBerkas(karyaId: number, jenis: JenisBerkas, file: File): Promise<boolean> {
  if (file.size > BATAS_SIMPAN_BYTE) return false
  try {
    localStorage.setItem(kunci(karyaId, jenis), await bacaSebagaiDataURL(file))
    return true
  } catch {
    return false
  }
}

export function hapusSemuaBerkas() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k))
}

function dataURLkeBlob(dataURL: string): Blob {
  const [kepala, isi] = dataURL.split(',')
  const mime = /data:([^;]+)/.exec(kepala ?? '')?.[1] ?? 'application/octet-stream'
  const biner = atob(isi ?? '')
  const bytes = new Uint8Array(biner.length)
  for (let i = 0; i < biner.length; i++) bytes[i] = biner.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

/* ------------------------------------------------------------------ */
/* Pembuat PDF sederhana (teks saja, Helvetica, multi-halaman)         */
/* ------------------------------------------------------------------ */

export interface BarisPdf {
  teks: string
  gaya?: 'judul' | 'subjudul' | 'biasa' | 'kecil'
}

const keAscii = (s: string) =>
  s
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E]/g, '')

const escPdf = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')

function bungkus(teks: string, maks: number): string[] {
  const hasil: string[] = []
  for (const paragraf of teks.split('\n')) {
    if (!paragraf.trim()) {
      hasil.push('')
      continue
    }
    let baris = ''
    for (const kata of paragraf.split(/\s+/)) {
      if ((baris + ' ' + kata).trim().length > maks) {
        hasil.push(baris)
        baris = kata
      } else {
        baris = (baris + ' ' + kata).trim()
      }
    }
    if (baris) hasil.push(baris)
  }
  return hasil
}

export function buatPdf(isi: BarisPdf[]): Blob {
  const gaya = {
    judul: { font: 'F2', ukuran: 18, jarak: 26, maks: 50 },
    subjudul: { font: 'F2', ukuran: 12, jarak: 20, maks: 80 },
    biasa: { font: 'F1', ukuran: 11, jarak: 15, maks: 92 },
    kecil: { font: 'F1', ukuran: 9, jarak: 13, maks: 110 },
  } as const

  // Susun baris jadi halaman-halaman
  const halaman: string[][] = [[]]
  let y = 790
  for (const b of isi) {
    const g = gaya[b.gaya ?? 'biasa']
    for (const potong of bungkus(keAscii(b.teks), g.maks)) {
      if (y < 60) {
        halaman.push([])
        y = 790
      }
      if (potong) {
        halaman[halaman.length - 1]!.push(`BT /${g.font} ${g.ukuran} Tf 56 ${y} Td (${escPdf(potong)}) Tj ET`)
      }
      y -= g.jarak
    }
  }

  const objek: string[] = []
  objek[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objek[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  objek[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'
  const kids: string[] = []
  halaman.forEach((perintah, i) => {
    const idHal = 5 + i * 2
    const idIsi = idHal + 1
    const stream = perintah.join('\n')
    kids.push(`${idHal} 0 R`)
    objek[idHal] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${idIsi} 0 R >>`
    objek[idIsi] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  })
  objek[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`

  let pdf = '%PDF-1.4\n'
  const offset: number[] = []
  for (let i = 1; i < objek.length; i++) {
    offset[i] = pdf.length
    pdf += `${i} 0 obj\n${objek[i]}\nendobj\n`
  }
  const posXref = pdf.length
  pdf += `xref\n0 ${objek.length}\n0000000000 65535 f \n`
  for (let i = 1; i < objek.length; i++) pdf += `${String(offset[i]).padStart(10, '0')} 00000 n \n`
  pdf += `trailer\n<< /Size ${objek.length} /Root 1 0 R >>\nstartxref\n${posXref}\n%%EOF`
  return new Blob([pdf], { type: 'application/pdf' })
}

/* ------------------------------------------------------------------ */

function namaPdf(nama: string) {
  return nama.replace(/\.[a-z0-9]+$/i, '') + '.pdf'
}

/**
 * Mengambil berkas karya. Bila isi aslinya tersimpan, berkas itu yang dikembalikan;
 * bila tidak, dibuatkan PDF dari `cadangan`.
 */
export function ambilBerkas(
  karyaId: number,
  jenis: JenisBerkas,
  namaFile: string,
  cadangan: () => BarisPdf[],
): { blob: Blob; nama: string } {
  const tersimpan = localStorage.getItem(kunci(karyaId, jenis))
  if (tersimpan) return { blob: dataURLkeBlob(tersimpan), nama: namaFile }
  return { blob: buatPdf(cadangan()), nama: namaPdf(namaFile) }
}

export function unduhBlob(blob: Blob, nama: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nama
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function bukaBlob(blob: Blob) {
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener')
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

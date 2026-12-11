import type { Karya, Lomba, Tim } from '../types/karsa'
import { ambilBerkas, type BarisPdf } from './berkas'

const tingkat = { kampus: 'Tingkat kampus', nasional: 'Nasional', internasional: 'Internasional' } as const

function isiCuplikan(karya: Karya, tim?: Tim, lomba?: Lomba): BarisPdf[] {
  return [
    { teks: 'KARSA - Cuplikan Karya Juara', gaya: 'kecil' },
    { teks: '' },
    { teks: karya.judul, gaya: 'judul' },
    { teks: `${karya.peringkat} - ${lomba?.nama_lomba ?? '-'} (${lomba?.tahun ?? '-'})`, gaya: 'subjudul' },
    { teks: `Tim ${tim?.nama_tim ?? '-'}, ${tim?.kampus ?? '-'}` },
    { teks: '' },
    { teks: 'Ringkasan', gaya: 'subjudul' },
    { teks: karya.ringkasan },
    { teks: '' },
    { teks: 'Kenapa karya ini menang', gaya: 'subjudul' },
    { teks: karya.analisis_kemenangan },
    { teks: '' },
    { teks: 'Dokumen ini dibagikan dengan izin publikasi dari tim pemilik karya melalui KARSA.', gaya: 'kecil' },
  ]
}

function isiBukti(karya: Karya, tim?: Tim, lomba?: Lomba): BarisPdf[] {
  return [
    { teks: 'BUKTI JUARA - DOKUMEN INTERNAL VERIFIKASI', gaya: 'kecil' },
    { teks: '' },
    { teks: 'Sertifikat Penghargaan', gaya: 'judul' },
    { teks: '' },
    { teks: 'Diberikan kepada', gaya: 'subjudul' },
    { teks: `Tim ${tim?.nama_tim ?? '-'} - ${tim?.kampus ?? '-'}` },
    { teks: '' },
    { teks: `sebagai ${karya.peringkat} pada ${lomba?.nama_lomba ?? '-'}`, gaya: 'subjudul' },
    { teks: `Kategori ${lomba?.kategori ?? '-'}, ${lomba ? tingkat[lomba.tingkat] : '-'}, tahun ${lomba?.tahun ?? '-'}` },
    { teks: `Penyelenggara: ${lomba?.penyelenggara ?? '-'}` },
    { teks: '' },
    { teks: `Judul karya: ${karya.judul}` },
    { teks: '' },
    { teks: `Nama berkas asli: ${karya.file_bukti}`, gaya: 'kecil' },
    { teks: 'Berkas ini hanya untuk pemeriksaan admin dan tidak ditampilkan ke publik.', gaya: 'kecil' },
  ]
}

export function berkasCuplikan(karya: Karya, tim?: Tim, lomba?: Lomba) {
  return ambilBerkas(karya.karya_id, 'cuplikan', karya.file_cuplikan ?? 'cuplikan.pdf', () => isiCuplikan(karya, tim, lomba))
}

export function berkasBukti(karya: Karya, tim?: Tim, lomba?: Lomba) {
  return ambilBerkas(karya.karya_id, 'bukti', karya.file_bukti, () => isiBukti(karya, tim, lomba))
}

import type {
  AnggotaTim,
  KarsaDB,
  Karya,
  Konsultasi,
  Laporan,
  Lomba,
  Pengguna,
  SlotKonsultasi,
  Tim,
  TopikKonsultasi,
} from '../types/karsa'
import { tanggalRelatif } from '../lib/format'

/**
 * Data contoh KARSA. Tiga karya yang tampil di katalog (tim 1–3) adalah karya asli dari
 * pemilik produk. Sisanya (tim 4–6, lomba 1/3/4, karya berstatus menunggu/ditolak) fiktif untuk demo. Link pengumuman sengaja dikosongkan karena
 * tidak ada halaman pengumuman sungguhan untuk lomba fiktif.
 * Tanggal slot konsultasi dibuat relatif terhadap hari ini supaya demo selalu punya
 * jadwal yang masih bisa dibooking.
 */

const foto = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`

export const FOTO_TIM = {
  plakatTim: foto('1773949122578-8886f0ee48da'),
  mahasiswiPiala: foto('1659080907377-ee6a57fb6b9c'),
  timAngkatPiala: foto('1788371667674-ab069795301e'),
  panggungPenghargaan: foto('1766722906733-609eebf3b63a'),
  duaPiala: foto('1656761961810-9e0f885dff6a'),
  timJuara: foto('1791315957406-c99102cc0e4d'),
  pialaKonfeti: foto('1720299580598-b379d782e785'),
} as const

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

/**
 * FOTO SAMPUL 3 KARTU KATALOG: [0] Yu Ai Ai (ASTRANAUTS 2026), [1] tim Hackathon IT Centrum 2025,
 * [2] Sumber Rejeki Makmur Jaya (UI/UX Porsematik 2025).
 * File di `public/images/`, sudah dipotong 4:3 (1200×900) mengikuti bingkai kartu,
 * jadi wajah tim dan tulisan backdrop lomba tetap terlihat tanpa object-position khusus.
 */
export const FOTO_KATALOG = ['/images/katalog-1.jpg', '/images/katalog-2.jpg', '/images/katalog-3.jpg'] as const

/** Foto default untuk tim baru yang dibuat admin tanpa foto. */
export const FOTO_DEFAULT_TIM = FOTO_TIM.pialaKonfeti


const pengguna: Pengguna[] = [
  { pengguna_id: 1, nama: 'Admin KARSA', email: 'admin@karsa.id', kata_sandi: 'admin123', peran: 'admin', status_akun: 'aktif', dibuat_pada: '2025-01-10T08:00:00' },
  { pengguna_id: 2, nama: 'Nadia Putri Lestari', email: 'nadia@karsa.id', kata_sandi: 'juara123', peran: 'pemenang', status_akun: 'aktif', dibuat_pada: '2025-02-02T09:12:00' },
  { pengguna_id: 3, nama: 'Bima Aditya', email: 'bima@karsa.id', kata_sandi: 'juara123', peran: 'pemenang', status_akun: 'aktif', dibuat_pada: '2025-02-05T10:30:00' },
  { pengguna_id: 4, nama: 'Rara Anindita', email: 'rara@karsa.id', kata_sandi: 'juara123', peran: 'pemenang', status_akun: 'aktif', dibuat_pada: '2025-02-11T13:45:00' },
  { pengguna_id: 5, nama: 'Dimas Haryo', email: 'dimas@karsa.id', kata_sandi: 'juara123', peran: 'pemenang', status_akun: 'aktif', dibuat_pada: '2025-03-01T15:00:00' },
  { pengguna_id: 6, nama: 'Salsabila Ramadhani', email: 'salsa@karsa.id', kata_sandi: 'juara123', peran: 'pemenang', status_akun: 'aktif', dibuat_pada: '2025-03-08T11:20:00' },
  { pengguna_id: 7, nama: 'Yoga Prasetya', email: 'yoga@karsa.id', kata_sandi: 'juara123', peran: 'pemenang', status_akun: 'aktif', dibuat_pada: '2025-03-15T16:10:00' },
  { pengguna_id: 8, nama: 'Raka Pratama', email: 'raka@karsa.id', kata_sandi: 'peserta123', peran: 'user', status_akun: 'aktif', dibuat_pada: '2025-04-01T19:00:00' },
  { pengguna_id: 9, nama: 'Intan Maharani', email: 'intan@karsa.id', kata_sandi: 'peserta123', peran: 'user', status_akun: 'aktif', dibuat_pada: '2025-04-03T20:15:00' },
]

const tim: Tim[] = [
  { tim_id: 1, nama_tim: 'Yu Ai Ai', kampus: 'Universitas Islam Indonesia', foto_url: FOTO_KATALOG[0] },
  { tim_id: 2, nama_tim: 'Sumber Rejeki Makmur Jaya', kampus: 'Universitas Islam Indonesia', foto_url: FOTO_KATALOG[2] },
  { tim_id: 3, nama_tim: 'Hackathon UII', kampus: 'Universitas Islam Indonesia', foto_url: FOTO_KATALOG[1] },
  { tim_id: 4, nama_tim: 'Kompas Hijau', kampus: 'Universitas Bina Samudra', foto_url: FOTO_TIM.panggungPenghargaan },
  { tim_id: 5, nama_tim: 'Pijar Logistik', kampus: 'Politeknik Negeri Rajawali', foto_url: FOTO_TIM.duaPiala },
  { tim_id: 6, nama_tim: 'Seroja', kampus: 'Universitas Lembayung', foto_url: FOTO_TIM.timJuara },
]

const anggota_tim: AnggotaTim[] = [
  { pengguna_id: 2, tim_id: 1 },
  { pengguna_id: 3, tim_id: 2 },
  { pengguna_id: 4, tim_id: 3 },
  { pengguna_id: 5, tim_id: 4 },
  { pengguna_id: 6, tim_id: 5 },
  { pengguna_id: 7, tim_id: 6 },
  // Baris tambahan (hanya menambah): pemetaan anggota sesuai docs/erd/02_data.sql, karena login kini
  // memakai pengguna_id dari database. Pasangan (2, 1) sudah ada di atas sehingga tidak diulang.
  // Pencarian tim memakai baris TERAKHIR yang cocok, jadi baris ini diutamakan untuk id 3 sampai 7.
  { pengguna_id: 3, tim_id: 1 },
  { pengguna_id: 4, tim_id: 2 },
  { pengguna_id: 5, tim_id: 2 },
  { pengguna_id: 6, tim_id: 3 },
  { pengguna_id: 7, tim_id: 4 },
  { pengguna_id: 8, tim_id: 4 },
  { pengguna_id: 9, tim_id: 5 },
  { pengguna_id: 10, tim_id: 6 },
]

const lomba: Lomba[] = [
  { lomba_id: 1, nama_lomba: 'Lentera Business Case Competition 2025', penyelenggara: 'KSPM FEB Universitas Lembayung', kategori: 'BCC', tingkat: 'nasional', tahun: 2025 },
  { lomba_id: 3, nama_lomba: 'Southeast Asia Young Strategist Case Challenge', penyelenggara: 'Young Strategist Network', kategori: 'BCC', tingkat: 'internasional', tahun: 2024 },
  { lomba_id: 4, nama_lomba: 'Kompetisi Wirausaha Kampus 2025', penyelenggara: 'Pusat Karier Universitas Lembayung', kategori: 'BPC', tingkat: 'kampus', tahun: 2025 },
  { lomba_id: 7, nama_lomba: 'ASTRANAUTS 2026 Idea Track FIFGROUP', penyelenggara: 'PT Astra International Tbk', kategori: 'BCC', tingkat: 'nasional', tahun: 2026 },
  { lomba_id: 8, nama_lomba: 'IT Centrum Startup Hackathon 2025', penyelenggara: 'IT Centrum, Fakultas Teknologi Industri, Universitas Islam Indonesia', kategori: 'BPC', tingkat: 'kampus', tahun: 2025 },
  { lomba_id: 9, nama_lomba: 'Lomba Desain UI/UX Porsematik x Milad Informatika 2025', penyelenggara: 'Jurusan Informatika, Universitas Islam Indonesia', kategori: 'BPC', tingkat: 'kampus', tahun: 2025 },
]

const karya: Karya[] = [
  {
    karya_id: 1,
    judul: 'FINATRA NEXUS: Solusi Berbasis Data untuk Ekosistem FIFGROUP',
    peringkat: 'Best Finalist',
    ringkasan:
      'FINATRA NEXUS adalah solusi berbasis data yang memanfaatkan ekosistem dan jangkauan bisnis Astra untuk menemukan peluang nasabah baru sekaligus memperkuat retensi nasabah yang sudah ada.\n\nKarya ini dikembangkan Team Yu Ai Ai untuk ASTRANAUTS 2026 Idea Track FIFGROUP, dari ide awal sampai babak final.',
    analisis_kemenangan:
      'Terpilih sebagai Best Finalist di Idea Track FIFGROUP.\n\nIdenya berangkat dari aset yang sudah dimiliki Astra, yaitu ekosistem dan jangkauan bisnisnya, lalu diolah dengan pendekatan berbasis data untuk dua tujuan sekaligus: menambah nasabah baru dan menjaga nasabah lama tetap bertahan.',
    file_bukti: 'sertifikat-best-finalist-astranauts-2026.pdf',
    file_cuplikan: null,
    link_pengumuman: null,
    izin_publikasi: true,
    status: 'disetujui',
    alasan_penolakan: null,
    tim_id: 1,
    lomba_id: 7,
    dibuat_pada: '2026-08-20T10:00:00',
  },
  {
    karya_id: 2,
    judul: 'LoopIn: Aplikasi Zero Waste untuk Membangun Kebiasaan Berkelanjutan',
    peringkat: 'Juara 2',
    ringkasan:
      'LoopIn adalah aplikasi yang berfokus pada zero waste. Tujuannya mendorong kebiasaan berkelanjutan dan meningkatkan kesadaran untuk mengurangi sampah, lewat desain yang berpusat pada pengguna.\n\nDibuat untuk Lomba Desain UI/UX Porsematik x Milad Informatika 2025.',
    analisis_kemenangan:
      'Meraih Juara 2 Lomba Desain UI/UX Porsematik x Milad Informatika 2025.\n\nKekuatannya ada di pendekatan user-centered design untuk masalah yang dekat dengan keseharian: kebiasaan mengurangi sampah.',
    file_bukti: 'sertifikat-juara2-uiux-porsematik-2025.pdf',
    file_cuplikan: null,
    link_pengumuman: null,
    izin_publikasi: true,
    status: 'disetujui',
    alasan_penolakan: null,
    tim_id: 2,
    lomba_id: 9,
    dibuat_pada: '2025-11-20T10:00:00',
  },
  {
    karya_id: 3,
    judul: 'Ide Startup AI untuk Planet Berkelanjutan',
    peringkat: 'Juara 2',
    ringkasan:
      'Karya untuk IT Centrum Startup Hackathon 2025 bertema "AI for Sustainable Planet: Smarter Materials, Cleaner Energy, and Zero Waste Innovation".\n\nTim menyusun ide startup berbasis AI di bidang keberlanjutan, lengkap dengan model bisnis, rencana keuangan, dan strategi bisnisnya.',
    analisis_kemenangan:
      'Meraih Juara 2 (Second Place) IT Centrum Startup Hackathon 2025.\n\nKarya ini dinilai unggul dari tiga sisi: inovasi, kelayakan, dan potensi bisnis.',
    file_bukti: 'sertifikat-juara2-itc-hackathon-2025.pdf',
    file_cuplikan: null,
    link_pengumuman: null,
    izin_publikasi: true,
    status: 'disetujui',
    alasan_penolakan: null,
    tim_id: 3,
    lomba_id: 8,
    dibuat_pada: '2025-12-16T10:00:00',
  },
  {
    karya_id: 8,
    judul: 'Digitalisasi Koperasi Susu lewat Pencatatan Setoran Harian',
    peringkat: 'Juara 1',
    ringkasan:
      'Koperasi susu di Boyolali kehilangan kepercayaan peternak karena pencatatan setoran yang sering salah. Kami merekomendasikan pencatatan berbasis timbangan digital dan SMS konfirmasi harian, bukan aplikasi yang rumit.\n\nImplementasi dirancang bertahap, dimulai dari dua pos penampungan.',
    analisis_kemenangan:
      'Kami memilih solusi yang paling mudah dipakai peternak, bukan yang paling canggih. Juri menilai ini menunjukkan pemahaman pengguna.\n\nSetiap biaya kami bandingkan dengan kerugian akibat salah catat per bulan, jadi juri bisa langsung melihat nilai solusinya.',
    file_bukti: 'certificate-sea-young-strategist-2024-juara1.pdf',
    file_cuplikan: 'cuplikan-deck-koperasi-susu.pdf',
    link_pengumuman: null,
    izin_publikasi: true,
    status: 'menunggu',
    alasan_penolakan: null,
    tim_id: 4,
    lomba_id: 3,
    dibuat_pada: '2026-11-28T09:30:00',
  },
  {
    karya_id: 9,
    judul: 'Strategi Bundling Paket Data untuk Mahasiswa Baru',
    peringkat: 'Juara 2',
    ringkasan:
      'Operator seluler ingin merebut pelanggan mahasiswa baru. Kami mengusulkan paket bundling kuota belajar dan hiburan yang dijual lewat kegiatan orientasi kampus.',
    analisis_kemenangan:
      'Segmentasi kami tajam karena berbasis survei 300 mahasiswa baru di tiga kota. Juri juga menyukai skema harga bertingkat yang sederhana.',
    file_bukti: 'foto-sertifikat-lentera.jpg',
    file_cuplikan: null,
    link_pengumuman: null,
    izin_publikasi: true,
    status: 'ditolak',
    alasan_penolakan:
      'Foto sertifikat buram dan nama tim tidak terbaca. Silakan unggah ulang dengan scan sertifikat atau SK juri yang jelas.',
    tim_id: 4,
    lomba_id: 1,
    dibuat_pada: '2026-11-15T19:00:00',
  },
  {
    karya_id: 10,
    judul: 'Bank Sampah Digital untuk Perumahan Klaster',
    peringkat: 'Juara 2',
    ringkasan:
      'Rencana bisnis aplikasi penjemputan sampah terpilah untuk perumahan klaster. Warga menukar poin dengan potongan iuran pengelolaan lingkungan.',
    analisis_kemenangan:
      'Kerja sama dengan pengelola perumahan sudah dalam bentuk surat minat, jadi juri melihat jalur masuk pasar yang jelas.',
    file_bukti: 'sertifikat-juara2-wirausaha-kampus-2025.pdf',
    file_cuplikan: null,
    link_pengumuman: null,
    izin_publikasi: true,
    status: 'menunggu',
    alasan_penolakan: null,
    tim_id: 5,
    lomba_id: 4,
    dibuat_pada: '2026-12-01T08:15:00',
  },
]

const topik_konsultasi: TopikKonsultasi[] = [
  { topik_id: 1, nama_topik: 'Strategi dan ide' },
  { topik_id: 2, nama_topik: 'Keuangan' },
  { topik_id: 3, nama_topik: 'Presentasi' },
  { topik_id: 4, nama_topik: 'Tanya jawab juri' },
  { topik_id: 5, nama_topik: 'Riset pasar' },
]

function buatSlot(): SlotKonsultasi[] {
  const meet = (kode: string) => `https://meet.google.com/${kode}`
  const zoom = (kode: string) => `https://zoom.us/j/${kode}`
  return [
    { slot_id: 1, tanggal: tanggalRelatif(2), jam_mulai: '19:00', jam_selesai: '20:00', link_meeting: meet('kar-sjuv-ari'), tim_id: 1 },
    { slot_id: 2, tanggal: tanggalRelatif(4), jam_mulai: '16:00', jam_selesai: '17:00', link_meeting: meet('kar-sjuv-arb'), tim_id: 1 },
    { slot_id: 3, tanggal: tanggalRelatif(7), jam_mulai: '19:30', jam_selesai: '20:30', link_meeting: meet('kar-sjuv-arc'), tim_id: 1 },
    { slot_id: 4, tanggal: tanggalRelatif(3), jam_mulai: '15:30', jam_selesai: '16:30', link_meeting: zoom('8123456701'), tim_id: 2 },
    { slot_id: 5, tanggal: tanggalRelatif(6), jam_mulai: '20:00', jam_selesai: '21:00', link_meeting: zoom('8123456702'), tim_id: 2 },
    { slot_id: 6, tanggal: tanggalRelatif(1), jam_mulai: '13:00', jam_selesai: '14:00', link_meeting: meet('rsa-rant-aia'), tim_id: 3 },
    { slot_id: 7, tanggal: tanggalRelatif(5), jam_mulai: '19:00', jam_selesai: '20:00', link_meeting: meet('rsa-rant-aib'), tim_id: 3 },
    { slot_id: 8, tanggal: tanggalRelatif(3), jam_mulai: '10:00', jam_selesai: '11:00', link_meeting: meet('kmp-hija-uaa'), tim_id: 4 },
    { slot_id: 9, tanggal: tanggalRelatif(9), jam_mulai: '18:30', jam_selesai: '19:30', link_meeting: zoom('8123456703'), tim_id: 5 },
    { slot_id: 10, tanggal: tanggalRelatif(2), jam_mulai: '16:00', jam_selesai: '17:00', link_meeting: meet('srj-lmby-gaa'), tim_id: 6 },
    { slot_id: 11, tanggal: tanggalRelatif(8), jam_mulai: '19:00', jam_selesai: '20:00', link_meeting: meet('srj-lmby-gab'), tim_id: 6 },
  ]
}

const konsultasi: Konsultasi[] = [
  { konsultasi_id: 1, pertanyaan: 'Gimana cara kalian latihan Q&A biar nggak blank waktu ditanya juri soal angka?', status: 'terjadwal', pengguna_id: 9, slot_id: 1, topik_id: 4, dibuat_pada: '2026-11-30T21:00:00' },
  { konsultasi_id: 2, pertanyaan: 'Kami bingung menentukan asumsi margin bagi hasil yang masuk akal untuk proposal BPC.', status: 'terjadwal', pengguna_id: 8, slot_id: 4, topik_id: 2, dibuat_pada: '2026-12-01T19:40:00' },
  { konsultasi_id: 3, pertanyaan: null, status: 'dibatalkan', pengguna_id: 8, slot_id: 7, topik_id: 1, dibuat_pada: '2026-11-29T10:00:00' },
]

const laporan: Laporan[] = [
  {
    laporan_id: 1,
    pengguna_id: 9,
    karya_id: 2,
    alasan: 'Tautan pengumuman resminya belum dicantumkan, jadi saya belum bisa mengecek hasil lombanya. Mohon dilengkapi.',
    status: 'menunggu',
    keputusan: null,
    dibuat_pada: '2026-12-02T08:20:00',
  },
  {
    laporan_id: 2,
    pengguna_id: 8,
    karya_id: 3,
    alasan: 'Link pengumumannya tidak bisa dibuka.',
    status: 'selesai',
    keputusan: 'abaikan',
    dibuat_pada: '2026-11-20T14:00:00',
  },
]

/** Membuat salinan baru data awal. Dipanggil saat pertama kali dibuka atau saat reset demo. */
export function buatDataAwal(): KarsaDB {
  return structuredClone({
    pengguna,
    tim,
    anggota_tim,
    lomba,
    karya,
    slot_konsultasi: buatSlot(),
    topik_konsultasi,
    konsultasi,
    laporan,
  })
}

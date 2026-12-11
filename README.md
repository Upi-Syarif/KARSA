# KARSA — Katalog Arsip Referensi Sharing Antar Juara

Frontend awal KARSA: katalog karya juara BCC/BPC lengkap dengan analisis kemenangan, plus booking konsultasi terjadwal dengan tim juara.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · react-router-dom v7
**Data:** React Context + localStorage sebagai mock backend (belum ada API).

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npx tsc --noEmit -p tsconfig.app.json   # cek tipe
npm run build
```

## Akun contoh

| Peran    | Email            | Kata sandi  |
|----------|------------------|-------------|
| User     | raka@karsa.id    | peserta123  |
| Pemenang | nadia@karsa.id   | juara123    |
| Admin    | admin@karsa.id   | admin123    |

Peran ditentukan oleh akun yang login. Di halaman **Masuk** ada daftar akun uji coba dengan tombol **Isi** untuk mengisi email dan kata sandi otomatis. Pengguna baru dari halaman **Daftar** selalu berperan peserta (`user`). Tombol "Kembalikan data awal" di footer mereset semua data.

## Struktur

```
src/
  types/karsa.ts        tipe 9 tabel (pengguna, tim, anggota_tim, lomba, karya,
                        slot_konsultasi, topik_konsultasi, konsultasi, laporan)
  data/mockData.ts      data awal (seed)
  context/              KarsaProvider = mock backend (semua aksi + validasi), ToastProvider
  lib/                  format tanggal, penyimpanan & pembuatan berkas PDF, konstanta peran
  components/           layout, ui, karya, pemenang, admin
  pages/                satu file per rute
```

## Rute

| Rute              | Akses     |
|-------------------|-----------|
| `/`               | publik — hero, manfaat, podium, katalog (hanya karya `disetujui`) |
| `/karya/:id`      | publik — detail, unduh cuplikan, booking, lapor (khusus user) |
| `/booking/:timId` | user |
| `/masuk`, `/daftar` | publik (daftar hanya untuk peran user) |
| `/sesi-saya`      | user |
| `/pemenang`       | pemenang — karya tim, unggah karya, kelola slot |
| `/admin`          | admin — verifikasi, laporan, akun pemenang |

## Menyambungkan ke API nanti

Semua operasi data ada di `src/context/KarsaProvider.tsx` dengan kontrak di `karsa-context.ts`.
Ganti isi tiap aksi dengan panggilan API; komponen tidak perlu diubah. Upload/download berkas ada di `src/lib/berkas.ts`.

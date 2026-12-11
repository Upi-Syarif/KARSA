# KARSA — Katalog Arsip Referensi Sharing Antar Juara

Frontend awal KARSA: katalog karya juara BCC/BPC lengkap dengan analisis kemenangan, plus booking konsultasi terjadwal dengan tim juara.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · react-router-dom v7
**Data:** akun & login lewat API PHP + MySQL 8 (Docker). Fitur lain (karya, slot, booking, laporan) masih memakai data tiruan di React Context + localStorage.

## Menjalankan

Butuh Docker Desktop yang sedang berjalan dan Node.js.

```bash
docker compose up -d --build   # db (3306), api PHP (8080), phpMyAdmin (8081)
npm install
npm run dev                    # http://localhost:5173, /api diteruskan ke http://localhost:8080
npm run build
```

- Database diisi otomatis dari `docs/erd/01_skema.sql` lalu `02_data.sql`, **hanya saat volume masih kosong**.
  Untuk mengulang dari data awal: `docker compose down -v` lalu `docker compose up -d --build`.
- phpMyAdmin: http://localhost:8081 (server `db`, user `karsa`, sandi `karsa_lokal`).
- Port bentrok (misalnya XAMPP)? Salin `.env.example` menjadi `.env` dan ganti `DB_PORT`, `API_PORT`, atau `PMA_PORT`.
  Kalau `API_PORT` diganti, sesuaikan juga `target` proxy di `vite.config.ts`.

## Akun contoh

Dari `docs/erd/02_data.sql`, semua memakai kata sandi uji `karsa12345` (hanya untuk lokal):

| Peran    | Email              |
|----------|--------------------|
| User     | intan@karsa.test (juga rafi, citra, hafiz, wulan) |
| Pemenang | raka@karsa.test (juga nadia, fajar, salsa, dimas, kirana, yoga, maya, bagas) |
| Admin    | admin@karsa.test   |

Di halaman **Masuk** ada tombol **Isi** untuk tiga akun di atas. Pendaftaran mandiri selalu berperan `user`.
Tombol "Kembalikan data awal" di footer hanya mereset data tiruan, tidak memengaruhi login.

## API (folder `api/`)

| Endpoint | Metode | Keterangan |
|---|---|---|
| `/auth/daftar.php` | POST JSON `{nama, email, kata_sandi}` | 201, 422 (`galat` per kolom), 409 email kembar |
| `/auth/masuk.php` | POST JSON `{email, kata_sandi}` | 200, 401 (pesan sama untuk email tidak ada/sandi salah), 403 nonaktif, 422 format email salah, 429 setelah 5 gagal per 5 menit per session |
| `/auth/keluar.php` | POST | hapus session dan cookie |
| `/auth/saya.php` | GET | `{"pengguna": {...} | null}` |
| `/admin/cek.php` | GET | contoh endpoint khusus admin (401/403) |

Session memakai cookie `KARSASESSID` (HttpOnly, SameSite=Lax). Semua query memakai prepared statement, dan hash kata sandi tidak pernah dikirim ke frontend.

**Batasan saat ini:**
- "Kelola akun pemenang" di Dashboard Admin masih memakai data tiruan. Akun yang dibuat di sana belum bisa login, dan menonaktifkan akun di sana tidak mengubah database.
- Nama peserta dari database yang tidak ada di data tiruan tampil sebagai "Peserta #id" di halaman pemenang/admin.
- Tim seorang pemenang (`timSaya`) masih dicari di data tiruan; `anggota_tim` tiruan sudah ditambah baris yang mengikuti `02_data.sql`.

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

## Menyambungkan fitur lain ke API

Pemanggil API ada di `src/lib/api.ts`. Operasi data lain masih di `src/context/KarsaProvider.tsx` dengan kontrak di
`karsa-context.ts`: ganti isi tiap aksi dengan panggilan API, komponen tidak perlu diubah. Upload/download berkas ada di `src/lib/berkas.ts`.

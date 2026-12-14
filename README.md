# KARSA — Katalog Arsip Referensi Sharing Antar Juara

Frontend awal KARSA: katalog karya juara BCC/BPC lengkap dengan analisis kemenangan, plus booking konsultasi terjadwal dengan tim juara.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · react-router-dom v7
**Data:** API PHP + MySQL 8 (Docker) untuk login, katalog, detail karya, jadwal & booking konsultasi, Sesi Saya, Ruang Pemenang, dan kirim laporan. Dashboard Admin masih memakai data tiruan di React Context + localStorage.

## Menjalankan

Butuh Docker Desktop yang sedang berjalan dan Node.js.

```bash
docker compose up -d --build   # db (3306), api PHP (8080), phpMyAdmin (8081)
npm install
npm run dev                    # http://localhost:5173, /api diteruskan ke http://localhost:8080
npm run build
```

- Database diisi otomatis dari `docs/erd/01_skema.sql`, `02_data.sql` (data uji fiktif), lalu `02b_katalog.sql`
  (3 karya asli, timnya, dan akun pemenang Tim Yu Ai Ai), **hanya saat volume masih kosong**.
  `02b_katalog.sql` juga mengubah 5 karya fiktif yang disetujui menjadi `dihapus`, jadi katalog hanya berisi karya asli.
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

Akun pemenang Tim Yu Ai Ai (dari `02b_katalog.sql`): `lutfi.astranauts@karsa.test`, kata sandinya dari pemilik akun
(bukan `karsa12345`). Tim lain belum punya akun pemenang. Satu tim hanya punya satu akun pemenang; akun pemenang (seperti
karya) dibuat langsung lewat seed SQL atau phpMyAdmin, tidak lewat halaman admin.

Pendaftaran mandiri selalu berperan `user`.
Tombol "Reset data contoh admin" di footer hanya mereset data contoh Dashboard Admin, tidak memengaruhi login atau database.

## API (folder `api/`)

| Endpoint | Metode | Keterangan |
|---|---|---|
| `/auth/daftar.php` | POST JSON `{nama, email, kata_sandi}` | 201, 422 (`galat` per kolom), 409 email kembar |
| `/auth/masuk.php` | POST JSON `{email, kata_sandi}` | 200, 401 (pesan sama untuk email tidak ada/sandi salah), 403 nonaktif, 422 format email salah, 429 setelah 5 gagal per 5 menit per session |
| `/auth/keluar.php` | POST | hapus session dan cookie |
| `/auth/saya.php` | GET | `{"pengguna": {...} | null}` |
| `/admin/cek.php` | GET | contoh endpoint khusus admin (401/403) |
| `/katalog/daftar.php` | GET (publik) | karya `disetujui` + tim + lomba |
| `/katalog/detail.php?id=` | GET (publik) | detail karya disetujui, nama anggota tim, ringkasan jadwal kosong (404 selain disetujui) |
| `/katalog/jadwal.php?tim_id=` | GET (publik) | data halaman booking: tim, karyanya, jadwal kosong (tanpa link meeting), topik |
| `/sesi/pesan.php` | POST user `{slot_id, topik_id, pertanyaan?}` | 201; 409 bila sudah dipesan (UNIQUE `slot_aktif`), sudah lewat, atau bentrok dengan sesi user sendiri |
| `/sesi/saya.php` | GET user | semua sesi user + link meeting (hanya yang terjadwal) + status |
| `/sesi/batal.php` | POST user `{konsultasi_id, alasan?}` | batalkan sesi sendiri yang belum dimulai; `dibatalkan_oleh = 'user'`, alasan boleh kosong |
| `/laporan/kirim.php` | POST user `{karya_id, alasan}` | 201; 409 bila sudah pernah melapor karya yang sama |
| `/pemenang/jadwal.php` | GET pemenang | tim + jadwal dengan status `kosong`/`dipesan`/`sudah_lewat` + pemesan (tanpa email) |
| `/pemenang/jadwal_tambah.php` | POST pemenang | validasi jam, tanggal tidak lampau, tidak bentrok dengan jadwal tim |
| `/pemenang/jadwal_ubah.php?id=` | PUT pemenang | hanya jadwal yang belum pernah dipesan |
| `/pemenang/jadwal_hapus.php?id=` | DELETE pemenang | hanya jadwal yang belum pernah dipesan sama sekali |
| `/pemenang/jadwal_link.php?id=` | PUT pemenang `{link_meeting}` | ganti link kapan saja |
| `/pemenang/sesi.php` | GET pemenang | sesi booking tim: tanggal, jam, nama pemesan, topik, pertanyaan (tanpa email) |
| `/pemenang/sesi_batal.php` | POST pemenang `{konsultasi_id, alasan}` | batalkan sesi di jadwal tim sendiri; alasan wajib (422 bila kosong), tampil ke pemesan di Sesi Saya |

Setiap endpoint pemenang mengecek lewat `anggota_tim` bahwa jadwal/sesi yang diakses milik timnya (403 bila bukan).
Booking yang dibatalkan tetap tersimpan; kolom `konsultasi.slot_aktif` (GENERATED, UNIQUE) menjamin satu slot hanya
punya satu booking terjadwal, jadi pemesanan ulang membuat baris baru. `dibatalkan_oleh` ('user'/'pemenang') dan
`alasan_batal` mencatat siapa yang membatalkan dan kenapa. Semua waktu memakai WIB.

Session memakai cookie `KARSASESSID` (HttpOnly, SameSite=Lax). Semua query memakai prepared statement, dan hash kata sandi tidak pernah dikirim ke frontend.

**Batasan saat ini:**
- Dashboard Admin (laporan karya, daftar & status akun pemenang) masih memakai data contoh di browser: laporan yang
  dikirim lewat API belum terlihat di sana, dan mengubah status akun di sana tidak mengubah database. Tombol
  "Reset data contoh admin" di footer mengembalikan data contoh itu.
- Tahap demo: tidak ada yang bisa mengajukan karya. Isi katalog dipilih founder dan diinput langsung oleh admin.
- Tim tanpa slot belum menampilkan jadwal di halaman booking sampai pemenangnya membuka slot.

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
| `/karya/:id`      | publik — detail, link pengumuman, booking, lapor (khusus user) |
| `/booking/:timId` | user |
| `/masuk`, `/daftar` | publik (daftar hanya untuk peran user) |
| `/sesi-saya`      | user |
| `/pemenang`       | pemenang — Atur Jadwal dan Sesi Booking |
| `/admin`          | admin — tindak lanjut laporan karya, aktif/nonaktif akun pemenang |

## Menyambungkan fitur lain ke API

Pemanggil API ada di `src/lib/api.ts`. Operasi data lain masih di `src/context/KarsaProvider.tsx` dengan kontrak di
`karsa-context.ts`: ganti isi tiap aksi dengan panggilan API, komponen tidak perlu diubah. Upload/download berkas ada di `src/lib/berkas.ts`.

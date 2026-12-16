# KARSA — Katalog Arsip Referensi Sharing Antar Juara

Frontend awal KARSA: katalog karya juara BCC/BPC lengkap dengan analisis kemenangan, plus booking konsultasi terjadwal dengan tim juara.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · react-router-dom v7
**Data:** semua halaman memakai API PHP + MySQL 8 (Docker): login, katalog, detail karya, jadwal & booking, Sesi Saya, Ruang Pemenang, laporan, dan Dashboard Admin. Tidak ada lagi data tiruan di frontend.

## Menjalankan

Butuh Docker Desktop yang sedang berjalan. Node.js hanya perlu untuk mode pengembangan (`npm run dev`).

```bash
docker compose up -d --build   # db (3306), api PHP (8080), phpMyAdmin (8081), web (8082)
npm install
npm run dev                    # pengembangan: http://localhost:5173, /api diteruskan ke http://127.0.0.1:8080
npm run build
```

- **Web siap pakai:** http://localhost:8082. Layanan `web` (nginx) membangun frontend sendiri di dalam Docker
  (multi-stage, `deploy/web.Dockerfile`), menyajikan hasil build, meneruskan `/api/*` ke container PHP dengan prefix
  `/api` dibuang (sama dengan proxy Vite), dan mengembalikan `index.html` untuk semua rute React Router.
  Setelah mengubah kode frontend: `docker compose up -d --build web`.
- Semua port hanya dibuka di `127.0.0.1`, jadi tidak bisa diakses perangkat lain di Wi-Fi yang sama.

- Database diisi otomatis dari `docs/erd/01_skema.sql`, `02_data.sql` (admin, 5 user contoh, topik), lalu
  `02b_katalog.sql` (3 lomba, 3 tim, 3 akun pemenang, 3 karya tayang), **hanya saat volume masih kosong**.
  Tidak ada lagi data fiktif (tim, karya, slot, sesi, atau laporan contoh).
  Untuk mengulang dari data awal: `docker compose down -v` lalu `docker compose up -d --build`. Perintah ini
  **menghapus semua isi database lokal**, termasuk akun yang didaftarkan lewat web: cadangkan dulu dengan
  `mysqldump` ke folder `backup/` (sudah masuk `.gitignore`).
- phpMyAdmin: http://localhost:8081 (server `db`, user `karsa`, sandi `karsa_lokal`).
- Port bentrok (misalnya XAMPP)? Salin `.env.example` menjadi `.env` dan ganti `DB_PORT`, `API_PORT`, `PMA_PORT`, atau `WEB_PORT`.
  Kalau `API_PORT` diganti, sesuaikan juga `target` proxy di `vite.config.ts`.

## Akun contoh

Kata sandi di bawah **hanya berlaku untuk pengembangan lokal**. Di server online (karsauii.my.id) semuanya sudah
diganti lewat `tools/ganti_sandi.php`, dan user contoh 12–15 dinonaktifkan (lihat "Mode online").

| Peran    | Email | Kata sandi | Sumber |
|----------|-------|------------|--------|
| Admin    | admin@karsa.test | `karsa12345` | `02_data.sql` |
| User     | intan@karsa.test (juga rafi, citra, hafiz, wulan) | `karsa12345` | `02_data.sql` |
| Pemenang Tim Yu Ai Ai | lutfi.astranauts@karsa.test | dari pemilik akun | `02b_katalog.sql` |
| Pemenang Tim Hackathon UII | hackathon.uii@karsa.test | `juara12345` | `02b_katalog.sql` |
| Pemenang Tim Sumber Rejeki Makmur Jaya | sumber.rejeki@karsa.test | `juara12345` | `02b_katalog.sql` |

Satu tim hanya punya satu akun pemenang (ketua di `anggota_tim`). Akun pemenang, seperti karya, dibuat langsung lewat
seed SQL atau phpMyAdmin, tidak lewat halaman admin.

Pendaftaran mandiri selalu berperan `user`. Hanya akun `user` yang bisa booking dan melaporkan karya.

## Mode online (https://karsauii.my.id lewat Cloudflare Tunnel)

Laptop menjadi server: Docker berjalan di laptop, dan Cloudflare Tunnel (`cloudflared`) meneruskan
https://karsauii.my.id ke layanan `web`. Tidak ada port yang dibuka ke internet; HTTPS diurus Cloudflare.

**Penting:** situs hanya bisa diakses selama laptop **menyala, tersambung internet, dan tidak sleep** (atur Energy
Saver / Battery supaya tidak tidur saat layar mati, dan biarkan Docker Desktop berjalan). Laptop mati = situs offline.

Persiapan sekali (oleh pemegang akun Cloudflare):
1. Cloudflare Zero Trust → Networks → Tunnels → buat tunnel (tipe *Cloudflared*), salin **token**-nya.
2. Di tab *Public Hostname* tunnel itu: hostname `karsauii.my.id`, service **`http://web:80`**
   (nama layanan Docker, bukan localhost). Jangan pernah mengarahkan hostname ke phpMyAdmin, db, atau api langsung.
3. Disarankan: Security → WAF → *Rate limiting rules*, misalnya maksimal 5 request per menit per IP ke
   `/api/auth/masuk.php`. Pembatas percobaan login di PHP bekerja per session, jadi mudah diakali bila berdiri sendiri.

Urutan menyalakan online (di laptop server):

```bash
# 1. Ganti kata sandi akun yang dipakai online (diketik tersembunyi, min. 10 karakter). Ulangi per akun.
docker compose exec api php tools/ganti_sandi.php admin@karsa.test
docker compose exec api php tools/ganti_sandi.php lutfi.astranauts@karsa.test
docker compose exec api php tools/ganti_sandi.php hackathon.uii@karsa.test
docker compose exec api php tools/ganti_sandi.php sumber.rejeki@karsa.test
docker compose exec api php tools/ganti_sandi.php intan@karsa.test

# 2. Nonaktifkan user contoh 12-15 (rafi, citra, hafiz, wulan). Diminta sandi DB: karsa_lokal.
docker compose exec db mysql -u karsa -p karsa -e "UPDATE pengguna SET status_akun = 'nonaktif' WHERE pengguna_id IN (12, 13, 14, 15) AND peran = 'user'; SELECT pengguna_id, email, peran, status_akun FROM pengguna ORDER BY pengguna_id;"

# 3. Isi token di .env (salin dari .env.example). Token RAHASIA: dibagikan lewat chat pribadi, jangan masuk repo.
#    CLOUDFLARE_TUNNEL_TOKEN=eyJ...

# 4. Nyalakan semua layanan + tunnel.
docker compose --profile online up -d --build
docker compose logs -f cloudflared     # tunggu "Registered tunnel connection", lalu buka https://karsauii.my.id
```

Mematikan mode online (situs lokal tetap jalan): `docker compose stop cloudflared`.
Anggota tim tanpa token cukup `docker compose up -d`: layanan `cloudflared` ada di profile `online`, jadi tidak ikut
jalan dan tidak membuat galat walau token kosong.

Catatan keamanan:
- `tools/ganti_sandi.php` hanya bisa dijalankan dari CLI. Folder `tools/` diblokir Apache (403) dan nginx (404).
- Akun nonaktif (peran apa pun) ditolak saat login dengan pesan yang sama seperti sandi salah, dan sesi yang sedang
  berjalan ikut berakhir. Mengaktifkan lagi user contoh: ganti `'nonaktif'` menjadi `'aktif'` pada perintah langkah 2.
- Cookie session `KARSASESSID` otomatis ber-flag `Secure` saat diakses lewat HTTPS (dibaca dari `X-Forwarded-Proto`
  atau `CF-Visitor`), tetap `HttpOnly` dan `SameSite=Lax`. Lewat http://localhost tanpa `Secure`.

## Lapis 2: frontend di Cloudflare Workers, backend tetap di laptop

Tujuan: kalau laptop, Docker, atau database mati, https://karsauii.my.id **tetap terbuka** karena tampilan halaman
(navbar, bagian statis beranda, Tentang, Cara Kerja, footer) disajikan Cloudflare. Semua bagian yang bergantung pada
database (katalog, detail karya, login, daftar, booking, Sesi Saya, admin, Ruang Pemenang) **ikut tidak tersedia**:
menampilkan "Layanan sedang tidak tersedia" + "Coba lagi", dan banner gangguan muncul. Tidak ada salinan data.

Cara kerja (`wrangler.jsonc`, `worker/index.ts`):
- Worker menyajikan `dist/` (rute React Router jatuh ke `index.html`) dan meneruskan `/api/*` ke
  `https://origin.karsauii.my.id` (tunnel ke `http://web:80`), prefix `/api` tetap. Frontend dan API tetap satu asal,
  jadi cookie session dan `SameSite=Lax` jalan tanpa CORS. `X-Forwarded-Proto`/`CF-Visitor` diteruskan (cookie `Secure`).
- `www.karsauii.my.id` diarahkan 301 ke `karsauii.my.id` (cookie session hanya berlaku di satu host).
- Origin tidak bisa dihubungi (tunnel mati, timeout, 502/503/504/52x/530) -> 503 JSON
  `{"pesan":"Server KARSA sedang offline. Coba lagi nanti.","kode":"server_offline"}`.
- Proteksi origin: Worker mengirim header rahasia `X-Karsa-Origin` (= `ORIGIN_SECRET`); nginx menolak (403) host
  `origin.*` tanpa header yang cocok. `localhost:8082` tidak terpengaruh.
- Database mati (origin hidup): API menjawab 503 `layanan_tidak_tersedia`, diteruskan Worker apa adanya.
- `preview_urls: false` (tidak ada URL pratinjau per upload); `public/.assetsignore` (disalin ke `dist/`) mencegah
  `.DS_Store` ikut di-upload sebagai aset.
- Pengembangan lokal (`npm run dev` di 5173, `localhost:8082`) tidak berubah dan tidak memakai Worker.

### Persiapan sekali (di laptop server; semua rahasia tidak pernah ditampilkan)
```bash
# 1. Rahasia origin (kalau .env belum punya ORIGIN_SECRET), lalu muat ulang nginx supaya memakainya
grep -q '^ORIGIN_SECRET=.' .env || printf 'ORIGIN_SECRET=%s\n' "$(openssl rand -hex 32)" >> .env
docker compose --profile online up -d --build

# 2. Login Cloudflare lewat browser (sekali per laptop)
npx wrangler@4 login

# 3. Simpan rahasia yang SAMA ke Worker, dibaca langsung dari .env (tidak muncul di layar atau riwayat shell)
grep '^ORIGIN_SECRET=' .env | cut -d= -f2- | tr -d '\n' | npx wrangler@4 secret put ORIGIN_SECRET
```

### Pindah ke Worker tanpa downtime (dashboard Cloudflare, berurutan)
1. **Tunnel** (Zero Trust -> Networks -> Tunnels -> tunnel KARSA -> *Public Hostname*): tambah
   `origin.karsauii.my.id` -> `http://web:80`. Hostname lama (`karsauii.my.id`, `www`) **biarkan dulu**.
2. Cek proteksi: buka https://origin.karsauii.my.id di browser, harus **403** (tanpa header rahasia).
3. Deploy Worker (masih tanpa rute): `npm run build && npx wrangler@4 deploy`. Uji di URL `https://karsa.<subdomain>.workers.dev`
   yang dicetak wrangler: beranda tampil, katalog termuat, login jalan.
4. Aktifkan rute: di `wrangler.jsonc` hapus tanda komentar pada `"routes"` (dan koma di depannya), lalu
   `npx wrangler@4 deploy` lagi. Rute bekerja di depan catatan DNS yang sudah ada, jadi pindahnya instan, tanpa downtime.
   Rollback cepat: beri komentar lagi pada `"routes"` lalu deploy, atau hapus rute di Workers -> karsa -> Settings -> Domains & Routes.
5. Cek https://karsauii.my.id (tampil), https://www.karsauii.my.id (pindah ke apex), login, dan katalog.
6. Setelah stabil (opsional, supaya hanya `origin.` yang menunjuk ke laptop): DNS -> Records -> tambah catatan
   **AAAA** `www` -> `100::` (Proxied) dan **AAAA** `@` -> `100::` (Proxied); lalu di tunnel hapus Public Hostname
   `karsauii.my.id` dan `www.karsauii.my.id`. Catatan `100::` hanya "jangkar" supaya rute Worker tetap aktif.

### Update setelah frontend berubah
```bash
npm run build && npx wrangler@4 deploy      # frontend di Cloudflare
docker compose --profile online up -d --build   # backend/nginx di laptop (kalau api/ atau deploy/ berubah)
```

### Laptop pengganti
Butuh berkas `.env` berisi **`CLOUDFLARE_TUNNEL_TOKEN`** dan **`ORIGIN_SECRET`** (keduanya rahasia, dibagikan lewat chat
pribadi, jangan masuk repo), lalu `docker compose --profile online up -d --build`. `ORIGIN_SECRET` harus sama dengan
yang tersimpan di Worker; kalau dibuat baru, simpan ulang dengan langkah 3 di atas. Untuk `wrangler deploy` dari laptop
lain cukup `npx wrangler@4 login` dengan akun Cloudflare yang punya akses.

## API (folder `api/`)

| Endpoint | Metode | Keterangan |
|---|---|---|
| `/auth/daftar.php` | POST JSON `{nama, email, kata_sandi}` | 201, 422 (`galat` per kolom), 409 email kembar |
| `/auth/masuk.php` | POST JSON `{email, kata_sandi}` | 200, 401 "Email atau kata sandi salah." untuk email tidak ada, sandi salah, **dan akun nonaktif** (dihitung gagal), 422 format email salah, 429 setelah 5 gagal per 5 menit per session |
| `/auth/keluar.php` | POST | hapus session dan cookie |
| `/auth/saya.php` | GET | `{"pengguna": {...} | null}`; akun yang sudah nonaktif/terhapus dianggap keluar |
| `/admin/cek.php` | GET | contoh endpoint khusus admin (401/403) |
| `/admin/statistik.php` | GET admin | jumlah laporan belum diproses, karya tayang, akun pemenang |
| `/admin/laporan.php` | GET admin | `{menunggu, selesai}`, terbaru di atas; nama pelapor asli, karya (judul, status), tim, kampus, lomba |
| `/admin/laporan_proses.php` | POST admin `{pengguna_id, karya_id, aksi}` | transaksi; `turunkan` = karya `dihapus` + semua laporan menunggu untuk karya itu `selesai/hapus`; `abaikan` = laporan ini `selesai/abaikan`; 404 / 409 sudah diproses / 422 aksi salah |
| `/admin/karya_tayang.php` | POST admin `{karya_id}` | tayangkan lagi karya yang diturunkan (`dihapus` -> `disetujui`); riwayat laporan tidak diubah; 422 id tidak valid / 404 tidak ada / 409 bukan karya yang diturunkan |
| `/admin/pemenang.php` | GET admin | akun pemenang + tim (lewat `anggota_tim`), email, status, tanggal dibuat |
| `/admin/pemenang_status.php` | POST admin `{pengguna_id, status_akun}` | aktif/nonaktif, hanya untuk akun berperan pemenang (404 selain itu) |
| `/katalog/topik.php` | GET (publik) | daftar topik konsultasi |
| `/status.php` | GET (publik) | `{"api":"ok","db":"ok"\|"mati"}`, selalu 200, `no-store`, tanpa data sensitif |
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

Database tidak tersedia: semua endpoint menjawab **503** `{"pesan":"Layanan data sedang tidak tersedia. Coba lagi nanti.","kode":"layanan_tidak_tersedia"}`
(`Retry-After: 30`, tanpa detail PDO/host/sandi). Frontend membedakan galat biasa dan layanan tidak tersedia (503, 502/504/52x,
jaringan, timeout 10 detik): tiap bagian menampilkan pesannya sendiri + "Coba lagi", dan banner global muncul selama gangguan.

Session memakai cookie `KARSASESSID` (HttpOnly, SameSite=Lax). Semua query memakai prepared statement, dan hash kata sandi tidak pernah dikirim ke frontend.
`wajib_peran` mengecek ulang `status_akun` ke database di setiap permintaan: akun yang dinonaktifkan atau dihapus
saat masih login langsung dianggap keluar (401). Laporan dikenali lewat pasangan `pengguna_id` + `karya_id`
(primary key tabel `laporan`).

**Batasan saat ini:**
- Menonaktifkan akun pemenang hanya memblokir login (dan mengakhiri sesi login yang sedang berjalan). Jadwal dan sesi
  booking tim itu tidak diubah: jadwal tetap terlihat dan bisa dipesan peserta, dan sesi terjadwal tidak dibatalkan.
- Admin tidak membuat akun lewat web. Akun pemenang (satu per tim) dan karya disiapkan lewat seed SQL atau phpMyAdmin.
- Tahap demo: tidak ada yang bisa mengajukan karya. Isi katalog dipilih founder dan diinput langsung oleh admin.
- Tim tanpa slot belum menampilkan jadwal di halaman booking sampai pemenangnya membuka slot.

## Struktur

```
src/
  types/karsa.ts        tipe data (mengikuti kolom database dan response API)
  data/fotoHero.ts      foto kolase Hero Beranda
  context/              SesiProvider (status login dari API), ToastProvider
  lib/                  api.ts (semua pemanggil API), useMuat (muat data + muat ulang), format, konstanta peran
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
| `/admin`          | admin — tindak lanjut laporan karya (turunkan, abaikan, tayangkan lagi), aktif/nonaktif akun pemenang |

## Menambah fitur

Tambahkan endpoint di `api/` (pakai `db()`, `wajib_peran`, `baca_json`, prepared statement), pemanggilnya di
`src/lib/api.ts`, lalu muat datanya di halaman dengan `useMuat` + `Memuat`/`GagalMuat` dari `components/ui/StatusMuat`.

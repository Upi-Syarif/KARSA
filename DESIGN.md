# DESIGN.md: KARSA

Arah visual KARSA (Katalog Arsip Referensi Sharing Antar Juara). Disusun dari brief pemilik produk.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

Design Read: katalog arsip dan aplikasi booking untuk mahasiswa peserta BCC/BPC, bahasa visual podium dan plakat juara.

## Identitas

- **Untuk siapa:** mahasiswa Indonesia yang sedang menyiapkan lomba Business Case / Business Plan Competition.
- **Kepribadian:** serius soal isi (arsip, analisis juri), santai soal nada (bahasa mahasiswa, sopan).
- **Motif identitas:** tiga warna medali (perak, emas, perunggu) dalam urutan podium 2-1-3. Muncul di garis wordmark, garis atas footer, dan balok podium. Nomor arsip `ARSIP·NNN` di kartu katalog.

## Palet

| Peran | Warna | Alasan |
|---|---|---|
| Inti gelap | `#14213D` navy | Warna utama dari brief; latar hero dan pita judul, memberi kesan resmi seperti plakat. |
| Aksen | `#FFC928` emas piala | Satu aksen dari brief; dipakai di CTA utama, Juara 1, dan penomoran analisis. |
| Latar | `#F8FAFC` off-white, teks `#0F172A` | Dari brief: kontras nyaman untuk bacaan panjang. |
| Medali | perak `#C7CFDC`, perunggu `#D99A62` | Hanya untuk peringkat 2 dan 3, tidak dipakai di tempat lain. |
| Status | emerald, amber, merah | Hanya untuk status (disetujui, menunggu, ditolak/bahaya), selalu disertai teks. |

## Tipografi

- **Plus Jakarta Sans** (teks): typeface yang lahir dari identitas kota Jakarta, terasa lokal dan sangat terbaca di layar kecil.
- **Bricolage Grotesque** (judul): bentuknya tebal dan sedikit "poster", cocok untuk nuansa pengumuman juara.
- Monospace hanya untuk nomor arsip dan kredensial akun, karena keduanya berupa kode.

## Bentuk dan tekstur

- **Hero Beranda:** 3 foto asli tim pemenang (`public/images/hero/juara-1..3.jpg`) sebagai 3 kolom setinggi Hero di semua layar, di bawah overlay navy yang pekat di bawah dan tengah, plus vignette dan bayangan elips di belakang teks. Alasan: menunjukkan bahwa isi KARSA berasal dari tim juara sungguhan. Daftar foto: `FOTO_HERO` di `src/data/mockData.ts`. Kontras terukur di belakang teks: judul ≥ 6,6:1, paragraf ≥ 8,4:1.
- **Tekstur:** brief meminta latar tidak polos. Grid garis tipis di pita navy halaman lain (judul halaman, panel login), terasa seperti kertas ledger arsip. Titik halus hanya di latar terang halaman. Tidak dipakai di dalam kartu.
- **Tombol "plakat":** bayangan padat 3px di bawah tombol utama, seperti plakat yang bisa ditekan. Ini satu-satunya bayangan dekoratif.
- **Radius:** xl untuk tombol dan input, 2xl–3xl untuk kartu dan panel, pill hanya untuk badge status dan chip topik.
- **Kartu manfaat:** nomor urut besar dan garis tepi kuning (diminta di brief), dengan tata letak asimetris (kartu 02 turun).
- **Glass:** hanya navbar (blur supaya isi tetap terbaca saat sticky).

## Tema "map arsip juara" (Beranda, section setelah Hero)

Diminta pemilik: KARSA = Katalog **Arsip**, jadi visual meminjam benda arsip. Kode: `src/components/beranda/` (`ArsipDekor.tsx`, `ManfaatKarsa.tsx`, `CaraKerja.tsx`, `KartuContohKarya.tsx`).

- **Warna tambahan:** kertas krem `#FBF7EE` (`--color-kertas`) dan garis tipis `#DCD8CE` (`--color-garis`), hanya untuk elemen "kertas".
- **Bentuk:** sudut kecil 6–10px, garis tepi tipis, rotasi 1–3° pada kertas (lebih tipis di HP), tata letak sedikit asimetris.
- **Benda arsip:** tumpukan kertas berkas, stempel "DICEK ADMIN" (muncul sekali saat discroll), tiket booking berlubang dengan sobekan, kartu indeks bergaris, penjepit kertas, selotip kuning, stabilo.
- **Sengaja dihindari:** angka hantu besar di latar, daftar centang bulat, glow/gradien mencolok, kartu putih bersudut besar seragam.
- **Kilau dekat judul** digambar sebagai tiga goresan tangan, bukan glyph bintang (R-04).
- **Contoh isi tiket** diberi label "CONTOH BOOKING" (R-38).
- **Mockup berkas** memakai ilustrasi SVG buatan sendiri (piala & plakat), bukan foto orang; data karyanya karya asli dari katalog.
- **Podium "Apa yang kamu dapat":** tiga pilar editorial menempel (urutan 2–1–3, tinggi berbeda) di atas garis dasar navy 2px, sejajar dengan bawah kartu foto di kanan. Alasan: podium = metafora juara; pilar 01 (navy + garis kuning 4px) satu-satunya titik fokus. Tanpa ikon, badge, bayangan, atau skeleton. Angka 02/03 memakai navy 55% (3,7:1) karena slate-300 (1,5:1) gagal kontras. Animasi: pilar terbuka dari bawah sekali saat terlihat (clip-path, teks tidak gepeng).
- **Latar:** grid kertas sangat tipis (`.tekstur-kertas`), tanpa gambar dari internet.

## Gerak

- **Hero Beranda:** ilustrasi melayang (piala, medali, dll.) dihapus atas permintaan pemilik; yang bergerak hanya garis stabilo di bawah "juara" (sekali saat dibuka).
- Podium naik saat terlihat (menegaskan urutan 2-1-3).
- Konten tab dan hero muncul sekali dengan fade pendek.
- Hover pada kartu katalog: naik sedikit, menandai bisa diklik.
- Tidak ada animasi berulang. Semua animasi mati di `prefers-reduced-motion`.

## Bahasa

- Bahasa Indonesia santai tapi sopan, pakai "kamu". Tanpa em dash, tanpa kata hiperbola.
- CTA menyebut tindakannya: "Lihat katalog karya", "Booking Konsultasi dengan Tim Ini", "Kirim untuk diverifikasi".

## Placeholder yang belum final

- **Logo:** wordmark teks "KARSA" sampai logo resmi tersedia.
- **Foto tim:** foto Unsplash sebagai placeholder (diminta di brief).
- **Data contoh:** tim, kampus, lomba, dan karya fiktif (diminta di brief). Link meeting di data contoh tidak mengarah ke ruang meeting sungguhan.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buatDataAwal, FOTO_DEFAULT_TIM } from '../data/mockData'
import { hapusSemuaBerkas } from '../lib/berkas'
import { slotSudahLewat, tanggalLokal, waktuSekarangISO } from '../lib/format'
import type { Hasil, KarsaDB, Karya, Konsultasi, Lomba, Pengguna, SlotKonsultasi, Tim } from '../types/karsa'
import { KarsaContext, type KarsaContextValue } from './karsa-context'

/** Naikkan versi saat data awal berubah, supaya cache lama di browser tidak terbaca lagi. */
const KUNCI_DB = 'karsa:db:v4'
const KUNCI_DB_LAMA = ['karsa:db:v1', 'karsa:db:v2', 'karsa:db:v3']
const KUNCI_SESI = 'karsa:sesi:v1'

function muatDB(): KarsaDB {
  try {
    KUNCI_DB_LAMA.forEach((k) => localStorage.removeItem(k))
    const mentah = localStorage.getItem(KUNCI_DB)
    if (mentah) return JSON.parse(mentah) as KarsaDB
  } catch {
    /* data rusak → pakai data awal */
  }
  return buatDataAwal()
}

function muatSesi(): number | null {
  const v = Number(localStorage.getItem(KUNCI_SESI))
  return Number.isFinite(v) && v > 0 ? v : null
}

const idBerikut = <T,>(daftar: T[], ambil: (x: T) => number) =>
  daftar.reduce((maks, x) => Math.max(maks, ambil(x)), 0) + 1

const ok = <T,>(data: T): Hasil<T> => ({ ok: true, data })
const okKosong: Hasil = { ok: true, data: undefined }
const gagal = (pesan: string) => ({ ok: false, pesan }) as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]+$/i

export function KarsaProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<KarsaDB>(muatDB)
  const [sesiId, setSesiId] = useState<number | null>(muatSesi)

  // Ref selalu berisi state terbaru, supaya aksi bisa memvalidasi lalu
  // mengembalikan hasil secara sinkron ke komponen pemanggil.
  const dbRef = useRef(db)
  const sesiRef = useRef(sesiId)

  const simpan = useCallback((berikut: KarsaDB) => {
    dbRef.current = berikut
    setDb(berikut)
  }, [])

  const aturSesi = useCallback((id: number | null) => {
    sesiRef.current = id
    setSesiId(id)
  }, [])

  useEffect(() => {
    localStorage.setItem(KUNCI_DB, JSON.stringify(db))
  }, [db])

  useEffect(() => {
    if (sesiId) localStorage.setItem(KUNCI_SESI, String(sesiId))
    else localStorage.removeItem(KUNCI_SESI)
  }, [sesiId])

  // Sinkron antar-tab browser
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KUNCI_DB && e.newValue) {
        const berikut = JSON.parse(e.newValue) as KarsaDB
        dbRef.current = berikut
        setDb(berikut)
      }
      if (e.key === KUNCI_SESI) {
        const v = Number(e.newValue)
        aturSesi(Number.isFinite(v) && v > 0 ? v : null)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [aturSesi])

  const penggunaAktif = useMemo(() => {
    const p = db.pengguna.find((x) => x.pengguna_id === sesiId)
    return p && p.status_akun === 'aktif' ? p : null
  }, [db.pengguna, sesiId])

  const timSaya = useMemo(() => {
    if (penggunaAktif?.peran !== 'pemenang') return null
    const relasi = db.anggota_tim.find((a) => a.pengguna_id === penggunaAktif.pengguna_id)
    return db.tim.find((t) => t.tim_id === relasi?.tim_id) ?? null
  }, [db.anggota_tim, db.tim, penggunaAktif])

  /** Pengguna aktif berdasarkan state terbaru (dipakai di dalam aksi). */
  const aktorSaatIni = useCallback((): Pengguna | null => {
    const p = dbRef.current.pengguna.find((x) => x.pengguna_id === sesiRef.current)
    return p && p.status_akun === 'aktif' ? p : null
  }, [])

  const timAktor = useCallback((): Tim | null => {
    const aktor = aktorSaatIni()
    if (aktor?.peran !== 'pemenang') return null
    const d = dbRef.current
    const relasi = d.anggota_tim.find((a) => a.pengguna_id === aktor.pengguna_id)
    return d.tim.find((t) => t.tim_id === relasi?.tim_id) ?? null
  }, [aktorSaatIni])

  const value = useMemo<KarsaContextValue>(() => {
    const emailTerpakai = (email: string) =>
      dbRef.current.pengguna.some((p) => p.email.toLowerCase() === email.trim().toLowerCase())

    const bookingAktifSlot = (slotId: number) =>
      dbRef.current.konsultasi.find((k) => k.slot_id === slotId && k.status === 'terjadwal')

    return {
      db,
      penggunaAktif,
      timSaya,

      /* ------------------------------ Auth ------------------------------ */
      masuk(email, kata_sandi) {
        const p = dbRef.current.pengguna.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
        if (!p || p.kata_sandi !== kata_sandi) return gagal('Email atau kata sandi tidak cocok.')
        if (p.status_akun === 'nonaktif') return gagal('Akun ini sedang dinonaktifkan. Hubungi admin KARSA.')
        aturSesi(p.pengguna_id)
        return ok(p)
      },

      daftar({ nama, email, kata_sandi }) {
        if (nama.trim().length < 3) return gagal('Nama minimal 3 huruf.')
        if (!EMAIL_RE.test(email.trim())) return gagal('Format email belum benar.')
        if (kata_sandi.length < 6) return gagal('Kata sandi minimal 6 karakter.')
        if (emailTerpakai(email)) return gagal('Email ini sudah terdaftar. Coba masuk saja.')
        const d = dbRef.current
        const baru: Pengguna = {
          pengguna_id: idBerikut(d.pengguna, (p) => p.pengguna_id),
          nama: nama.trim(),
          email: email.trim().toLowerCase(),
          kata_sandi,
          peran: 'user',
          status_akun: 'aktif',
          dibuat_pada: waktuSekarangISO(),
        }
        simpan({ ...d, pengguna: [...d.pengguna, baru] })
        aturSesi(baru.pengguna_id)
        return ok(baru)
      },

      keluar() {
        aturSesi(null)
      },

      resetDemo() {
        hapusSemuaBerkas()
        simpan(buatDataAwal())
        aturSesi(null)
      },

      /* ---------------------------- Pencarian --------------------------- */
      cariTim: (id) => db.tim.find((t) => t.tim_id === id),
      cariLomba: (id) => db.lomba.find((l) => l.lomba_id === id),
      cariKarya: (id) => db.karya.find((k) => k.karya_id === id),
      cariPengguna: (id) => db.pengguna.find((p) => p.pengguna_id === id),
      cariSlot: (id) => db.slot_konsultasi.find((s) => s.slot_id === id),
      cariTopik: (id) => db.topik_konsultasi.find((t) => t.topik_id === id),
      bookingAktifSlot,

      /* ----------------------------- Peserta ---------------------------- */
      bookingSlot({ slot_id, topik_id, pertanyaan }) {
        const aktor = aktorSaatIni()
        if (aktor?.peran !== 'user') return gagal('Booking hanya bisa dilakukan dengan akun peserta.')
        const d = dbRef.current
        const slot = d.slot_konsultasi.find((s) => s.slot_id === slot_id)
        if (!slot) return gagal('Slot tidak ditemukan.')
        if (slotSudahLewat(slot.tanggal, slot.jam_mulai)) return gagal('Slot ini sudah lewat waktunya.')
        if (bookingAktifSlot(slot_id)) return gagal('Yah, slot ini baru saja diambil peserta lain. Pilih slot lain, ya.')
        if (!d.topik_konsultasi.some((t) => t.topik_id === topik_id)) return gagal('Pilih topik konsultasi dulu.')
        if (pertanyaan.length > 500) return gagal('Pertanyaan maksimal 500 karakter.')

        const bentrok = d.konsultasi.some((k) => {
          if (k.pengguna_id !== aktor.pengguna_id || k.status !== 'terjadwal') return false
          const s = d.slot_konsultasi.find((x) => x.slot_id === k.slot_id)
          return !!s && s.tanggal === slot.tanggal && s.jam_mulai < slot.jam_selesai && slot.jam_mulai < s.jam_selesai
        })
        if (bentrok) return gagal('Kamu sudah punya sesi lain di jam yang sama.')

        const baru: Konsultasi = {
          konsultasi_id: idBerikut(d.konsultasi, (k) => k.konsultasi_id),
          pertanyaan: pertanyaan.trim() || null,
          status: 'terjadwal',
          pengguna_id: aktor.pengguna_id,
          slot_id,
          topik_id,
          dibuat_pada: waktuSekarangISO(),
        }
        simpan({ ...d, konsultasi: [...d.konsultasi, baru] })
        return ok(baru)
      },

      batalkanKonsultasi(konsultasiId) {
        const aktor = aktorSaatIni()
        const d = dbRef.current
        const k = d.konsultasi.find((x) => x.konsultasi_id === konsultasiId)
        if (!k || k.pengguna_id !== aktor?.pengguna_id) return gagal('Sesi tidak ditemukan.')
        if (k.status !== 'terjadwal') return gagal('Sesi ini sudah dibatalkan.')
        simpan({
          ...d,
          konsultasi: d.konsultasi.map((x) => (x.konsultasi_id === konsultasiId ? { ...x, status: 'dibatalkan' } : x)),
        })
        return okKosong
      },

      laporkanKarya(karyaId, alasan) {
        const aktor = aktorSaatIni()
        if (aktor?.peran !== 'user') return gagal('Hanya akun peserta yang bisa melaporkan karya.')
        const d = dbRef.current
        const karya = d.karya.find((k) => k.karya_id === karyaId)
        if (!karya || karya.status !== 'disetujui') return gagal('Karya tidak ditemukan.')
        if (d.laporan.some((l) => l.karya_id === karyaId && l.pengguna_id === aktor.pengguna_id))
          return gagal('Kamu sudah pernah melaporkan karya ini.')
        if (alasan.trim().length < 10) return gagal('Ceritakan alasannya minimal 10 karakter, ya.')
        simpan({
          ...d,
          laporan: [
            ...d.laporan,
            {
              laporan_id: idBerikut(d.laporan, (l) => l.laporan_id),
              pengguna_id: aktor.pengguna_id,
              karya_id: karyaId,
              alasan: alasan.trim(),
              status: 'menunggu',
              keputusan: null,
              dibuat_pada: waktuSekarangISO(),
            },
          ],
        })
        return okKosong
      },

      /* ----------------------------- Pemenang --------------------------- */
      unggahKarya(input) {
        const tim = timAktor()
        if (!tim) return gagal('Akun ini belum ditautkan ke tim mana pun.')
        if (input.judul.trim().length < 5) return gagal('Judul karya minimal 5 karakter.')
        if (input.ringkasan.trim().length < 30) return gagal('Ringkasan minimal 30 karakter.')
        if (input.analisis_kemenangan.trim().length < 30) return gagal('Analisis kemenangan minimal 30 karakter.')
        if (!input.file_bukti) return gagal('File bukti juara wajib diunggah.')
        if (input.link_pengumuman && !URL_RE.test(input.link_pengumuman.trim()))
          return gagal('Link pengumuman harus diawali http:// atau https://')
        if (!input.izin_publikasi) return gagal('Centang izin publikasi dulu sebelum mengirim.')

        let d = dbRef.current
        let lombaId: number
        if ('lomba_id' in input.lomba) {
          const id = input.lomba.lomba_id
          if (!d.lomba.some((l) => l.lomba_id === id)) return gagal('Pilih lomba dari daftar.')
          lombaId = id
        } else {
          const b = input.lomba.baru
          const tahunIni = new Date().getFullYear()
          if (b.nama_lomba.trim().length < 5) return gagal('Nama lomba minimal 5 karakter.')
          if (b.penyelenggara.trim().length < 3) return gagal('Isi nama penyelenggara lomba.')
          if (!Number.isInteger(b.tahun) || b.tahun < 2000 || b.tahun > tahunIni)
            return gagal(`Tahun lomba harus antara 2000 dan ${tahunIni}.`)
          const sama = d.lomba.find(
            (l) => l.nama_lomba.toLowerCase() === b.nama_lomba.trim().toLowerCase() && l.tahun === b.tahun,
          )
          if (sama) {
            lombaId = sama.lomba_id
          } else {
            const lombaBaru: Lomba = {
              lomba_id: idBerikut(d.lomba, (l) => l.lomba_id),
              nama_lomba: b.nama_lomba.trim(),
              penyelenggara: b.penyelenggara.trim(),
              kategori: b.kategori,
              tingkat: b.tingkat,
              tahun: b.tahun,
            }
            d = { ...d, lomba: [...d.lomba, lombaBaru] }
            lombaId = lombaBaru.lomba_id
          }
        }

        const karya: Karya = {
          karya_id: idBerikut(d.karya, (k) => k.karya_id),
          judul: input.judul.trim(),
          peringkat: input.peringkat,
          ringkasan: input.ringkasan.trim(),
          analisis_kemenangan: input.analisis_kemenangan.trim(),
          file_bukti: input.file_bukti,
          file_cuplikan: input.file_cuplikan,
          link_pengumuman: input.link_pengumuman?.trim() || null,
          izin_publikasi: true,
          status: 'menunggu',
          alasan_penolakan: null,
          tim_id: tim.tim_id,
          lomba_id: lombaId,
          dibuat_pada: waktuSekarangISO(),
        }
        simpan({ ...d, karya: [...d.karya, karya] })
        return ok(karya)
      },

      tambahSlot({ tanggal, jam_mulai, jam_selesai, link_meeting }) {
        const tim = timAktor()
        if (!tim) return gagal('Akun ini belum ditautkan ke tim mana pun.')
        if (!tanggal || !jam_mulai || !jam_selesai) return gagal('Tanggal, jam mulai, dan jam selesai wajib diisi.')
        if (tanggal < tanggalLokal()) return gagal('Tanggal tidak boleh di masa lalu.')
        if (slotSudahLewat(tanggal, jam_mulai)) return gagal('Jam mulai sudah lewat untuk hari ini.')
        if (jam_selesai <= jam_mulai) return gagal('Jam selesai harus lebih akhir dari jam mulai.')
        const link = link_meeting.trim()
        if (!URL_RE.test(link)) return gagal('Link meeting harus berupa URL lengkap, contoh https://meet.google.com/abc-defg-hij')

        const d = dbRef.current
        const tumpang = d.slot_konsultasi.some(
          (s) => s.tim_id === tim.tim_id && s.tanggal === tanggal && s.jam_mulai < jam_selesai && jam_mulai < s.jam_selesai,
        )
        if (tumpang) return gagal('Jadwal ini bertabrakan dengan slot tim kamu yang lain di hari yang sama.')

        const slot: SlotKonsultasi = {
          slot_id: idBerikut(d.slot_konsultasi, (s) => s.slot_id),
          tanggal,
          jam_mulai,
          jam_selesai,
          link_meeting: link,
          tim_id: tim.tim_id,
        }
        simpan({ ...d, slot_konsultasi: [...d.slot_konsultasi, slot] })
        return ok(slot)
      },

      hapusSlot(slotId) {
        const tim = timAktor()
        const d = dbRef.current
        const slot = d.slot_konsultasi.find((s) => s.slot_id === slotId)
        if (!slot || slot.tim_id !== tim?.tim_id) return gagal('Slot tidak ditemukan.')
        if (d.konsultasi.some((k) => k.slot_id === slotId))
          return gagal('Slot ini punya riwayat booking, jadi tidak bisa dihapus.')
        simpan({ ...d, slot_konsultasi: d.slot_konsultasi.filter((s) => s.slot_id !== slotId) })
        return okKosong
      },

      /* ------------------------------- Admin ----------------------------- */
      setujuiKarya(karyaId) {
        if (aktorSaatIni()?.peran !== 'admin') return gagal('Khusus admin.')
        const d = dbRef.current
        const k = d.karya.find((x) => x.karya_id === karyaId)
        if (!k || k.status !== 'menunggu') return gagal('Karya ini sudah tidak ada di antrean.')
        simpan({
          ...d,
          karya: d.karya.map((x) =>
            x.karya_id === karyaId ? { ...x, status: 'disetujui', alasan_penolakan: null } : x,
          ),
        })
        return okKosong
      },

      tolakKarya(karyaId, alasan) {
        if (aktorSaatIni()?.peran !== 'admin') return gagal('Khusus admin.')
        if (alasan.trim().length < 10) return gagal('Tulis alasan penolakan minimal 10 karakter supaya tim paham apa yang perlu diperbaiki.')
        const d = dbRef.current
        const k = d.karya.find((x) => x.karya_id === karyaId)
        if (!k || k.status !== 'menunggu') return gagal('Karya ini sudah tidak ada di antrean.')
        simpan({
          ...d,
          karya: d.karya.map((x) =>
            x.karya_id === karyaId ? { ...x, status: 'ditolak', alasan_penolakan: alasan.trim() } : x,
          ),
        })
        return okKosong
      },

      putuskanLaporan(laporanId, keputusan) {
        if (aktorSaatIni()?.peran !== 'admin') return gagal('Khusus admin.')
        const d = dbRef.current
        const lap = d.laporan.find((l) => l.laporan_id === laporanId)
        if (!lap || lap.status !== 'menunggu') return gagal('Laporan ini sudah diproses.')

        if (keputusan === 'abaikan') {
          simpan({
            ...d,
            laporan: d.laporan.map((l) =>
              l.laporan_id === laporanId ? { ...l, status: 'selesai', keputusan: 'abaikan' } : l,
            ),
          })
          return okKosong
        }

        // Hapus karya = soft delete. Semua laporan lain yang masih menunggu untuk karya
        // yang sama ikut diselesaikan dengan keputusan yang sama.
        simpan({
          ...d,
          karya: d.karya.map((k) => (k.karya_id === lap.karya_id ? { ...k, status: 'dihapus' } : k)),
          laporan: d.laporan.map((l) =>
            l.karya_id === lap.karya_id && l.status === 'menunggu' ? { ...l, status: 'selesai', keputusan: 'hapus' } : l,
          ),
        })
        return okKosong
      },

      buatAkunPemenang({ nama, email, kata_sandi, tim }) {
        if (aktorSaatIni()?.peran !== 'admin') return gagal('Khusus admin.')
        if (nama.trim().length < 3) return gagal('Nama minimal 3 huruf.')
        if (!EMAIL_RE.test(email.trim())) return gagal('Format email belum benar.')
        if (kata_sandi.length < 6) return gagal('Kata sandi minimal 6 karakter.')
        if (emailTerpakai(email)) return gagal('Email ini sudah dipakai akun lain.')

        let d = dbRef.current
        let timId: number
        if ('tim_id' in tim) {
          if (!d.tim.some((t) => t.tim_id === tim.tim_id)) return gagal('Pilih tim dari daftar.')
          timId = tim.tim_id
        } else {
          const { nama_tim, kampus, foto_url } = tim.baru
          if (nama_tim.trim().length < 2) return gagal('Isi nama tim.')
          if (kampus.trim().length < 3) return gagal('Isi nama kampus.')
          if (foto_url.trim() && !URL_RE.test(foto_url.trim())) return gagal('URL foto tim belum valid.')
          if (d.tim.some((t) => t.nama_tim.toLowerCase() === nama_tim.trim().toLowerCase() && t.kampus.toLowerCase() === kampus.trim().toLowerCase()))
            return gagal('Tim dengan nama dan kampus ini sudah ada. Pilih dari daftar tim.')
          const timBaru: Tim = {
            tim_id: idBerikut(d.tim, (t) => t.tim_id),
            nama_tim: nama_tim.trim(),
            kampus: kampus.trim(),
            foto_url: foto_url.trim() || FOTO_DEFAULT_TIM,
          }
          d = { ...d, tim: [...d.tim, timBaru] }
          timId = timBaru.tim_id
        }

        const akun: Pengguna = {
          pengguna_id: idBerikut(d.pengguna, (p) => p.pengguna_id),
          nama: nama.trim(),
          email: email.trim().toLowerCase(),
          kata_sandi,
          peran: 'pemenang',
          status_akun: 'aktif',
          dibuat_pada: waktuSekarangISO(),
        }
        simpan({
          ...d,
          pengguna: [...d.pengguna, akun],
          anggota_tim: [...d.anggota_tim, { pengguna_id: akun.pengguna_id, tim_id: timId }],
        })
        return ok(akun)
      },

      ubahStatusAkun(penggunaId, status) {
        if (aktorSaatIni()?.peran !== 'admin') return gagal('Khusus admin.')
        const d = dbRef.current
        const p = d.pengguna.find((x) => x.pengguna_id === penggunaId)
        if (!p || p.peran !== 'pemenang') return gagal('Akun pemenang tidak ditemukan.')
        simpan({ ...d, pengguna: d.pengguna.map((x) => (x.pengguna_id === penggunaId ? { ...x, status_akun: status } : x)) })
        return okKosong
      },
    }
  }, [db, penggunaAktif, timSaya, aktorSaatIni, timAktor, simpan, aturSesi])

  return <KarsaContext.Provider value={value}>{children}</KarsaContext.Provider>
}

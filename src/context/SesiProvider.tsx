import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError, apiAuth, EVENT_LAYANAN, type DetailLayanan } from '../lib/api'
import type { PenggunaSesi } from '../types/karsa'
import { SesiContext, type SesiContextValue } from './sesi-context'

/** Awalan key localStorage dari versi lama (data tiruan, login tiruan, berkas unggahan). */
const AWALAN_KEY_LAMA = 'karsa:'

/** Hapus sisa data tiruan versi lama di browser. Tidak ada lagi yang disimpan di localStorage. */
function hapusKeyLama() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(AWALAN_KEY_LAMA))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* localStorage tidak tersedia (mode privat ketat): tidak ada yang perlu dibersihkan */
  }
}

/** Menyimpan status login saja. Sumber kebenarannya cookie session di API PHP. */
export function SesiProvider({ children }: { children: ReactNode }) {
  const [penggunaAktif, setPenggunaAktif] = useState<PenggunaSesi | null>(null)
  const [memuatSesi, setMemuatSesi] = useState(true)
  const [layananTerganggu, setLayananTerganggu] = useState(false)

  // Saat web dibuka: bersihkan data lama, lalu tanya API siapa yang sedang login. Kalau API/DB tidak
  // tersedia (atau timeout), anggap belum login dan tandai gangguan; aplikasi tidak tertahan di layar memuat.
  useEffect(() => {
    hapusKeyLama()
    let batal = false
    apiAuth
      .saya()
      .then((p) => !batal && setPenggunaAktif(p))
      .catch((e: unknown) => {
        if (batal) return
        setPenggunaAktif(null)
        if (e instanceof ApiError && e.tidakTersedia) setLayananTerganggu(true)
      })
      .finally(() => !batal && setMemuatSesi(false))
    return () => {
      batal = true
    }
  }, [])

  // Banner gangguan mengikuti kabar dari setiap permintaan API (berhasil = pulih, gangguan = terganggu).
  useEffect(() => {
    const dengar = (e: Event) => setLayananTerganggu(!(e as CustomEvent<DetailLayanan>).detail.tersedia)
    window.addEventListener(EVENT_LAYANAN, dengar)
    return () => window.removeEventListener(EVENT_LAYANAN, dengar)
  }, [])

  const cekUlang = useCallback(async () => {
    try {
      setPenggunaAktif(await apiAuth.saya())
    } catch {
      /* status gangguan sudah diperbarui lewat event dari panggil() */
    }
  }, [])

  const masuk = useCallback(async (email: string, kata_sandi: string) => {
    const p = await apiAuth.masuk(email, kata_sandi)
    setPenggunaAktif(p)
    return p
  }, [])

  const daftar = useCallback<SesiContextValue['daftar']>(async ({ nama, email, kata_sandi }) => {
    await apiAuth.daftar({ nama, email, kata_sandi })
    const p = await apiAuth.masuk(email, kata_sandi)
    setPenggunaAktif(p)
    return p
  }, [])

  const keluar = useCallback(async () => {
    await apiAuth.keluar()
    setPenggunaAktif(null)
  }, [])

  const value = useMemo<SesiContextValue>(
    () => ({ penggunaAktif, memuatSesi, masuk, daftar, keluar, layananTerganggu, cekUlang }),
    [penggunaAktif, memuatSesi, masuk, daftar, keluar, layananTerganggu, cekUlang],
  )

  return <SesiContext.Provider value={value}>{children}</SesiContext.Provider>
}

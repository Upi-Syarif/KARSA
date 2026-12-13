import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from './api'

interface Hasil<T> {
  kunci: string
  data: T | null
  galat: ApiError | null
}

/**
 * Memuat data API untuk satu halaman. `kunci` mewakili isi permintaan (misalnya `detail:9`):
 * saat kunci berubah, data milik kunci lama tidak ikut tampil.
 * Data dimuat ulang diam-diam saat pengguna kembali ke tab/jendela ini, jadi jadwal yang baru
 * diubah pemenang langsung terlihat tanpa perlu refresh. `muatUlang` dipakai setelah aksi (pesan, batal).
 */
export function useMuat<T>(muat: () => Promise<T>, kunci: string) {
  const [versi, setVersi] = useState(0)
  const [hasil, setHasil] = useState<Hasil<T> | null>(null)
  const muatRef = useRef(muat)

  useEffect(() => {
    muatRef.current = muat
  })

  useEffect(() => {
    let batal = false
    muatRef.current().then(
      (data) => {
        if (!batal) setHasil({ kunci, data, galat: null })
      },
      (e: unknown) => {
        if (batal) return
        const galat = e instanceof ApiError ? e : new ApiError(0, 'Data belum bisa dimuat. Coba lagi.')
        // Muat ulang di latar yang gagal tidak menghapus data yang sudah tampil.
        setHasil((lama) => (lama?.kunci === kunci && lama.data !== null ? lama : { kunci, data: null, galat }))
      },
    )
    return () => {
      batal = true
    }
  }, [kunci, versi])

  useEffect(() => {
    let terakhir = Date.now()
    const segarkan = () => {
      if (document.visibilityState !== 'visible' || Date.now() - terakhir < 2000) return
      terakhir = Date.now()
      setVersi((v) => v + 1)
    }
    window.addEventListener('focus', segarkan)
    document.addEventListener('visibilitychange', segarkan)
    return () => {
      window.removeEventListener('focus', segarkan)
      document.removeEventListener('visibilitychange', segarkan)
    }
  }, [])

  const muatUlang = useCallback(() => setVersi((v) => v + 1), [])
  const cocok = hasil?.kunci === kunci ? hasil : null
  return { data: cocok?.data ?? null, galat: cocok?.galat ?? null, memuat: cocok === null, muatUlang }
}

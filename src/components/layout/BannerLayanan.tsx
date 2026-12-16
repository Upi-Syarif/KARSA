import { useState } from 'react'
import { useSesi } from '../../context/sesi-context'

/**
 * Strip kecil di bawah Navbar saat server/database KARSA tidak tersedia. Halaman statis tetap jalan;
 * banner hilang sendiri begitu ada permintaan API yang berhasil lagi (lewat event dari panggil()).
 */
export function BannerLayanan() {
  const { layananTerganggu, cekUlang } = useSesi()
  const [memeriksa, setMemeriksa] = useState(false)
  if (!layananTerganggu) return null

  const coba = async () => {
    setMemeriksa(true)
    await cekUlang()
    setMemeriksa(false)
  }

  return (
    <div role="status" className="border-b border-navy/15 bg-kertas">
      <div className="wadah flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm text-navy">
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-gold" />
        <span>Sebagian layanan sedang tidak tersedia. Katalog, login, dan jadwal mungkin belum bisa dimuat.</span>
        <button
          type="button"
          onClick={() => void coba()}
          disabled={memeriksa}
          className="min-h-9 font-semibold underline underline-offset-4 hover:text-navy/70 disabled:opacity-60"
        >
          {memeriksa ? 'Memeriksa...' : 'Coba lagi'}
        </button>
      </div>
    </div>
  )
}

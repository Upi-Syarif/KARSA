import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { Modal } from '../ui/Modal'
import { Logo } from './Logo'
import { LinkKatalog } from './LinkSection'

const TAHUN = new Date().getFullYear()

export function Footer() {
  const { resetDemo } = useKarsa()
  const { tampilkan } = useToast()
  const navigate = useNavigate()
  const [konfirmasi, setKonfirmasi] = useState(false)

  return (
    <footer className="relative mt-20 bg-navy-900 text-white">
      <div aria-hidden className="absolute inset-x-0 top-0 flex h-1.5">
        <span className="flex-1 bg-silver" />
        <span className="flex-[1.4] bg-gold" />
        <span className="flex-1 bg-bronze" />
      </div>
      <div className="wadah grid gap-10 py-12 md:grid-cols-[1.1fr_1.4fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-white/65">
            <strong className="text-white">Katalog Arsip Referensi Sharing Antar Juara.</strong> Tempat belajar dari karya juara
            BCC dan BPC, lengkap dengan alasan kenapa karya itu menang, plus sesi konsultasi terjadwal bareng timnya.
          </p>
          <nav className="flex flex-wrap gap-x-5 text-sm text-white/70" aria-label="Tautan footer">
            <LinkKatalog className="inline-flex min-h-11 items-center hover:text-gold">Katalog</LinkKatalog>
            <Link to="/masuk" className="inline-flex min-h-11 items-center hover:text-gold">Masuk</Link>
            <Link to="/daftar" className="inline-flex min-h-11 items-center hover:text-gold">Daftar peserta</Link>
          </nav>
        </div>

        <div className="flex flex-col items-start gap-2 md:items-end md:text-right">
          <p className="text-xs text-white/60">Data admin masih contoh dan tersimpan di browser ini.</p>
          <button onClick={() => setKonfirmasi(true)} className="min-h-11 text-xs font-semibold text-white/70 underline underline-offset-4 hover:text-gold">
            Reset data contoh admin
          </button>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="wadah py-5 text-xs text-white/60">© {TAHUN} KARSA. Dibuat oleh mahasiswa, untuk mahasiswa.</p>
      </div>

      <Modal
        terbuka={konfirmasi}
        onTutup={() => setKonfirmasi(false)}
        judul="Reset data contoh admin?"
        deskripsi="Perubahan di Dashboard Admin pada browser ini (keputusan laporan dan status akun pemenang) akan dihapus dan diganti data contoh. Data di database tidak terpengaruh."
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn btn-outline" onClick={() => setKonfirmasi(false)} data-autofocus>
            Batal
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              resetDemo()
              setKonfirmasi(false)
              navigate('/')
              tampilkan('Data contoh admin sudah direset.', 'info')
            }}
          >
            Ya, reset
          </button>
        </div>
      </Modal>
    </footer>
  )
}

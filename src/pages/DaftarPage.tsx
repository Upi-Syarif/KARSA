import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/layout/AuthShell'
import { InputSandi } from '../components/ui/InputSandi'
import { PesanGalat } from '../components/ui/Pesan'
import { useSesi } from '../context/sesi-context'
import { useToast } from '../context/toast-context'
import { STATE_KE_KATALOG } from '../lib/sectionBeranda'
import { ApiError } from '../lib/api'

export function DaftarPage() {
  const { daftar } = useSesi()
  const { tampilkan } = useToast()
  const navigate = useNavigate()
  const lokasi = useLocation()
  const dari = (lokasi.state as { dari?: string } | null)?.dari

  const [form, setForm] = useState({ nama: '', email: '', sandi: '', ulang: '' })
  const [galat, setGalat] = useState<string | null>(null)
  // Galat per kolom. Kunci nama/email/kata_sandi berasal dari server (422/409); "ulang" dicek di browser.
  const [galatKolom, setGalatKolom] = useState<Partial<Record<'nama' | 'email' | 'kata_sandi' | 'ulang', string>>>({})
  const [memproses, setMemproses] = useState(false)
  const ubah = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const kirim = async (e: FormEvent) => {
    e.preventDefault()
    if (memproses) return
    setGalat(null)
    if (form.sandi !== form.ulang) {
      setGalatKolom({ ulang: 'Konfirmasi kata sandi belum sama.' })
      return
    }
    setGalatKolom({})
    setMemproses(true)
    try {
      const p = await daftar({ nama: form.nama, email: form.email, kata_sandi: form.sandi })
      tampilkan(`Akun berhasil dibuat. Selamat datang, ${p.nama.split(' ')[0]}!`)
      if (dari) navigate(dari, { replace: true })
      else navigate('/', { replace: true, state: STATE_KE_KATALOG })
    } catch (err) {
      if (err instanceof ApiError && err.tidakTersedia) {
        setGalat('Pendaftaran sedang tidak tersedia, coba beberapa saat lagi.')
      } else if (err instanceof ApiError) {
        setGalatKolom(err.galat)
        setGalat(err.message)
      } else {
        setGalat('Gagal membuat akun. Coba lagi.')
      }
      setMemproses(false)
    }
  }

  /** Props aksesibilitas + pesan galat untuk satu kolom. */
  const galatUntuk = (kolom: keyof typeof galatKolom) => {
    const pesan = galatKolom[kolom]
    return {
      props: pesan ? { 'aria-invalid': true as const, 'aria-describedby': `galat-${kolom}` } : {},
      pesan: pesan ? (
        <p id={`galat-${kolom}`} className="mt-1.5 text-sm text-red-700">
          {pesan}
        </p>
      ) : null,
    }
  }
  const gNama = galatUntuk('nama')
  const gEmail = galatUntuk('email')
  const gSandi = galatUntuk('kata_sandi')
  const gUlang = galatUntuk('ulang')

  return (
    <>
      <title>Daftar peserta | KARSA</title>
    <AuthShell
      judul="Daftar sebagai peserta"
      subjudul="Setelah daftar kamu bisa booking konsultasi dengan tim juara."
    >
      <form onSubmit={kirim} className="space-y-5" noValidate>
        <div>
          <label htmlFor="nama" className="label">Nama lengkap</label>
          <input id="nama" autoComplete="name" maxLength={100} value={form.nama} onChange={ubah('nama')} className="input" placeholder="Nama sesuai KTM" required {...gNama.props} />
          {gNama.pesan}
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" maxLength={150} value={form.email} onChange={ubah('email')} className="input" placeholder="nama@kampus.ac.id" required {...gEmail.props} />
          {gEmail.pesan}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="sandi" className="label">Kata sandi</label>
            <InputSandi id="sandi" autoComplete="new-password" value={form.sandi} onChange={ubah('sandi')} required {...gSandi.props} />
            {gSandi.pesan ?? <p className="hint">8 sampai 72 karakter.</p>}
          </div>
          <div>
            <label htmlFor="ulang" className="label">Ulangi kata sandi</label>
            <InputSandi id="ulang" autoComplete="new-password" value={form.ulang} onChange={ubah('ulang')} required {...gUlang.props} />
            {gUlang.pesan}
          </div>
        </div>
        <PesanGalat pesan={galat} />
        <button type="submit" disabled={memproses} aria-busy={memproses} className="btn btn-gold w-full py-3.5">
          {memproses ? 'Memproses...' : 'Buat akun peserta'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        Sudah punya akun?{' '}
        <Link to="/masuk" state={lokasi.state} className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4">
          Masuk di sini
        </Link>
      </p>
    </AuthShell>
    </>
  )
}

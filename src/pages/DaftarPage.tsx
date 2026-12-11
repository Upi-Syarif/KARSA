import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/layout/AuthShell'
import { InputSandi } from '../components/ui/InputSandi'
import { PesanGalat } from '../components/ui/Pesan'
import { useKarsa } from '../context/karsa-context'
import { useToast } from '../context/toast-context'
import { STATE_KE_KATALOG } from '../lib/sectionBeranda'

export function DaftarPage() {
  const { daftar } = useKarsa()
  const { tampilkan } = useToast()
  const navigate = useNavigate()
  const lokasi = useLocation()
  const dari = (lokasi.state as { dari?: string } | null)?.dari

  const [form, setForm] = useState({ nama: '', email: '', sandi: '', ulang: '' })
  const [galat, setGalat] = useState<string | null>(null)
  const ubah = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const kirim = (e: FormEvent) => {
    e.preventDefault()
    if (form.sandi !== form.ulang) return setGalat('Konfirmasi kata sandi belum sama.')
    const hasil = daftar({ nama: form.nama, email: form.email, kata_sandi: form.sandi })
    if (!hasil.ok) return setGalat(hasil.pesan)
    tampilkan(`Akun berhasil dibuat. Selamat datang, ${hasil.data.nama.split(' ')[0]}!`)
    if (dari) navigate(dari, { replace: true })
    else navigate('/', { replace: true, state: STATE_KE_KATALOG })
  }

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
          <input id="nama" autoComplete="name" value={form.nama} onChange={ubah('nama')} className="input" placeholder="Nama sesuai KTM" required />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={ubah('email')} className="input" placeholder="nama@kampus.ac.id" required />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="sandi" className="label">Kata sandi</label>
            <InputSandi id="sandi" autoComplete="new-password" value={form.sandi} onChange={ubah('sandi')} required />
            <p className="hint">Minimal 6 karakter.</p>
          </div>
          <div>
            <label htmlFor="ulang" className="label">Ulangi kata sandi</label>
            <InputSandi id="ulang" autoComplete="new-password" value={form.ulang} onChange={ubah('ulang')} required />
          </div>
        </div>
        <PesanGalat pesan={galat} />
        <button type="submit" className="btn btn-gold w-full py-3.5">Buat akun peserta</button>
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

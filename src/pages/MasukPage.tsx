import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/layout/AuthShell'
import { BERANDA_PERAN } from '../lib/peran'
import { InputSandi } from '../components/ui/InputSandi'
import { PesanGalat } from '../components/ui/Pesan'
import { useKarsa } from '../context/karsa-context'
import { useToast } from '../context/toast-context'
import type { Peran } from '../types/karsa'

interface StateMasuk {
  dari?: string
  perlu?: Peran
}

/** Akun contoh dari docs/erd/02_data.sql (kata sandi uji tertulis di komentar file itu). Hanya untuk lokal. */
const AKUN_DEMO = [
  { label: 'Peserta', email: 'intan@karsa.test', sandi: 'karsa12345' },
  { label: 'Pemenang', email: 'raka@karsa.test', sandi: 'karsa12345' },
  { label: 'Admin', email: 'admin@karsa.test', sandi: 'karsa12345' },
]

const pesanPerlu: Record<Peran, string> = {
  user: 'Masuk dengan akun peserta untuk melanjutkan, misalnya untuk booking konsultasi.',
  pemenang: 'Halaman ini khusus tim pemenang. Masuk dengan akun yang dibuatkan admin.',
  admin: 'Halaman ini khusus admin KARSA.',
}

export function MasukPage() {
  const { masuk } = useKarsa()
  const { tampilkan } = useToast()
  const navigate = useNavigate()
  const state = (useLocation().state ?? {}) as StateMasuk
  const [email, setEmail] = useState('')
  const [sandi, setSandi] = useState('')
  const [galat, setGalat] = useState<string | null>(null)
  const [memproses, setMemproses] = useState(false)

  const kirim = async (e: FormEvent) => {
    e.preventDefault()
    if (memproses) return
    setGalat(null)
    setMemproses(true)
    try {
      const p = await masuk(email, sandi)
      tampilkan(`Halo, ${p.nama.split(' ')[0]}! Kamu berhasil masuk.`)
      // Kembali ke halaman asal bila perannya cocok; selain itu ke halaman utama sesuai peran.
      const tujuanCocok = state.dari && (!state.perlu || state.perlu === p.peran)
      navigate(tujuanCocok ? state.dari! : BERANDA_PERAN[p.peran], { replace: true })
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal masuk. Coba lagi.')
      setMemproses(false)
    }
  }

  return (
    <>
      <title>Masuk | KARSA</title>
    <AuthShell
      judul="Masuk ke KARSA"
      subjudul="Satu halaman masuk untuk peserta, tim pemenang, dan admin."
    >
      {state.perlu && (
        <p className="mb-5 rounded-xl border-l-4 border-gold bg-gold-100/70 px-4 py-3 text-sm text-navy">{pesanPerlu[state.perlu]}</p>
      )}
      <form onSubmit={kirim} className="space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@kampus.ac.id"
            className="input"
            required
          />
        </div>
        <div>
          <label htmlFor="sandi" className="label">Kata sandi</label>
          <InputSandi
            id="sandi"
            autoComplete="current-password"
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>
        <PesanGalat pesan={galat} />
        <button type="submit" disabled={memproses} aria-busy={memproses} className="btn btn-navy w-full py-3.5">
          {memproses ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      {/* Akun uji coba untuk demo/presentasi: klik "Isi" lalu tekan Masuk */}
      <div className="mt-6 rounded-2xl border border-dashed border-navy/20 bg-white p-4">
        <p className="text-xs font-semibold text-slate-600">Akun uji coba</p>
        <ul className="mt-3 divide-y divide-slate-100">
          {AKUN_DEMO.map((a) => (
            <li key={a.label} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-navy">{a.label}</p>
                <p className="truncate font-mono text-xs text-slate-600">
                  {a.email} · {a.sandi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail(a.email)
                  setSandi(a.sandi)
                  setGalat(null)
                }}
                aria-label={`Isi otomatis akun ${a.label}`}
                className="btn btn-sm btn-outline shrink-0"
              >
                Isi
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-center text-sm text-slate-600">
        Belum punya akun?{' '}
        <Link to="/daftar" state={state} className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4">
          Daftar sebagai peserta
        </Link>
      </p>
    </AuthShell>
    </>
  )
}

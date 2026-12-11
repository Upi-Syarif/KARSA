import { useState, type FormEvent, type ReactNode } from 'react'
import { useKarsa } from '../../context/karsa-context'
import { useToast } from '../../context/toast-context'
import { simpanBerkas } from '../../lib/berkas'
import { cx } from '../../lib/format'
import { KATEGORI_LOMBA, PERINGKAT, type KategoriLomba, type Peringkat, type TingkatLomba } from '../../types/karsa'
import { InputBerkas } from '../ui/InputBerkas'
import { PesanGalat } from '../ui/Pesan'

const LOMBA_BARU = 'baru'
const TAHUN_INI = new Date().getFullYear()

const awal = {
  judul: '',
  peringkat: 'Juara 1' as Peringkat,
  lombaPilihan: '',
  nama_lomba: '',
  penyelenggara: '',
  kategori: 'BCC' as KategoriLomba,
  tingkat: 'nasional' as TingkatLomba,
  tahun: String(TAHUN_INI),
  ringkasan: '',
  analisis: '',
  link: '',
  izin: false,
}

function Bagian({ judul, ket, children }: { judul: string; ket?: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 border-b border-dashed border-slate-200 pb-8 last:border-0 last:pb-0 lg:grid-cols-[220px_1fr] lg:gap-10">
      <div>
        <h3 className="text-base font-bold text-navy">{judul}</h3>
        {ket && <p className="mt-1 text-sm text-slate-500">{ket}</p>}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  )
}

export function FormUnggahKarya({ onSelesai }: { onSelesai: () => void }) {
  const { db, unggahKarya } = useKarsa()
  const { tampilkan } = useToast()
  const [f, setF] = useState(awal)
  const [bukti, setBukti] = useState<File | null>(null)
  const [cuplikan, setCuplikan] = useState<File | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  const [mengirim, setMengirim] = useState(false)

  const atur = <K extends keyof typeof awal>(k: K, v: (typeof awal)[K]) => setF((x) => ({ ...x, [k]: v }))
  const lombaUrut = [...db.lomba].sort((a, b) => b.tahun - a.tahun || a.nama_lomba.localeCompare(b.nama_lomba))

  const kirim = async (e: FormEvent) => {
    e.preventDefault()
    setGalat(null)
    if (!f.lombaPilihan) return setGalat('Pilih lomba atau tambahkan lomba baru.')
    if (!bukti) return setGalat('File bukti juara wajib diunggah.')

    const hasil = unggahKarya({
      judul: f.judul,
      peringkat: f.peringkat,
      lomba:
        f.lombaPilihan === LOMBA_BARU
          ? {
              baru: {
                nama_lomba: f.nama_lomba,
                penyelenggara: f.penyelenggara,
                kategori: f.kategori,
                tingkat: f.tingkat,
                tahun: Number(f.tahun),
              },
            }
          : { lomba_id: Number(f.lombaPilihan) },
      ringkasan: f.ringkasan,
      analisis_kemenangan: f.analisis,
      file_bukti: bukti.name,
      file_cuplikan: cuplikan?.name ?? null,
      link_pengumuman: f.link.trim() || null,
      izin_publikasi: f.izin,
    })
    if (!hasil.ok) {
      setGalat(hasil.pesan)
      return
    }

    setMengirim(true)
    await simpanBerkas(hasil.data.karya_id, 'bukti', bukti)
    if (cuplikan) await simpanBerkas(hasil.data.karya_id, 'cuplikan', cuplikan)
    setMengirim(false)

    setF(awal)
    setBukti(null)
    setCuplikan(null)
    tampilkan('Karya terkirim! Statusnya "Menunggu" sampai diverifikasi admin.')
    onSelesai()
  }

  return (
    <form onSubmit={kirim} className="kartu space-y-8 p-5 sm:p-8" noValidate>
      <Bagian judul="Tentang karya" ket="Judul dan peringkat yang diraih tim.">
        <div>
          <label htmlFor="judul" className="label">
            Judul karya <span className="text-red-600">*</span>
          </label>
          <input
            id="judul"
            value={f.judul}
            onChange={(e) => atur('judul', e.target.value)}
            maxLength={150}
            placeholder="Contoh: Strategi Ekspansi Kopi Lokal ke Pasar Kampus"
            className="input"
          />
        </div>
        <div>
          <span className="label">
            Peringkat <span className="text-red-600">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Peringkat">
            {PERINGKAT.map((p) => (
              <label
                key={p}
                className={cx(
                  'pilihan min-h-11 cursor-pointer rounded-xl border-2 px-3 py-2.5 text-center text-sm font-semibold transition',
                  f.peringkat === p ? 'border-navy bg-navy text-white' : 'border-slate-200 bg-white hover:border-navy/40',
                )}
              >
                <input type="radio" name="peringkat" className="sr-only" checked={f.peringkat === p} onChange={() => atur('peringkat', p)} />
                {p}
              </label>
            ))}
          </div>
        </div>
      </Bagian>

      <Bagian judul="Lomba" ket="Pilih dari daftar. Kalau belum ada, tambahkan lomba baru.">
        <div>
          <label htmlFor="lomba" className="label">
            Nama lomba <span className="text-red-600">*</span>
          </label>
          <select id="lomba" value={f.lombaPilihan} onChange={(e) => atur('lombaPilihan', e.target.value)} className="input">
            <option value="">Pilih lomba</option>
            {lombaUrut.map((l) => (
              <option key={l.lomba_id} value={l.lomba_id}>
                [{l.kategori}] {l.nama_lomba} ({l.tahun})
              </option>
            ))}
            <option value={LOMBA_BARU}>+ Lomba belum ada di daftar</option>
          </select>
        </div>
        {f.lombaPilihan === LOMBA_BARU && (
          <div className="animate-naik grid gap-4 rounded-2xl border-l-4 border-gold bg-gold-100/40 p-4 sm:grid-cols-2 sm:p-5">
            <div className="sm:col-span-2">
              <label htmlFor="nama_lomba" className="label">Nama lomba baru</label>
              <input id="nama_lomba" value={f.nama_lomba} onChange={(e) => atur('nama_lomba', e.target.value)} className="input" placeholder="Contoh: Business Case Battle 2025" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="penyelenggara" className="label">Penyelenggara</label>
              <input id="penyelenggara" value={f.penyelenggara} onChange={(e) => atur('penyelenggara', e.target.value)} className="input" placeholder="Contoh: HIMA Manajemen Universitas X" />
            </div>
            <div>
              <span className="label">Kategori</span>
              <div className="grid grid-cols-2 gap-2">
                {KATEGORI_LOMBA.map((k) => (
                  <label
                    key={k}
                    className={cx(
                      'pilihan min-h-11 cursor-pointer rounded-xl border-2 py-2.5 text-center text-sm font-bold',
                      f.kategori === k ? 'border-navy bg-navy text-gold' : 'border-slate-200 bg-white',
                    )}
                  >
                    <input type="radio" name="kategori" className="sr-only" checked={f.kategori === k} onChange={() => atur('kategori', k)} />
                    {k}
                  </label>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tingkat" className="label">Tingkat</label>
                <select id="tingkat" value={f.tingkat} onChange={(e) => atur('tingkat', e.target.value as TingkatLomba)} className="input">
                  <option value="kampus">Kampus</option>
                  <option value="nasional">Nasional</option>
                  <option value="internasional">Internasional</option>
                </select>
              </div>
              <div>
                <label htmlFor="tahun" className="label">Tahun</label>
                <input id="tahun" type="number" inputMode="numeric" min={2000} max={TAHUN_INI} value={f.tahun} onChange={(e) => atur('tahun', e.target.value)} className="input" />
              </div>
            </div>
          </div>
        )}
      </Bagian>

      <Bagian judul="Isi karya" ket="Bagian ini yang akan dibaca peserta lain. Tulis dengan bahasa yang mudah dipahami.">
        <div>
          <label htmlFor="ringkasan" className="label">
            Ringkasan karya <span className="text-red-600">*</span>
          </label>
          <textarea
            id="ringkasan"
            rows={5}
            maxLength={2000}
            value={f.ringkasan}
            onChange={(e) => atur('ringkasan', e.target.value)}
            placeholder="Masalah apa yang diangkat, solusi yang ditawarkan, dan angka-angka pentingnya."
            className="input"
          />
          <p className="hint flex justify-between">
            <span>Minimal 30 karakter.</span>
            <span>{f.ringkasan.length}/2000</span>
          </p>
        </div>
        <div>
          <label htmlFor="analisis" className="label">
            Analisis kemenangan <span className="text-red-600">*</span>
          </label>
          <textarea
            id="analisis"
            rows={7}
            maxLength={3000}
            value={f.analisis}
            onChange={(e) => atur('analisis', e.target.value)}
            placeholder={'Kenapa menurut kalian karya ini menang? Apa kata juri? Apa yang masih kurang?\n\nPisahkan tiap poin dengan satu baris kosong.'}
            className="input"
          />
          <p className="hint flex justify-between">
            <span>Tiap paragraf akan tampil sebagai poin bernomor.</span>
            <span>{f.analisis.length}/3000</span>
          </p>
        </div>
      </Bagian>

      <Bagian judul="Berkas & tautan" ket="File bukti hanya dilihat admin untuk verifikasi, tidak ditampilkan ke publik.">
        <div className="grid gap-5 sm:grid-cols-2">
          <InputBerkas
            label="File bukti juara"
            wajib
            accept=".pdf,.jpg,.jpeg,.png"
            keterangan="Sertifikat / SK juri · PDF, JPG, PNG · maks 10 MB"
            berkas={bukti}
            onPilih={setBukti}
            onGalat={setGalat}
          />
          <InputBerkas
            label="File cuplikan karya"
            accept=".pdf,.ppt,.pptx"
            keterangan="Bagian deck/proposal yang boleh diunduh publik · PDF, PPT"
            berkas={cuplikan}
            onPilih={setCuplikan}
            onGalat={setGalat}
          />
        </div>
        <div>
          <label htmlFor="link" className="label">
            Link pengumuman <span className="font-normal text-slate-500">(opsional)</span>
          </label>
          <input
            id="link"
            type="url"
            inputMode="url"
            value={f.link}
            onChange={(e) => atur('link', e.target.value)}
            placeholder="https://instagram.com/p/..."
            className="input"
          />
        </div>
      </Bagian>

      <div className="space-y-4 rounded-2xl bg-navy p-5 text-white sm:p-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={f.izin}
            onChange={(e) => atur('izin', e.target.checked)}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-gold"
          />
          <span className="text-sm leading-relaxed text-white/85">
            <strong className="text-white">Saya mewakili tim memberi izin publikasi</strong> ringkasan, analisis kemenangan, foto
            tim, dan file cuplikan karya ini di katalog KARSA. <span className="text-gold">*</span>
          </span>
        </label>
        <PesanGalat pesan={galat} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/55">Status awal karya: Menunggu verifikasi admin.</p>
          <button type="submit" disabled={!f.izin || mengirim} className="btn btn-gold sm:px-8">
            {mengirim ? 'Mengirim…' : 'Kirim untuk diverifikasi'}
          </button>
        </div>
      </div>
    </form>
  )
}

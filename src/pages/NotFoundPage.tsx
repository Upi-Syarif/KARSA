import { LinkKatalog } from '../components/layout/LinkSection'

export function NotFoundPage({
  judul = 'Halaman tidak ditemukan',
  pesan = 'Tautan yang kamu buka mungkin salah atau halamannya sudah dipindah.',
}: {
  judul?: string
  pesan?: string
}) {
  return (
    <div className="pola-titik">
      <title>{`${judul} | KARSA`}</title>
      <div className="wadah flex min-h-[60svh] flex-col items-center justify-center py-20 text-center">
        <p className="font-display text-7xl font-extrabold text-navy sm:text-8xl">
          4<span className="text-gold">0</span>4
        </p>
        <h1 className="mt-4 text-2xl font-bold text-navy">{judul}</h1>
        <p className="mt-2 max-w-md text-slate-600">{pesan}</p>
        <LinkKatalog className="btn btn-navy mt-8">
          Kembali ke katalog
        </LinkKatalog>
      </div>
    </div>
  )
}

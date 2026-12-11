import type { ReactNode } from 'react'

/**
 * Kerangka halaman masuk/daftar: satu kartu putih terpusat di atas kertas bergrid yang sama dengan Beranda.
 * -mb-20 menutup margin atas Footer (mt-20) supaya grid menyambung sampai Footer tanpa pita polos.
 */
export function AuthShell({ judul, subjudul, children }: { judul: string; subjudul: ReactNode; children: ReactNode }) {
  return (
    <div className="tekstur-kertas -mb-20 flex min-h-[calc(100svh-4rem)] items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy">{judul}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{subjudul}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}

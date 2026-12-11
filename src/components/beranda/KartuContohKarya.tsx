import { PenjepitKertas } from './ArsipDekor'

/**
 * Berkas contoh di samping judul "Apa yang kamu dapat di KARSA": selembar kertas krem yang dijepit.
 * Isinya pencapaian nyata (diberikan pemilik produk), bukan karya di katalog, jadi kartu ini TIDAK berupa link.
 * Foto: public/images/astranauts-2026.jpg
 */
const CONTOH = {
  foto: '/images/astranauts-2026.jpg',
  altFoto: 'Tim FINATRA NEXUS dari Universitas Islam Indonesia berfoto dengan plakat Best Finalist Idea Track di ASTRANAUTS 2026',
  badge: 'Best Finalist · ASTRANAUTS 2026',
  judul: 'FINATRA NEXUS: Solusi Berbasis Data untuk Ekosistem FIFGROUP',
  subjudul: 'Idea Track FIFGROUP (PT Astra International Tbk) · Universitas Islam Indonesia',
  kutipan:
    'Kami pakai jangkauan ekosistem bisnis Astra untuk memetakan calon nasabah baru, sekaligus menjaga nasabah lama tetap bertahan lewat pendekatan berbasis data.',
}

export function KartuContohKarya() {
  return (
    // Ruang atas untuk penjepit kertas + jarak aman dari navbar sticky; di lg kartu sejajar judul, bukan tab berkas.
    <div className="mx-auto w-full max-w-sm pt-8 lg:mx-0 lg:pt-24">
      <figure className="relative rotate-1 rounded-[8px] border border-garis bg-kertas p-4 shadow-[0_14px_28px_-16px_rgb(20_33_61/0.45)] sm:rotate-2">
        <PenjepitKertas className="-top-7 left-8 h-16 w-6 -rotate-6" />
        <div className="aspect-[16/10] overflow-hidden rounded-[6px] bg-navy">
          <img
            src={CONTOH.foto}
            alt={CONTOH.altFoto}
            width={899}
            height={1200}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-[50%_30%]"
          />
        </div>
        <figcaption className="space-y-2.5 px-1 pt-4 pb-1">
          <span className="inline-block rounded-[4px] bg-gold px-2.5 py-1 text-xs font-bold text-navy">{CONTOH.badge}</span>
          <p className="font-display text-lg leading-snug font-bold text-navy">{CONTOH.judul}</p>
          <p className="text-xs text-slate-600">{CONTOH.subjudul}</p>
          <div className="border-t border-dashed border-garis pt-2.5">
            <p className="font-mono text-[11px] font-bold text-navy/70">Kenapa Karya Ini Menang</p>
            <p className="mt-1 text-sm leading-relaxed text-navy">
              <span className="teks-stabilo">“{CONTOH.kutipan}”</span>
            </p>
          </div>
        </figcaption>
      </figure>
    </div>
  )
}

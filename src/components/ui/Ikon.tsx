import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement> & { size?: number }

function dasar({ size = 18, ...rest }: Props) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...rest,
  }
}

export const IkonPiala = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
    <path d="M8 6H5v1.5A3.5 3.5 0 0 0 8.5 11M16 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5" />
    <path d="M12 13v4M8.5 20h7M9.5 17h5v3h-5z" />
  </svg>
)
export const IkonKalender = (p: Props) => (
  <svg {...dasar(p)}>
    <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)
export const IkonJam = (p: Props) => (
  <svg {...dasar(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
)
export const IkonVideo = (p: Props) => (
  <svg {...dasar(p)}>
    <rect x="3" y="6" width="12.5" height="12" rx="2.5" />
    <path d="m15.5 10.5 5-3v9l-5-3" />
  </svg>
)
export const IkonUnduh = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
  </svg>
)
export const IkonUnggah = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M12 16V5M7 9.5l5-5 5 5M5 20h14" />
  </svg>
)
export const IkonBendera = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </svg>
)
export const IkonPanah = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const IkonKembali = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)
export const IkonTautan = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
  </svg>
)
export const IkonCentang = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)
export const IkonSilang = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
export const IkonMenu = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
)
export const IkonFile = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
)
export const IkonPerisai = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)
export const IkonPengguna = (p: Props) => (
  <svg {...dasar(p)}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </svg>
)
export const IkonTambah = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const IkonSampah = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
)
export const IkonMata = (p: Props) => (
  <svg {...dasar(p)}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)
export const IkonCari = (p: Props) => (
  <svg {...dasar(p)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
)

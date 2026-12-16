/**
 * Worker KARSA (Lapis 2): frontend hasil build disajikan dari Cloudflare, /api/* diteruskan ke laptop.
 *
 * - www.karsauii.my.id -> 301 ke karsauii.my.id (cookie session host-only, jadi cukup satu host).
 * - /api/* diteruskan ke ORIGIN (tunnel origin.karsauii.my.id -> nginx "web"), prefix /api tetap,
 *   dengan header rahasia X-Karsa-Origin supaya origin tidak bisa dipakai langsung tanpa Worker.
 * - Origin tidak bisa dihubungi (tunnel mati, timeout, 502/503/504/52x/530 bukan JSON) -> 503 JSON
 *   {"pesan":"Server KARSA sedang offline...","kode":"server_offline"}.
 * - Tidak ada salinan/cadangan data: kalau origin atau database mati, semua bagian yang butuh database
 *   (katalog, detail, login, daftar, booking, sesi, admin, ruang pemenang) ikut tidak tersedia. Yang tetap
 *   hidup hanya tampilan halaman yang disajikan dari aset statis.
 */

// Tipe minimal yang dipakai (tanpa dependensi @cloudflare/workers-types).
interface Fetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>
}
interface Env {
  ASSETS: Fetcher
  /** Contoh: https://origin.karsauii.my.id (tanpa garis miring di akhir). */
  ORIGIN: string
  /** Rahasia bersama dengan nginx (wrangler secret put ORIGIN_SECRET). */
  ORIGIN_SECRET?: string
  /** Host utama; www.<HOST_UTAMA> diarahkan ke sini. */
  HOST_UTAMA: string
}

const BATAS_WAKTU_MS = 10_000

/** Status yang berarti origin tidak bisa melayani (Cloudflare 52x/530 = tunnel/origin mati). */
const statusOffline = (s: number) => s === 502 || s === 503 || s === 504 || (s >= 520 && s <= 530)

const json = (status: number, body: unknown, header: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...header },
  })

const OFFLINE = () =>
  json(503, { pesan: 'Server KARSA sedang offline. Coba lagi nanti.', kode: 'server_offline' }, { 'Retry-After': '60' })

async function teruskanApi(req: Request, env: Env, url: URL): Promise<Response> {
  const metode = req.method.toUpperCase()

  const header = new Headers(req.headers)
  header.delete('Host')
  header.delete('X-Karsa-Origin')
  header.set('X-Forwarded-Proto', url.protocol.replace(':', ''))
  header.set('X-Forwarded-Host', url.host)
  const ipKlien = req.headers.get('CF-Connecting-IP')
  if (ipKlien) header.set('X-Forwarded-For', ipKlien)
  if (env.ORIGIN_SECRET) header.set('X-Karsa-Origin', env.ORIGIN_SECRET)

  let res: Response
  try {
    res = await fetch(env.ORIGIN + url.pathname + url.search, {
      method: metode,
      headers: header,
      body: metode === 'GET' || metode === 'HEAD' ? undefined : req.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(BATAS_WAKTU_MS),
    })
  } catch {
    // Tunnel/laptop mati atau timeout.
    return OFFLINE()
  }

  const jenis = res.headers.get('Content-Type') ?? ''
  const jsonDariApi = jenis.includes('application/json')

  // Origin/tunnel mati: halaman galat proxy/Cloudflare (bukan JSON dari API) -> 503 server_offline.
  // Database mati: API sendiri menjawab 503 JSON layanan_tidak_tersedia, diteruskan apa adanya.
  if (statusOffline(res.status) && !jsonDariApi) {
    return OFFLINE()
  }

  // Teruskan apa adanya (termasuk Set-Cookie session).
  return new Response(res.body, res)
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)

    if (url.hostname === `www.${env.HOST_UTAMA}`) {
      url.hostname = env.HOST_UTAMA
      return Response.redirect(url.toString(), 301)
    }

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return teruskanApi(req, env, url)
    }

    // Frontend (aset statis + fallback index.html untuk rute React Router, lihat wrangler.jsonc).
    return env.ASSETS.fetch(req)
  },
}

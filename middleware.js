// Protege todo el sitio (páginas y /assets/*) con la pantalla de acceso del juego.
// Usuario y contraseña NO están en el código: se leen de las variables de
// entorno EDEL_USER y EDEL_PASS del proyecto de Vercel.
// Si faltan, el sitio queda cerrado (falla cerrado) en vez de abierto.
import { next } from '@vercel/functions'
import { LOGIN } from './login-page.js'

export const config = { matcher: '/(.*)' }

const COOKIE = 'edelalt'
const DAYS = 30
const enc = new TextEncoder()

// Comparación en tiempo constante (evita filtrar información por tiempos)
function safeEqual(a, b) {
  const x = enc.encode(a)
  const y = enc.encode(b)
  let diff = x.length ^ y.length
  const len = Math.max(x.length, y.length)
  for (let i = 0; i < len; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

// Firma de la sesión: depende del usuario y la contraseña, así que cambiarlos cierra todas las sesiones
async function sign(expires, user, pass) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`edelalt:${user}:${expires}`))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function hasSession(request, user, pass) {
  const m = (request.headers.get('cookie') ?? '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]+)`))
  if (!m || Number(m[1]) < Date.now()) return false
  return safeEqual(m[2], await sign(m[1], user, pass))
}

function loginPage(failed, request) {
  const error = failed ? '<p class="err" role="alert">Usuario o contraseña incorrectos.</p>' : ''
  // La página de acceso es una página normal (200): un 401 sale como error en la consola.
  // Lo que no es una página (imágenes, scripts…) sigue cerrado con 401.
  const isPage = (request?.headers.get('accept') ?? '').includes('text/html')
  return new Response(LOGIN.replace('<!--ERROR-->', error), {
    status: isPage ? 200 : 401,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}

export default async function middleware(request) {
  const user = process.env.EDEL_USER
  const pass = process.env.EDEL_PASS
  if (!user || !pass) {
    return new Response('Sitio no disponible: falta configurar el acceso.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }

  if (await hasSession(request, user, pass)) return next()

  if (request.method === 'POST' && new URL(request.url).pathname === '/acceso') {
    const form = await request.formData().catch(() => null)
    const okUser = safeEqual(String(form?.get('user') ?? ''), user)
    const okPass = safeEqual(String(form?.get('pass') ?? ''), pass)
    if (okUser && okPass) {
      const expires = String(Date.now() + DAYS * 864e5)
      return new Response(null, {
        status: 303,
        headers: {
          Location: '/',
          'Cache-Control': 'no-store',
          'Set-Cookie': `${COOKIE}=${expires}.${await sign(expires, user, pass)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
        },
      })
    }
    await new Promise((r) => setTimeout(r, 800)) // frena los intentos a ciegas
    return loginPage(true, request)
  }
  return loginPage(false, request)
}

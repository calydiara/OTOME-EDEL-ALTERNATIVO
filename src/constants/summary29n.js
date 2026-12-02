/**
 * Textos de la pantalla final del especial «Domingo 29N»
 * («Así ha quedado tu afinidad», guiones v16).
 */
export const PARTY_LABEL = { fa: 'Frente Amplio', psoe: 'PSOE', pp: 'PP', vox: 'Vox' }
/** Colores de campaña, sin logo: FA bermellón, PSOE rojo, PP azul, Vox verde. */
export const PARTY_COLOR = { fa: '#e8462e', psoe: '#e0101e', pp: '#1d5fbf', vox: '#5cb82e' }
export const A_PARTY = { fa: 'al Frente Amplio', psoe: 'al PSOE', pp: 'al PP', vox: 'a Vox' }
export const TOWARDS_PARTY = { fa: 'el Frente Amplio', psoe: 'el PSOE', pp: 'el PP', vox: 'Vox' }

/** Tema tal cual sale en el guion («síntesis» lleva tilde en pantalla). */
export const themeLabel = (t) => (t === 'sintesis' ? 'síntesis' : t)

/**
 * Porcentajes por el método del resto mayor (suman exactamente 100).
 * Si empatan los restos, orden FA, PSOE, PP, Vox.
 */
export function largestRemainder(counts) {
  const order = ['fa', 'psoe', 'pp', 'vox']
  const total = order.reduce((s, p) => s + (counts[p] ?? 0), 0)
  if (!total) return Object.fromEntries(order.map((p) => [p, 0]))
  const raw = order.map((p) => ({ p, v: ((counts[p] ?? 0) * 100) / total }))
  const out = Object.fromEntries(raw.map((r) => [r.p, Math.floor(r.v)]))
  let left = 100 - Object.values(out).reduce((a, b) => a + b, 0)
  const byRest = [...raw].sort((a, b) => (b.v - Math.floor(b.v)) - (a.v - Math.floor(a.v)) || order.indexOf(a.p) - order.indexOf(b.p))
  for (const r of byRest) { if (left <= 0) break; out[r.p]++; left-- }
  return out
}

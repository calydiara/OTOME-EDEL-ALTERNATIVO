/**
 * Episodio final multijugador: utilidades del motor.
 *
 * Cada jugadora guarda sus flags con su prefijo (sol_… / ayl_…) y los comunes
 * con mp_. Por la sala viajan sus flags (valores, nunca textos del guion), su
 * posición en el capítulo (línea del guion) y en qué fichero está, para que la
 * otra sepa si ya ha pasado por un punto de espera.
 */
import { useGameStore } from '../store/gameStore'
import { setProgress, useRoom } from './room'
import SYNC from '../data/epfinal_sync.json'

export const PREFIX = { soledad: 'sol', ayla: 'ayl' }
// Ryan, Dani (Soledad), Frey y Nico (Ayla): anclas nuevas de la versión individual
const VALID = { sol: ['luna', 'ethan', 'frey', 'ryan', 'dani'], ayl: ['xavier', 'lydia', 'ethan', 'frey', 'nico'] }
const STORE = 'edelalt:final:'

/** Ancla (o lazo de la escena) de una protagonista: 'luna', 'ethan'…, o null. */
export function anchorOf(f, p) {
  const v = f[`${p}_version`]
  if (v === 'sin_ancla') return null
  if (v) return v
  const c = f[`${p}_compromiso`]
  if (VALID[p]?.includes(c)) return c
  return f[`${p}_lazo`] ?? null
}

const compiled = new Map()
/** Evalúa una expresión del guion (`f` son los flags). Si falla, cuenta como falsa. */
export function evalExpr(expr, flags) {
  if (expr === true || expr === 'true') return true
  let fn = compiled.get(expr)
  if (!fn) {
    try {
      // eslint-disable-next-line no-new-func
      fn = new Function('f', 'anc', `return (${expr})`)
    } catch (e) {
      console.error('[final] expresión', expr, e)
      fn = () => undefined
    }
    compiled.set(expr, fn)
  }
  try {
    return fn(flags, (p) => anchorOf(flags, p))
  } catch {
    return undefined
  }
}

/** Claves con plantilla: sol_af_{@anc} → sol_af_luna (o null si no hay ancla). */
export function resolveKey(key, flags) {
  if (!key.includes('{@anc}')) return key
  const p = key.slice(0, 3)
  const a = anchorOf(flags, p)
  return a ? key.replace('{@anc}', a) : null
}

export const isFinalScene = (id) => typeof id === 'string' && id.startsWith('epf_')

/** Mis flags que lee la escena de la otra en este fichero, por número (la sala admite poco texto). */
function encode(flags, file, p) {
  const keys = SYNC[file]?.[p] ?? []
  const out = {}
  keys.forEach((k, i) => { if (flags[k] !== undefined && flags[k] !== null) out[i] = flags[k] })
  return out
}

/** Los flags de la otra, ya con su nombre. */
function decode(progress, op) {
  const keys = SYNC[progress?.file]?.[op] ?? []
  const out = {}
  for (const [i, v] of Object.entries(progress?.flags ?? {})) if (keys[i]) out[keys[i]] = v
  return out
}

const fileOf = (scene) => (scene ?? '').replace(/^epf_(c\d\w?)_.*$/, '$1')

/** Publica mi estado en la sala (posición, fichero y flags). */
export function publish(pos) {
  const room = useRoom.getState()
  if (room.status === 'off' || !room.progress.run) return
  const g = useGameStore.getState()
  const p = PREFIX[g.protagonistId]
  const file = fileOf(g.sceneId)
  const prev = room.progress
  const at = prev.file === file ? Math.max(prev.pos ?? 0, pos ?? 0) : (pos ?? 0)
  const flags = encode(g.runFlags, file, p)
  if (prev.file === file && prev.pos === at && JSON.stringify(prev.flags) === JSON.stringify(flags)) return
  setProgress({ file, pos: at, flags })
}

const otherPrefix = () => (useGameStore.getState().protagonistId === 'soledad' ? 'ayl' : 'sol')

/** Mezcla los flags de la otra: los suyos siempre; los comunes, solo si yo no los tengo. */
export function mergePartner() {
  const room = useRoom.getState()
  const g = useGameStore.getState()
  const theirs = room.partner?.progress
  if (!theirs || theirs.run !== room.progress.run || !theirs.flags) return
  const op = otherPrefix()
  const mine = g.runFlags
  const patch = {}
  for (const [k, v] of Object.entries(decode(theirs, op))) {
    if (k.startsWith(`${op}_`)) { if (mine[k] !== v) patch[k] = v } else if (k.startsWith('mp_') && mine[k] === undefined) patch[k] = v
  }
  if (Object.keys(patch).length) g.setRunFlags(patch)
}

/** ¿La otra ha llegado (o pasado) a esta línea del capítulo? */
export function partnerPassed(pos) {
  const room = useRoom.getState()
  const p = room.partner?.progress
  if (!p || p.run !== room.progress.run) return false
  if (p.ended) return true
  const mine = room.progress.file
  if (p.file && mine && p.file !== mine) {
    // Salto del final bueno al neutro: quien está en el neutro va por delante
    return p.file === 'c3n' && mine === 'c3b'
  }
  return (p.pos ?? -1) >= pos
}

/** Lo que ha elegido la otra en un punto (letra), si ya lo ha elegido. */
export function partnerPick(key) {
  const room = useRoom.getState()
  const p = room.partner?.progress
  if (!p || p.run !== room.progress.run) return undefined
  return decode(p, otherPrefix())[key]
}

// ── estado entre capítulos ─────────────────────────────────────────────
export function saveState(pid, flags) {
  try { localStorage.setItem(STORE + pid, JSON.stringify(flags)) } catch { /* sin espacio */ }
}

export function loadState(pid) {
  try {
    const raw = localStorage.getItem(STORE + pid)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Resultado de una conjunta: ¿hay grieta? */
export function jointCrack(rule, mine, theirs) {
  if (rule === 'none') return false
  if (rule === 'bothA') return !(mine === 'A' && theirs === 'A')
  return mine !== theirs
}

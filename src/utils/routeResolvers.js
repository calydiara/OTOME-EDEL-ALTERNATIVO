/**
 * Motor del especial «Domingo 29N» (guiones v16: 49 decisiones).
 *
 * Flags de la partida (runFlags):
 *   v_<partido>       puntos de cada partido (fa, psoe, pp, vox)
 *   vlast_<partido>   nº de la última decisión que le sumó puntos (desempates)
 *   ans_<n>           partido de la respuesta a la decisión n (para el resumen)
 *   last_party        partido de la última respuesta que puntuó
 *   af_<id>           afinidad del especial con ese personaje
 *   neg_<id>          le has llevado la contraria de extremo a extremo delante
 *   cg_<id>           afinidad ganada durante la cena (para «mejor_cena»)
 *   comidagain        afinidad ganada con quien comes
 *   role_<rol>        personaje que ocupa un papel calculado (llamante, invitado…)
 *   empate, tie_n, tie_a, tie_b   empate de la noche (cuántos y los dos que llaman)
 */
export const PARTIES = ['fa', 'psoe', 'pp', 'vox']
const POS = { fa: 0, psoe: 1, pp: 2, vox: 3 }
const BY_DISTANCE = [3, 1, -1, -3]

/** Inclinación de cada personaje (lo que mueve su afinidad). */
export const INCLINATION = {
  padre: 'psoe', madre: 'pp', luna: 'psoe', leo: 'vox', estrella: 'pp', dani: 'pp',
  caleb: 'caleb', ethan: 'pp', grace: 'centro', lydia: 'centro', maven: 'fa', saphire: 'fa',
  aurora: 'psoe', frey: 'pp', ryan: 'psoe', xavier: 'vox', lucas: 'pp', matteo: 'fa',
  ingrid: 'psoe', nico: 'psoe',
  // La otra protagonista (Ayla en la ruta de Soledad y al revés): de centro, como Grace y Lydia
  soledad: 'centro', ayla: 'centro',
  cdm_castiel: 'psoe', cdm_priya: 'fa', cdm_armin: 'fa', cdm_kentin: 'vox',
  cdm_nathaniel: 'vox', cdm_ryan: 'pp', cdm_lysandro: 'pp', cdm_hyun: 'psoe',
}
const SPECIAL = {
  centro: { fa: -1, psoe: 2, pp: 2, vox: -1 },
  caleb: { fa: -1, psoe: 1, pp: 2, vox: 0 },
}
/** Línea ideológica a la que «pertenece» cada uno (para llamadas). */
export const LINE = (id) => (INCLINATION[id] === 'caleb' ? 'pp' : INCLINATION[id])

/**
 * Lovómetro: la afinidad que se enseña es la mitad de la interna (con 45
 * respuestas, doble delante, la interna pasa de 200) y nunca sale de ±100.
 * Las reglas (pregunta del voto, quién llama…) siguen usando la interna.
 */
export const AFFINITY_SHOWN = 0.5
export const shownAffinity = (raw) => Math.max(-100, Math.min(100, Math.round((raw ?? 0) * AFFINITY_SHOWN)))
/** Cambio que se enseña en la animación: «+3», «−0,5»… */
export function shownDelta(raw) {
  const v = Math.round(raw * AFFINITY_SHOWN * 10) / 10
  const abs = String(Math.abs(v)).replace('.', ',')
  return v > 0 ? `+${abs}` : `−${abs}`
}

export const FEMALE = new Set(['soledad', 'ayla', 'grace', 'saphire', 'maven', 'aurora', 'lydia', 'estrella', 'luna', 'cdm_priya', 'ingrid', 'madre'])

/** Afinidad que gana o pierde un personaje con una respuesta de ese partido. */
export function affinityDelta(id, party) {
  const incl = INCLINATION[id]
  if (!incl) return 0
  if (SPECIAL[incl]) return SPECIAL[incl][party]
  return BY_DISTANCE[Math.abs(POS[party] - POS[incl])]
}

const score = (f, p) => f[`v_${p}`] ?? 0
const last = (f, p) => f[`vlast_${p}`] ?? 0
const af = (f, id) => f[`af_${id}`] ?? 0

/** Partidos empatados en el máximo (vacío si todo está a cero). */
export function tiedLeaders(f) {
  const max = Math.max(...PARTIES.map((p) => score(f, p)))
  if (max <= 0) return []
  return PARTIES.filter((p) => score(f, p) === max)
}

/** Partido que lidera. Empate: 'last' → el de la última respuesta · 'tie' → 'empate'. */
export function leader(f, mode = 'last') {
  const tied = tiedLeaders(f)
  if (!tied.length) return 'none'
  if (tied.length === 1) return tied[0]
  if (mode === 'tie') return 'empate'
  return [...tied].sort((a, b) => last(f, b) - last(f, a))[0]
}

/**
 * Efectos de una respuesta que puntúa: +2 al partido y afinidad automática con
 * todo el reparto (doble con los presentes; −6 a un presente activa neg).
 */
export function scoringEffects(f, { party, dnum, present = [], cena = false, comida = false }) {
  const up = {
    [`v_${party}`]: score(f, party) + 2,
    [`vlast_${party}`]: dnum,
    [`ans_${dnum}`]: party,
    last_party: party,
  }
  const deltas = {}
  const here = new Set(present)
  for (const id of Object.keys(INCLINATION)) {
    let v = affinityDelta(id, party)
    if (here.has(id)) v *= 2
    if (!v) continue
    deltas[id] = v
    up[`af_${id}`] = af(f, id) + v
    if (here.has(id) && v === -6) up[`neg_${id}`] = true
    if (cena && here.has(id)) up[`cg_${id}`] = (f[`cg_${id}`] ?? 0) + v
  }
  if (comida && f.role_invitado && deltas[f.role_invitado]) {
    up.comidagain = (f.comidagain ?? 0) + deltas[f.role_invitado]
  }
  return { up, deltas }
}

/**
 * Pregunta del voto: solo se ofrece con quien tienes más del 50 % de afinidad
 * (la que se ve en el lovómetro). Con menos, no tiene sentido preguntar: te
 * contestaría que el voto es secreto. `target` es { id } o { role, ids }
 * (ids: los que tienen respuesta para ese papel).
 */
export const VOTE_ASK_MIN = 50
export function canAskVote(f, target) {
  const who = target.id ?? f[`role_${target.role}`]
  if (!who || (target.ids && !target.ids.includes(who))) return false
  return shownAffinity(af(f, who)) > VOTE_ASK_MIN
}

/** Pregunta del voto: alta, media o baja según la afinidad. */
export function tier(f, id, thresholds = 'default') {
  const a = af(f, id)
  const high = thresholds === 'morning' ? 8 : 20
  if (a >= high && !f[`neg_${id}`]) return 'alta'
  if (a >= 1) return 'media'
  return 'baja'
}

const maxBy = (ids, fn) => ids.reduce((best, id) => (best === null || fn(id) > fn(best) ? id : best), null)
const minBy = (ids, fn) => ids.reduce((best, id) => (best === null || fn(id) < fn(best) ? id : best), null)

function pickWeighted(ids, weight, exclude = []) {
  const pool = ids.filter((id) => !exclude.includes(id))
  const total = pool.reduce((s, id) => s + weight(id), 0)
  let r = Math.random() * total
  for (const id of pool) { r -= weight(id); if (r <= 0) return id }
  return pool[pool.length - 1]
}

/**
 * Nodos "setup": calculan quién ocupa cada papel (llamante del Lotus, la
 * llamada de la noche, el campus, la mesa electoral, la reacción de la cena).
 */
export function runSetup(kind, f, engine = {}, ctx = {}) {
  const up = {}
  if (kind === 'lotus') {
    const callers = (engine.lotusCallers ?? []).filter((id) =>
      id !== f.role_invitado && !((engine.noNegCallers ?? []).includes(id) && f[`neg_${id}`]))
    // Empate de afinidad: quien tenga la inclinación de lider; si sigue, el primero de la lista
    const lider = leader(f, 'last')
    up.role_llamante = maxBy(callers, (id) => af(f, id) + (LINE(id) === lider ? 0.5 : 0))
    const cameos = engine.lotusCameos ?? []
    up.role_cameo = cameos[Math.floor(Math.random() * cameos.length)]
  }
  if (kind === 'cenaReact') {
    // Sonríe alguien a quien le ha gustado la respuesta y mira mal alguien a
    // quien no: cualquiera de la sala, con más opciones cuanto más se ha movido
    // su afinidad y menos si ya ha reaccionado antes (así no son siempre los mismos)
    const order = ctx.present ?? []
    const d = ctx.deltas ?? {}
    const pick = (ids, key) => (ids.length
      ? pickWeighted(ids, (id) => Math.abs(d[id]) / (1 + 2 * (f[`${key}_${id}`] ?? 0)))
      : null)
    const guino = pick(order.filter((id) => d[id] > 0), 'gu')
    const mirada = pick(order.filter((id) => d[id] < 0), 'mi')
    up.role_guino = guino
    up.role_mirada = mirada
    up.guino_ok = !!guino
    up.mirada_ok = !!mirada
    if (guino) up[`gu_${guino}`] = (f[`gu_${guino}`] ?? 0) + 1
    if (mirada) up[`mi_${mirada}`] = (f[`mi_${mirada}`] ?? 0) + 1
  }
  if (kind === 'noche') {
    const cena = engine.cena ?? []
    const best = (party) => maxBy(cena.filter((id) => LINE(id) === party), (id) => af(f, id))
    const tied = tiedLeaders(f)
    if (tied.length > 1) {
      const two = [...tied].sort((a, b) => last(f, b) - last(f, a)).slice(0, 2)
      up.empate = true
      up.tie_n = tied.length
      up.tie_a = two[0]
      up.tie_b = two[1]
      up.role_noche1 = best(two[0])
      up.role_noche2 = best(two[1])
    } else {
      const lider = leader(f, 'last')
      const mejor = maxBy(cena.filter((id) => INCLINATION[id]), (id) => f[`cg_${id}`] ?? -999)
      up.empate = false
      up.role_noche = mejor && LINE(mejor) === lider ? mejor : (best(lider) ?? mejor)
    }
  }
  if (kind === 'campus') {
    const list = engine.campus ?? []
    const fav = maxBy(list, (id) => af(f, id))
    up.role_campusfav = fav
    up.role_campusmal = minBy(list.filter((id) => id !== fav), (id) => af(f, id))
    const cameo = maxBy(engine.campusCameos ?? [], (id) => af(f, id))
    up.role_campuscameo = cameo
    up.campuscameo_ok = !!cameo && af(f, cameo) > 0
  }
  if (kind === 'mesa') {
    // Nadie que ya haya salido en el campus repite como presidente o vocal
    const seen = [f.role_campusfav, f.role_campusmal, f.role_campuscameo]
    const all = engine.mesa ?? []
    const list = all.filter((id) => !seen.includes(id)).length >= 2 ? all.filter((id) => !seen.includes(id)) : all
    const w = (id) => 1 + Math.abs(af(f, id)) / 8
    const pres = pickWeighted(list, w)
    up.role_presidente = pres
    up.role_vocal = pickWeighted(list, w, [pres])
  }
  return up
}

/** Rama que toma un nodo { type: 'route', by, … }. */
export function resolveRoute(node, f) {
  switch (node.by) {
    case 'leader': return leader(f, node.mode)
    case 'winner': return leader(f, 'last')
    case 'tier': return tier(f, node.npc ?? f[`role_${node.role}`], node.thresholds)
    case 'role': return f[`role_${node.role}`]
    case 'canAsk': return (node.targets ?? []).some((t) => canAskVote(f, t)) ? 'si' : 'no'
    case 'roleIncl': return LINE(f[`role_${node.role}`])
    case 'flag': return String(!!f[node.flag])
    case 'comidaMood': return (f.comidagain ?? 0) > 0 ? 'positiva' : 'negativa'
    case 'lastMatch': {
      const incl = LINE(f[`role_${node.role}`])
      const d = Math.abs(POS[f.last_party] - POS[incl])
      return d === 0 ? 'match' : d === 3 ? 'opposite' : 'other'
    }
    case 'lydia': return score(f, 'psoe') >= score(f, 'pp') ? 'psoe' : 'pp'
    case 'roleTier': {
      const a = af(f, f[`role_${node.role}`])
      return a >= 20 ? 'buena' : a >= 1 ? 'normal' : 'mala'
    }
    default: return null
  }
}

/** Texto de un pensamiento con variantes según el partido que lidera. */
export function resolveVariant(node, f) {
  const key = leader(f, node.variantMode ?? 'last')
  const v = node.variants
  return v[key] ?? (key === 'empate' ? v.none : v.empate) ?? v.none ?? node.text
}

const A_PARTY = { fa: 'al Frente Amplio', psoe: 'al PSOE', pp: 'al PP', vox: 'a Vox' }

/** Valores de los marcadores {Llamante}, {a_partido}… de los textos. */
export function tokenValues(f, nameOf) {
  const name = (role) => nameOf(f[`role_${role}`]) ?? ''
  const pres = f.role_presidente
  const vocal = f.role_vocal
  const presF = FEMALE.has(pres)
  const both = presF && FEMALE.has(vocal)
  return {
    llamante: name('llamante'), invitado: name('invitado'), presidente: name('presidente'),
    vocal: name('vocal'), campusfav: name('campusfav'), campusmal: name('campusmal'),
    campuscameo: name('campuscameo'), guino: name('guino'), mirada: name('mirada'),
    llamante1: name('noche1'), llamante2: name('noche2'), noche: name('noche'),
    a_partido: A_PARTY[leader(f, 'last')] ?? '',
    presidente_de_mesa: presF ? 'presidenta' : 'presidente',
    pobre: `${presF ? 'Pobrecilla' : 'Pobrecillo'}. ${both ? 'Pobrecillas las dos' : 'Pobrecillos los dos'}.`,
  }
}

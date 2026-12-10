import { loadScene } from './sceneLoader'
import { EPISODES } from '../constants/episodes'

const TIME_RE = /^(?:[A-ZÁÉÍÓÚ][^\s,]*(?:,| ·) )?\d{1,2}:\d\d · (.+)$/
const ACT_RE = /^Acto \d+ · «?(.+?)»?$/

/** Escenas de un episodio en esa ruta, en orden (siguiendo nextScene). */
async function scenesOf(ep, protagonistId, current = null) {
  const list = []
  let id = (current?.startsWith('epi_') ? EPISODES[ep]?.soloScene : EPISODES[ep]?.firstScene)?.[protagonistId]
  while (id && list.length < 40) {
    const scene = await loadScene(id)
    list.push({ id, scene })
    // Escena que reparte a otras (episodio final, capítulo 3): sigue por la que se está jugando
    const jumps = scene.nodes.filter((n) => n.type === 'goto').map((n) => n.scene)
    id = scene.nodes.find((n) => n.nextScene)?.nextScene
      ?? (current && jumps.includes(current) && !list.some((x) => x.id === current) ? current : null)
  }
  // Desde el final bueno se puede saltar al neutro: se añade la escena actual si no estaba
  if (current && !list.some((x) => x.id === current) && list.some((x) => x.scene.nodes.some((n) => n.type === 'goto' && n.scene === current))) {
    list.push({ id: current, scene: await loadScene(current) })
  }
  // Las escenas que solo reparten (sin nada que leer) no son partes
  return list.filter((x) => x.scene.nodes.some((n) => n.type !== 'goto' && n.type !== 'cond' && n.type !== 'state'))
}

/**
 * Partes del episodio para el libro «Saltar a…»: cada narración que abre
 * un momento nuevo («13:00 · Cocina», «Acto 3 · …»).
 */
export async function loadParts(ep, protagonistId, current = null) {
  const parts = []
  for (const { id, scene } of await scenesOf(ep, protagonistId, current)) {
    for (const n of scene.nodes) {
      if (n.type !== 'narration' || typeof n.text !== 'string') continue
      const line = n.text.split('\n')[0]
      const m = TIME_RE.exec(line) ?? ACT_RE.exec(line)
      if (m) parts.push({ scene: id, node: n.id, title: m[1] })
      // Episodio final: cada escena abre con su cartel, lleve hora o no («Semanas después · …»)
      else if (/^ep[fi]_/.test(id) && /^scene_/.test(n.id)) parts.push({ scene: id, node: n.id, title: line.split(' · ').pop() })
    }
    // Si la escena no abre con un momento titulado, su comienzo cuenta como parte
    const first = scene.nodes[0]
    if (first && !parts.some((p) => p.scene === id)) parts.push({ scene: id, node: first.id, title: scene.title ?? 'Inicio' })
  }
  return parts
}

import { loadScene } from './sceneLoader'
import { EPISODES } from '../constants/episodes'

const TIME_RE = /^(?:[A-ZÁÉÍÓÚ][^\s,]*(?:,| ·) )?\d{1,2}:\d\d · (.+)$/
const ACT_RE = /^Acto \d+ · «?(.+?)»?$/

/** Escenas de un episodio en esa ruta, en orden (siguiendo nextScene). */
async function scenesOf(ep, protagonistId) {
  const list = []
  let id = EPISODES[ep]?.firstScene?.[protagonistId]
  while (id && list.length < 40) {
    const scene = await loadScene(id)
    list.push({ id, scene })
    id = scene.nodes.find((n) => n.nextScene)?.nextScene
  }
  return list
}

/**
 * Partes del episodio para el libro «Saltar a…»: cada narración que abre
 * un momento nuevo («13:00 · Cocina», «Acto 3 · …»).
 */
export async function loadParts(ep, protagonistId) {
  const parts = []
  for (const { id, scene } of await scenesOf(ep, protagonistId)) {
    for (const n of scene.nodes) {
      if (n.type !== 'narration' || typeof n.text !== 'string') continue
      const line = n.text.split('\n')[0]
      const m = TIME_RE.exec(line) ?? ACT_RE.exec(line)
      if (m) parts.push({ scene: id, node: n.id, title: m[1] })
    }
    // Si la escena no abre con un momento titulado, su comienzo cuenta como parte
    const first = scene.nodes[0]
    if (first && !parts.some((p) => p.scene === id)) parts.push({ scene: id, node: first.id, title: scene.title ?? 'Inicio' })
  }
  return parts
}

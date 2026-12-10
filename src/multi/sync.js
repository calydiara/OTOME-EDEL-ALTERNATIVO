/** Puntos en los que las dos jugadoras se esperan: nodos de decisión equivalentes en cada ruta. */
import { loadScene } from '../utils/sceneLoader'

const POINTS = {
  soledad: ['s2_16', 's5_25', 's6_11', 's13_14', 's14_10', 's15_05', 's18_10'],
  ayla: ['s2_16', 's5_21', 's6_11', 's12_19', 's13_15', 's14_05', 's17_26'],
}
const EP4 = { soledad: 'sol_ep4_especial', ayla: 'ayla_ep4_especial' }
const D29 = { soledad: 'sol_29n', ayla: 'ayla_29n' }
// «Intentando volver a la normalidad»: once decisiones en cada ruta, emparejadas por número
const VN = { soledad: 'sol_vn_especial', ayla: 'ayla_vn_especial' }
const VN_PREFIX = { soledad: 'sar_vn', ayla: 'isa_vn' }

/** Número de punto (1, 2, 3…) de una decisión, o 0 si no se espera en ella. */
export function pointOf(pid, sceneId, nodeId) {
  if (sceneId === EP4[pid]) return POINTS[pid].indexOf(nodeId) + 1
  if (sceneId === D29[pid]) return Number(nodeId.match(/_d(\d+)$/)?.[1] ?? 0)
  if (sceneId === VN[pid]) return nodeId.startsWith(`${VN_PREFIX[pid]}_d`) ? Number(nodeId.match(/_d(\d+)$/)?.[1] ?? 0) : 0
  return 0
}

/** Texto de la opción que ha elegido la otra (se busca en su guion, no viaja por la red). */
export async function partnerLabel(pid, sceneId, point, index) {
  if (sceneId === VN.soledad || sceneId === VN.ayla) {
    const scene = await loadScene(VN[pid])
    const node = scene.nodes.find((n) => n.id === `${VN_PREFIX[pid]}_d${String(point).padStart(2, '0')}`)
    return node?.choices?.[index] ? { question: node.text ?? '', label: node.choices[index].label } : null
  }
  const ep4 = sceneId === EP4.soledad || sceneId === EP4.ayla
  const scene = await loadScene(ep4 ? EP4[pid] : D29[pid])
  const id = ep4 ? POINTS[pid][point - 1] : `${D29[pid]}_d${String(point).padStart(2, '0')}`
  const node = scene.nodes.find((n) => n.id === id)
  return node?.choices?.[index] ? { question: node.text ?? '', label: node.choices[index].label } : null
}

/**
 * Saltos a una decisión clave desde el menú lateral.
 *
 * Al saltar a mitad de una escena hay que reconstruir lo que el jugador
 * habría visto hasta ese punto: fondo, retrato alternativo, cambios de
 * look, expresiones… Se toma el camino más corto desde el primer nodo hasta
 * el destino y se aplican, en orden, los campos de estado de cada nodo.
 */

function successors(node) {
  if (node.type === 'choice') return (node.choices ?? []).map((c) => c.next).filter(Boolean)
  if (node.type === 'check') return [node.next, node.else].filter(Boolean)
  if (node.type === 'protagonistBranch') return Object.values(node.branches ?? {})
  // Episodio final: condiciones, esperas a la otra jugadora, ramas
  return [node.next, node.else, ...(node.cases ?? []).map((c) => c.next), ...Object.values(node.branches ?? {})].filter(Boolean)
}

/** Ids de los nodos del camino más corto start → target (sin incluir el destino). */
function shortestPath(scene, targetId) {
  const byId = new Map(scene.nodes.map((n) => [n.id, n]))
  const startId = scene.nodes[0]?.id
  if (!startId || !byId.has(targetId)) return []

  const prev = new Map([[startId, null]])
  const queue = [startId]
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i]
    if (id === targetId) break
    const node = byId.get(id)
    if (!node) continue
    for (const nx of successors(node)) {
      if (byId.has(nx) && !prev.has(nx)) {
        prev.set(nx, id)
        queue.push(nx)
      }
    }
  }
  if (!prev.has(targetId)) return []

  const path = []
  for (let id = prev.get(targetId); id; id = prev.get(id)) path.push(id)
  return path.reverse()
}

/**
 * Estado visual al llegar al nodo `targetId`:
 * { background, portrait, protagonistExpression, looks, expressions }
 */
export function resolveJumpState(scene, targetId) {
  const byId = new Map(scene.nodes.map((n) => [n.id, n]))
  const state = {
    background: scene.background ?? null,
    portrait: null,
    protagonistExpression: 'neutral',
    looks: {},
    expressions: {},
  }

  for (const id of shortestPath(scene, targetId)) {
    const n = byId.get(id)
    if (!n) continue
    if (n.background) state.background = n.background
    if (n.portrait !== undefined) state.portrait = n.portrait === 'default' ? null : n.portrait
    if (n.protagonistExpression !== undefined) state.protagonistExpression = n.protagonistExpression
    if (n.lookChanges) Object.assign(state.looks, n.lookChanges)
    if (n.expression !== undefined) {
      const who = n.activeCharacter ?? n.character
      if (who) state.expressions[who] = n.expression
    }
  }
  return state
}

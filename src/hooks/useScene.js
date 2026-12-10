import { useState, useEffect, useCallback, useRef } from 'react'
import { useGameStore } from '../store/gameStore'
import { loadScene, findNode } from '../utils/sceneLoader'
import { resolveJumpState } from '../utils/sceneJump'
import { resolveRoute, resolveVariant, runSetup, scoringEffects, tokenValues } from '../utils/routeResolvers'
import { NPC_CHARACTERS, PROTAGONISTS } from '../constants/characters'
import { PREFIX, anchorOf, evalExpr, loadState, mergePartner, resolveKey, saveState } from '../multi/final'

/** Nombre corto de un personaje para los textos con marcadores ({llamante}…). */
const SHORT_NAME = { xavier: 'Xavier' }
export function characterName(id) {
  if (!id) return null
  return SHORT_NAME[id] ?? NPC_CHARACTERS.find((c) => c.id === id)?.name
    ?? PROTAGONISTS.find((p) => p.id === id)?.name.split(' ')[0] ?? id
}

/**
 * Prepara un nodo para mostrarlo con los flags de la partida:
 *   {{clave}}     → valor del flag (p. ej. {{teorico_aciertos}} → 31)
 *   {llamante}…   → nombre de quien ocupa ese papel (especial 29N)
 *   characterRole / activeRole → personaje que ocupa ese papel
 *   variants      → texto según el partido que lidera
 */
function fillFlags(node) {
  if (!node) return node
  const flags = useGameStore.getState().runFlags
  // Episodio final: el personaje que habla sale de un flag (el lazo de la escena)
  if (node.characterFlag) node = { ...node, character: flags[node.characterFlag] ?? null }
  if (node.variants) node = { ...node, text: resolveVariant(node, flags) }
  if (node.characterRole || node.activeRole) {
    node = { ...node }
    if (node.characterRole) {
      node.character = flags[`role_${node.characterRole}`] ?? null
      if (SHORT_NAME[node.character]) node.speakerName = SHORT_NAME[node.character]
    }
    if (node.activeRole) node.activeCharacter = flags[`role_${node.activeRole}`] ?? null
  }
  const hasTokens = (s) => typeof s === 'string' && /\{\w+\}/.test(s)
  if (!hasTokens(node.text) && !node.choices?.some((c) => hasTokens(c.label))) return node
  const tv = tokenValues(flags, characterName)
  const fill = (s) => (typeof s === 'string'
    ? s.replace(/\{\{(\w+)\}\}/g, (_, k) => String(flags[k] ?? 0)).replace(/\{(\w+)\}/g, (m, k) => tv[k] ?? m)
    : s)
  return {
    ...node,
    text: fill(node.text),
    ...(node.choices ? { choices: node.choices.map((c) => ({ ...c, label: fill(c.label) })) } : {}),
  }
}

/** Cambios de afinidad (af_<id>, o sol_af_<id> / ayl_af_<id> en el final) que hay en un objeto de flags sumados. */
function affinityDeltas(increment = {}) {
  const d = {}
  const mine = { soledad: 'sol_af_', ayla: 'ayl_af_' }[useGameStore.getState().protagonistId]
  for (const [k, v] of Object.entries(increment)) {
    if (k.startsWith('af_')) d[k.slice(3)] = v
    else if (mine && k.startsWith(mine)) d[k.slice(mine.length)] = v
  }
  return d
}

/** Sumas de un `increment` (claves con plantilla {@anc} incluidas) sobre los flags actuales. */
function sumIncrement(increment) {
  const flags = useGameStore.getState().runFlags
  const sums = {}
  const applied = {}
  for (const [raw, d] of Object.entries(increment)) {
    const k = resolveKey(raw, flags)
    if (!k) continue
    sums[k] = (flags[k] ?? 0) + d
    applied[k] = d
  }
  return { sums, applied }
}

/** Valores calculados de un nodo/opción `expr` ({ clave: expresión }) con los flags actuales. */
function exprValues(expr) {
  const flags = useGameStore.getState().runFlags
  const out = {}
  for (const [k, e] of Object.entries(expr)) {
    const v = evalExpr(e, flags)
    out[k] = v === undefined ? null : v
  }
  return out
}

/** Nodos sin pantalla del episodio final (cond, set, state). Devuelve el siguiente id o undefined. */
function runFinalNode(node, protagonistId) {
  const g = useGameStore.getState()
  if (node.type === 'cond') {
    const hit = (node.cases ?? []).find((c) => evalExpr(c.if, g.runFlags))
    return hit ? hit.next : node.else
  }
  if (node.type === 'set') {
    if (node.set) g.setRunFlags(node.set)
    if (node.increment) g.setRunFlags(sumIncrement(node.increment).sums)
    if (node.expr) g.setRunFlags(exprValues(node.expr))
    return node.next
  }
  if (node.type === 'state') {
    // La versión individual guarda aparte de la multijugador (slot «ind»)
    const slot = node.slot ? `${protagonistId}:${node.slot}` : protagonistId
    if (node.op === 'save') saveState(slot, g.runFlags)
    else if (node.op === 'ending') {
      // Galería de finales: final + ancla de la protagonista («bueno:luna», «malo:sin»)
      const p = PREFIX[protagonistId]
      g.markEnding(`${node.final}:${anchorOf(g.runFlags, p) ?? 'sin'}`)
    } else {
      const saved = node.op === 'load' ? loadState(slot) : null
      useGameStore.setState({ runFlags: saved ? { ...saved, _nosave: false } : { ...(node.defaults ?? {}), _nosave: node.op === 'load' } })
      mergePartner()
    }
    return node.next
  }
  return undefined
}
const FINAL_TYPES = new Set(['cond', 'set', 'state', 'goto'])

/** Desde un nodo, pasa los nodos sin pantalla del final. Devuelve el nodo a mostrar, o null si cambia de escena. */
function settleFinal(scene, node, protagonistId) {
  let guard = 0
  while (node && FINAL_TYPES.has(node.type) && guard++ < 200) {
    if (node.type === 'goto') {
      const g = useGameStore.getState()
      if (node.node) g.setPendingNode(node.node)
      g.setScene(node.scene)
      return null
    }
    node = findNode(scene, runFinalNode(node, protagonistId))
  }
  return node
}

export function useScene(sceneId) {
  const [scene, setScene] = useState(null)
  const [currentNode, setCurrentNode] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const setBackground            = useGameStore((s) => s.setBackground)
  const setActiveCharacter       = useGameStore((s) => s.setActiveCharacter)
  const changeAffinity           = useGameStore((s) => s.changeAffinity)
  const setCharacterLook         = useGameStore((s) => s.setCharacterLook)
  const setCharacterExpression   = useGameStore((s) => s.setCharacterExpression)
  const setProtagonistExpression = useGameStore((s) => s.setProtagonistExpression)
  const markSceneVisited         = useGameStore((s) => s.markSceneVisited)
  const markNpcEncountered       = useGameStore((s) => s.markNpcEncountered)
  const setSceneId               = useGameStore((s) => s.setScene)
  const protagonistId            = useGameStore((s) => s.protagonistId)
  const unlockImage              = useGameStore((s) => s.unlockImage)
  const setImageReveal           = useGameStore((s) => s.setImageReveal)
  const setScreen                = useGameStore((s) => s.setScreen)
  const setPhoneCallActive       = useGameStore((s) => s.setPhoneCallActive)
  const setRingtonePlayed        = useGameStore((s) => s.setRingtonePlayed)
  const setChatActive            = useGameStore((s) => s.setChatActive)
  const setCallFrozenExpression  = useGameStore((s) => s.setCallFrozenExpression)
  const setPortraitOverride      = useGameStore((s) => s.setPortraitOverride)
  const setRunFlags              = useGameStore((s) => s.setRunFlags)
  const resetRunFlags            = useGameStore((s) => s.resetRunFlags)
  const triggerGlitch            = useGameStore((s) => s.triggerGlitch)
  const setSpriteOpacity         = useGameStore((s) => s.setSpriteOpacity)
  const clearImageReveal         = useGameStore((s) => s.clearImageReveal)
  const clearPendingNode         = useGameStore((s) => s.clearPendingNode)
  const setPendingNode           = useGameStore((s) => s.setPendingNode)
  const setLovePulse             = useGameStore((s) => s.setLovePulse)
  // Nodos con efecto fijo al mostrarse (increment) ya aplicados en esta escena
  const appliedRef = useRef(new Set())

  // Salto a mitad de escena (decisiones clave del menú): restaura el estado
  // visual que el jugador habría tenido al llegar a ese nodo.
  function applyJumpState(sceneData, nodeId) {
    const st = resolveJumpState(sceneData, nodeId)
    setBackground(st.background)
    setPortraitOverride(st.portrait)
    setProtagonistExpression(st.protagonistExpression)
    for (const [charId, look] of Object.entries(st.looks)) setCharacterLook(charId, look)
    for (const [charId, expr] of Object.entries(st.expressions)) setCharacterExpression(charId, expr)
    setSpriteOpacity(1)
    setPhoneCallActive(false)
    setRingtonePlayed(false)
    setChatActive(false)
    setCallFrozenExpression(null)
    clearImageReveal()
  }

  useEffect(() => {
    if (!sceneId) return
    setLoading(true)
    setError(null)

    let live = true
    loadScene(sceneId)
      .then((data) => {
        if (!live) return   // otra carga la ha sustituido (no se gasta el salto pendiente)
        setScene(data)
        markSceneVisited(sceneId)
        setPhoneCallActive(false)
        setRingtonePlayed(false)
        setChatActive(false)
        setCallFrozenExpression(null)
        // Los episodios especiales empiezan sin flags ni retrato alternativo
        if (data.resetFlags) resetRunFlags()

        // ¿Se llega aquí desde una decisión clave del menú?
        const pendingId = useGameStore.getState().pendingNodeId
        const startNode = pendingId ? findNode(data, pendingId) : null
        if (pendingId) clearPendingNode()
        if (startNode) {
          applyJumpState(data, pendingId)
          setCurrentNode(fillFlags(settleFinal(data, startNode, useGameStore.getState().protagonistId)))
        } else {
          setBackground(data.background ?? null)
          const first = settleFinal(data, data.nodes[0] ?? null, useGameStore.getState().protagonistId)
          if (first === null && data.nodes[0]) return   // cambia de escena
          setCurrentNode(fillFlags(first))
        }
        setLoading(false)
      })
      .catch((err) => {
        if (!live) return
        console.error(`[useScene] Error cargando escena "${sceneId}":`, err)
        setError(err)
        setLoading(false)
      })
    return () => { live = false }
  }, [sceneId])

  useEffect(() => {
    // Por dónde va la partida (para volver a la misma frase si se recarga en una sala)
    useGameStore.setState({ currentNodeId: currentNode?.id ?? null })
    const spriteChar   = currentNode?.activeCharacter ?? null
    const dialogueChar = currentNode?.character ?? null
    // hideSprite: el personaje habla (nombre y bocadillo normales) pero su
    // sprite no se muestra todavía (voz sin cuerpo en pantalla, p. ej. Frey
    // hablando a través de la grieta antes de aparecer).
    setActiveCharacter(currentNode?.hideSprite ? null : (spriteChar ?? dialogueChar ?? null))

    if (spriteChar)   markNpcEncountered(spriteChar)
    if (dialogueChar) markNpcEncountered(dialogueChar)

    if (currentNode?.background) setBackground(currentNode.background)
    if (currentNode?.unlockImage) {
      unlockImage(currentNode.unlockImage)
      setImageReveal(currentNode.unlockImage)
    }
    // Imagen que se muestra sin desbloquear (p. ej. «No has conseguido la imagen»)
    if (currentNode?.revealImage) setImageReveal(currentNode.revealImage)
    if (currentNode?.lookChanges) {
      for (const [charId, look] of Object.entries(currentNode.lookChanges)) {
        setCharacterLook(charId, look)
      }
    }

    // Expresión manual de NPC (sobreescribe la afinidad en este nodo)
    if (currentNode?.expression !== undefined) {
      const targetChar = currentNode.activeCharacter ?? currentNode.character
      if (targetChar) setCharacterExpression(targetChar, currentNode.expression)
    }

    // Retrato alternativo de la protagonista ('isa', 'sara'…; 'default' lo quita)
    if (currentNode?.portrait !== undefined) {
      setPortraitOverride(currentNode.portrait === 'default' ? null : currentNode.portrait)
    }
    // Glitch visual de pantalla (cambio de sprite o de retrato)
    if (currentNode?.glitch) triggerGlitch()
    // Efecto fijo al mostrarse el nodo (p. ej. la afinidad del «calladita»), una sola vez
    if (currentNode?.increment && currentNode.type !== 'choice' && !appliedRef.current.has(currentNode.id)) {
      appliedRef.current.add(currentNode.id)
      const { sums, applied } = sumIncrement(currentNode.increment)
      setRunFlags(sums)
      setLovePulse(affinityDeltas(applied))
    }
    // Cameos que han salido (el resumen final solo enseña los que has visto)
    for (const id of [currentNode?.character, currentNode?.activeCharacter]) {
      if (typeof id === 'string' && id.startsWith('cdm_')) setRunFlags({ [`met_${id}`]: true })
    }
    // Aparición suave: sprite semitransparente (p. ej. 0.5) mientras dura el nodo
    setSpriteOpacity(currentNode?.spriteOpacity ?? 1)

    // Emoción de la protagonista (cara en burbujas de llamada/chat)
    if (currentNode?.protagonistExpression !== undefined) {
      setProtagonistExpression(currentNode.protagonistExpression)
    }

    // Llamada / chat en curso: un nodo "phone" o "chat" los activa; los
    // propios diálogos/pensamientos de la protagonista los mantienen;
    // cualquier otro tipo (narración, elección) los da por terminados.
    const state = useGameStore.getState()
    const wasPhoneActive = state.phoneCallActive
    const wasChatActive = state.chatActive
    let nextPhoneActive = wasPhoneActive
    let nextChatActive = wasChatActive

    if (currentNode?.type === 'phone') {
      nextPhoneActive = true
      nextChatActive = false
    } else if (currentNode?.type === 'chat') {
      nextChatActive = true
      nextPhoneActive = false
    } else if (currentNode?.type !== 'dialogue' && currentNode?.type !== 'thought' && !currentNode?.keepCall) {
      // keepCall: una decisión en mitad de una llamada no la cuelga
      nextPhoneActive = false
      nextChatActive = false
    }

    if (nextPhoneActive && !wasPhoneActive) {
      setRingtonePlayed(false)
      setCallFrozenExpression(useGameStore.getState().protagonistExpression)
    }

    setPhoneCallActive(nextPhoneActive)
    setChatActive(nextChatActive)
  }, [currentNode])

  const advanceTo = useCallback(
    (nodeId) => {
      if (!scene) return
      if (nodeId === null) {
        if (currentNode?.endEpisode) { setScreen('episodeEnd'); return }
        if (currentNode?.nextScene) setSceneId(currentNode.nextScene)
        return
      }
      let next = findNode(scene, nodeId)
      if (!next) return

      // Nodo "check": decide el camino según los flags de las decisiones
      // { type: 'check', conditions: { decisionId: 'A', … }, next: ok, else: ko }
      // Nodo "route": elige rama con una regla (partido que lidera, afinidad…)
      // { type: 'route', by: 'leader' | 'tier' | 'caller' | 'other', branches: { clave: nodo } }
      // Nodo "setup": calcula quién ocupa un papel (llamante, mesa electoral…) y sigue
      let guard = 0
      while (next && (next.type === 'check' || next.type === 'route' || next.type === 'setup' || FINAL_TYPES.has(next.type)) && guard++ < 200) {
        const flags = useGameStore.getState().runFlags
        if (next.type === 'goto') {
          // Cambio de escena (capítulo 3: el final que toca, o el salto del bueno al neutro)
          if (next.node) setPendingNode(next.node)
          setSceneId(next.scene)
          return
        }
        if (FINAL_TYPES.has(next.type)) {
          next = findNode(scene, runFinalNode(next, protagonistId))
          continue
        }
        if (next.type === 'setup') {
          const present = (next.present ?? []).map((p) => (p.startsWith('role:') ? flags[`role_${p.slice(5)}`] : p))
          setRunFlags(runSetup(next.setup, flags, scene.engine, { present, deltas: useGameStore.getState().lovePulse?.deltas }))
          next = findNode(scene, next.next)
          continue
        }
        if (next.type === 'route') {
          const key = resolveRoute(next, flags)
          const target = next.branches?.[key] ?? next.else ?? Object.values(next.branches ?? {})[0]
          next = findNode(scene, target)
          continue
        }
        // conditions: igualdad exacta · atLeast: contador >= valor
        const ok =
          Object.entries(next.conditions ?? {}).every(([k, v]) => flags[k] === v) &&
          Object.entries(next.atLeast ?? {}).every(([k, v]) => (flags[k] ?? 0) >= v)
        next = findNode(scene, ok ? next.next : next.else)
      }
      if (!next) return

      if (next.type === 'protagonistBranch') {
        const branchId = next.branches?.[protagonistId]
        if (branchId) {
          const branch = findNode(scene, branchId)
          if (branch) setCurrentNode(fillFlags(branch))
        }
        return
      }

      setCurrentNode(fillFlags(next))
    },
    [scene, currentNode, setSceneId, protagonistId, setRunFlags, setPendingNode],
  )

  const makeChoice = useCallback(
    (choice) => {
      if (choice.set) setRunFlags(choice.set)
      // increment: suma a contadores de la partida (p. ej. aciertos de un test)
      if (choice.increment) {
        const { sums, applied } = sumIncrement(choice.increment)
        setRunFlags(sums)
        const d = affinityDeltas(applied)
        if (Object.keys(d).length) setLovePulse(d)
      }
      // expr: valores calculados (episodio final: el ancla aguanta o no)
      if (choice.expr) setRunFlags(exprValues(choice.expr))
      // party: respuesta que puntúa (especial 29N): +2 al partido y afinidad con todos
      if (choice.party && currentNode?.scoring) {
        const flags = useGameStore.getState().runFlags
        const present = (currentNode.present ?? []).map((p) => (p.startsWith('role:') ? flags[`role_${p.slice(5)}`] : p))
        const { up, deltas } = scoringEffects(flags, {
          party: choice.party, dnum: currentNode.dnum, present,
          cena: !!currentNode.cena, comida: !!currentNode.comida,
        })
        setRunFlags(up)
        setLovePulse(deltas)
      }
      if (choice.affinityChanges) {
        for (const [charId, delta] of Object.entries(choice.affinityChanges)) {
          changeAffinity(charId, delta)
        }
      }
      if (choice.next) advanceTo(choice.next)
      else advanceTo(null)
    },
    [changeAffinity, advanceTo, setRunFlags, setLovePulse, currentNode],
  )

  /** Salta a un nodo de la escena ya cargada (decisión clave del menú). */
  const jumpToNode = useCallback(
    (nodeId) => {
      if (!scene) return
      const node = findNode(scene, nodeId)
      if (!node) return
      appliedRef.current.clear()
      applyJumpState(scene, nodeId)
      setCurrentNode(node)
    },
    [scene],
  )

  return { scene, currentNode, loading, error, advanceTo, makeChoice, jumpToNode }
}

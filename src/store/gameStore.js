import { create } from 'zustand'
import { AFFINITY_DEFAULT, AFFINITY_MIN, AFFINITY_MAX } from '../constants/affinity'
import { NPC_CHARACTERS, isNpcPov } from '../constants/characters'
import { shownAffinity } from '../utils/routeResolvers'
import { EPISODES } from '../constants/episodes'

// ── Cuenta única local, sin backend ni pantalla de login ──────
// (el acceso al juego lo protege el sitio con HTTP Basic Auth)
const LOCAL_USERNAME = 'jugadora'
const SAVE_KEY = 'edelalt:save'

function readSave() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
  } catch {
    return null
  }
}

function writeSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save))
  } catch {
    // almacenamiento no disponible (modo privado, cuota llena, etc.) — se ignora
  }
}

const buildAffinityMap = () =>
  Object.fromEntries(NPC_CHARACTERS.map((c) => [c.id, AFFINITY_DEFAULT]))

/** Affinities and encounteredNPCs are stored per protagonist route */
const buildRouteAffinities = () => ({
  soledad: buildAffinityMap(),
  ayla:    buildAffinityMap(),
  maven:   buildAffinityMap(),
})

const buildRouteEncountered = () => ({ soledad: [], ayla: [], maven: [] })

/** Episodios completados / imágenes desbloqueadas / veces jugado — por ruta */
const buildRouteEpisodes = () => ({ soledad: [], ayla: [], maven: [] })
const buildRoutePlayCounts = () => ({ soledad: {}, ayla: {}, maven: {} })

/** Migrate old flat-map saves to per-protagonist structure */
const migrateAffinities = (raw) => {
  if (!raw) return buildRouteAffinities()
  // Already per-protagonist (has 'soledad' key)
  if (raw.soledad !== undefined) return {
    soledad: { ...buildAffinityMap(), ...raw.soledad },
    ayla:    { ...buildAffinityMap(), ...raw.ayla    },
    maven:   { ...buildAffinityMap(), ...raw.maven   },
  }
  // Old flat format — discard (development stage)
  return buildRouteAffinities()
}

const migrateEncountered = (raw) => {
  if (!raw) return buildRouteEncountered()
  if (raw.soledad !== undefined) return { soledad: raw.soledad ?? [], ayla: raw.ayla ?? [], maven: raw.maven ?? [] }
  return buildRouteEncountered()
}

/** Migrate old flat-array saves (completedEpisodes/unlockedImages) to per-route structure */
const migrateEpisodeList = (raw) => {
  if (!raw) return buildRouteEpisodes()
  if (raw.soledad !== undefined) return { soledad: raw.soledad ?? [], ayla: raw.ayla ?? [], maven: raw.maven ?? [] }
  // Old flat format — discard (development stage)
  return buildRouteEpisodes()
}

const migratePlayCounts = (raw) => {
  if (!raw) return buildRoutePlayCounts()
  if (raw.soledad !== undefined) return { soledad: raw.soledad ?? {}, ayla: raw.ayla ?? {}, maven: raw.maven ?? {} }
  return buildRoutePlayCounts()
}

export const useGameStore = create((set, get) => ({
  // ── Sesión de usuario (cuenta única fija, guardado en localStorage) ─
  userId: null,
  userName: null,
  authLoading: true,          // true mientras se comprueba si ya hay sesión activa
  completedEpisodes: buildRouteEpisodes(),
  episodePlayCounts: buildRoutePlayCounts(),

  /** Aplica un guardado local al estado. */
  _hydrateFromSave: (save) => {
    set({
      userId: 'local',
      userName: LOCAL_USERNAME,
      completedEpisodes: migrateEpisodeList(save?.completedEpisodes),
      unlockedImages:    migrateEpisodeList(save?.unlockedImages),
      seenEndings:       migrateEpisodeList(save?.seenEndings),
      episodePlayCounts: migratePlayCounts(save?.episodePlayCounts),
      affinities:      migrateAffinities(save?.affinities),
      encounteredNPCs: migrateEncountered(save?.encounteredNPCs),
    })
  },

  /** Al arrancar se carga el progreso guardado y se muestra la portada (lobby). */
  initSession: () => {
    get()._hydrateFromSave(readSave())
    set({ authLoading: false, currentScreen: 'lobby' })
  },

  completeEpisode: (epNum) => {
    const state = get()
    const pid = state.protagonistId
    if (!pid) return
    // Los POV de NPC (pruebas) no cuentan como episodio completado ni se guardan
    if (isNpcPov(pid)) return
    const routeList = state.completedEpisodes[pid] ?? []
    const updatedList = routeList.includes(epNum) ? routeList : [...routeList, epNum]
    const routeCounts = state.episodePlayCounts[pid] ?? {}
    const updatedCounts = { ...routeCounts, [epNum]: (routeCounts[epNum] ?? 0) + 1 }
    set({
      completedEpisodes: { ...state.completedEpisodes, [pid]: updatedList },
      episodePlayCounts: { ...state.episodePlayCounts, [pid]: updatedCounts },
      affinityBackup: null,
      affinityFrozen: false,
    })
    get().saveProgress()
  },

  /** Guarda la afinidad final de un especial con lovómetro (se ve en Personajes). */
  keepSpecialAffinity: (cast) => {
    const { protagonistId: pid, runFlags } = get()
    if (!pid) return
    const values = Object.fromEntries(cast.map((id) => [id, shownAffinity(runFlags[`af_${id}`])]))
    set((st) => ({ affinities: { ...st.affinities, [pid]: { ...st.affinities[pid], ...values } } }))
    get().saveProgress()
  },

  saveProgress: () => {
    const state = get()
    if (!state.userId) return
    writeSave({
      completedEpisodes: state.completedEpisodes,
      episodePlayCounts: state.episodePlayCounts,
      unlockedImages: state.unlockedImages,
      seenEndings: state.seenEndings,
      affinities: state.affinities,
      encounteredNPCs: state.encounteredNPCs,
    })
  },

  // ── Modalidad ───────────────────────────────────────────────
  // 'solo' | 'multi'. La sala multijugador vive en src/multi/room.js
  gameMode: 'solo',
  setGameMode: (mode) => set({ gameMode: mode }),

  // ── Pantalla de juego agrandada (solo escritorio) ───────────
  // La escena ocupa toda la ventana (y, si el navegador deja, pantalla completa)
  expanded: false,
  setExpanded: (on) => {
    set({ expanded: on })
    const d = typeof document !== 'undefined' ? document : null
    if (!d) return
    if (on && !d.fullscreenElement) d.documentElement.requestFullscreen?.().catch(() => {})
    if (!on && d.fullscreenElement) d.exitFullscreen?.().catch(() => {})
  },

  // ── Audio ───────────────────────────────────────────────────
  volume: 0.45,
  setVolume: (v) => set({ volume: Math.max(0, Math.min(1, v)) }),

  // ── Navegación ──────────────────────────────────────────────
  currentScreen: 'lobby',       // ver SCREENS en App.jsx
  // gameBehind: la partida sigue montada debajo mientras se miran Personajes,
  // Galería o Créditos, para volver a la misma frase
  gameBehind: false,
  runKey: 0,                    // cambia al empezar otra partida (remonta la pantalla de juego)
  newRun: () => set((s) => ({ runKey: s.runKey + 1 })),
  setScreen: (screen) => set((s) => ({
    currentScreen: screen,
    gameBehind: ['characters', 'gallery', 'credits'].includes(screen) && (s.gameBehind || s.currentScreen === 'game'),
  })),

  // ── Episodio seleccionado ───────────────────────────────────
  selectedEpisode: 4.5,
  setSelectedEpisode: (ep) => set({ selectedEpisode: ep }),

  // ── Protagonista ────────────────────────────────────────────
  protagonistId: null,           // 'soledad' | 'ayla'
  selectProtagonist: (id) => set({ protagonistId: id }),

  // ── Escena activa ───────────────────────────────────────────
  sceneId: null,                 // id del JSON de escena cargado
  nodeIndex: 0,                  // nodo actual dentro del árbol
  setScene: (sceneId) => set({ sceneId, nodeIndex: 0 }),
  setNodeIndex: (idx) => set({ nodeIndex: idx }),
  // Salto a una decisión clave en otra escena (menú lateral): al cargarse la
  // escena nueva se empieza en este nodo en vez de en el primero.
  currentNodeId: null,          // nodo en pantalla (para volver a él tras recargar en una sala)
  pendingNodeId: null,
  setPendingNode: (nodeId) => set({ pendingNodeId: nodeId }),
  clearPendingNode: () => set({ pendingNodeId: null }),

  // ── Personaje en pantalla ───────────────────────────────────
  activeCharacterId: null,       // qué NPC está visible ahora
  setActiveCharacter: (id) => set({ activeCharacterId: id }),

  // ── NPCs conocidos (por ruta/protagonista) ─────────────────
  encounteredNPCs: buildRouteEncountered(),
  markNpcEncountered: (id) => {
    if (!id) return
    const pid = get().protagonistId
    if (!pid || isNpcPov(pid)) return
    set((state) => {
      const current = state.encounteredNPCs[pid] ?? []
      if (current.includes(id)) return state
      return {
        encounteredNPCs: {
          ...state.encounteredNPCs,
          [pid]: [...current, id],
        },
      }
    })
  },

  // ── Fondo ───────────────────────────────────────────────────
  backgroundId: null,            // nombre del PNG en /assets/backgrounds/
  setBackground: (id) => set({ backgroundId: id }),

  // ── Afinidades (por ruta/protagonista) ─────────────────────
  // Estructura: { soledad: { ethan: 5, ... }, ayla: { ethan: 0, ... }, maven: {...} }
  affinities: buildRouteAffinities(),
  changeAffinity: (characterId, delta) => {
    const pid = get().protagonistId
    if (!pid) return
    // Repetición con saltos a decisiones clave: la afinidad queda congelada
    if (get().affinityFrozen) return
    set((state) => {
      const routeMap = state.affinities[pid] ?? {}
      return {
        affinities: {
          ...state.affinities,
          [pid]: {
            ...routeMap,
            [characterId]: Math.min(
              AFFINITY_MAX,
              Math.max(AFFINITY_MIN, (routeMap[characterId] ?? AFFINITY_DEFAULT) + delta),
            ),
          },
        },
      }
    })
    get().saveProgress()
  },
  getAffinity: (characterId) => {
    const { protagonistId, affinities } = get()
    return affinities[protagonistId]?.[characterId] ?? AFFINITY_DEFAULT
  },

  /**
   * Al volver a jugar un episodio, resetea a 0 la afinidad de todos los personajes de esa ruta.
   * Los episodios especiales no dan afinidad, así que rejugarlos no la toca.
   * Se guarda una copia de la afinidad previa por si luego se salta a una
   * decisión clave desde el menú (ver freezeAffinityToBackup).
   */
  affinityBackup: null,          // { pid, values } — afinidad de la ruta antes de rejugar
  affinityFrozen: false,
  resetRouteAffinity: (epNum) => {
    if (EPISODES[epNum]?.special) return
    const pid = get().protagonistId
    if (!pid) return
    set((state) => ({
      affinityBackup: { pid, values: state.affinities[pid] },
      affinityFrozen: false,
      affinities: { ...state.affinities, [pid]: buildAffinityMap() },
    }))
    get().saveProgress()
  },

  /**
   * Salto a una decisión clave en una repetición: se recupera la afinidad que
   * había antes de rejugar y se congela hasta salir de la partida, para que
   * saltarse el episodio no la vacíe ni la altere.
   */
  freezeAffinityToBackup: () => {
    const { affinityBackup, protagonistId } = get()
    if (!affinityBackup || affinityBackup.pid !== protagonistId) return
    set((state) => ({
      affinityFrozen: true,
      affinities: { ...state.affinities, [protagonistId]: affinityBackup.values },
    }))
    get().saveProgress()
  },

  /** Al salir de la partida se olvida la copia y se descongela la afinidad. */
  endReplay: () => set({ affinityBackup: null, affinityFrozen: false }),

  // ── Looks de personaje (cambian según el arco) ─────────────
  // El look 'arc1' es el predeterminado para todos
  characterLooks: {},
  setCharacterLook: (characterId, look) =>
    set((state) => ({
      characterLooks: { ...state.characterLooks, [characterId]: look },
    })),
  getCharacterLook: (characterId) => get().characterLooks[characterId] ?? 'arc1',
  resetCharacterLooks: () => set({ characterLooks: {} }),

  // ── Expresión manual de NPC (sobreescribe la de afinidad) ──
  // Se establece por nodo; null = usar la de afinidad
  characterExpressions: {},
  setCharacterExpression: (characterId, expression) =>
    set((state) => ({
      characterExpressions: { ...state.characterExpressions, [characterId]: expression },
    })),

  // ── Expresión de la protagonista (para burbujas y reacciones) ─
  protagonistExpression: 'neutral',
  setProtagonistExpression: (expression) => set({ protagonistExpression: expression }),

  // ── Episodios especiales: retrato alternativo de la protagonista
  // (p. ej. 'isa'), flags de decisiones de la partida en curso y glitch ──
  portraitOverride: null,
  setPortraitOverride: (id) => set({ portraitOverride: id }),
  runFlags: {},
  setRunFlags: (flags) => set((state) => ({ runFlags: { ...state.runFlags, ...flags } })),
  resetRunFlags: () => set({ runFlags: {}, portraitOverride: null, spriteOpacity: 1, lovePulse: null }),
  // Lovómetro (especial 29N): últimos cambios de afinidad, para animarlos
  lovePulse: null,
  setLovePulse: (deltas) => set((state) => ({ lovePulse: { deltas, tick: (state.lovePulse?.tick ?? 0) + 1 } })),
  // Opacidad del sprite en pantalla (1 normal; 0.5 en la «aparición suave»
  // de Soledad/Ayla en las escenas finales del especial)
  spriteOpacity: 1,
  setSpriteOpacity: (value) => set({ spriteOpacity: value }),
  glitchTick: 0,
  triggerGlitch: () => set((state) => ({ glitchTick: state.glitchTick + 1 })),

  // ── Historial de escenas visitadas ─────────────────────────
  visitedScenes: [],
  markSceneVisited: (sceneId) =>
    set((state) => ({
      visitedScenes: state.visitedScenes.includes(sceneId)
        ? state.visitedScenes
        : [...state.visitedScenes, sceneId],
    })),

  // ── Galería de imágenes desbloqueadas (por ruta) ────────────
  unlockedImages: buildRouteEpisodes(),
  unlockImage: (imageId) => {
    const pid = get().protagonistId
    if (!pid) return
    set((state) => {
      const routeList = state.unlockedImages[pid] ?? []
      if (routeList.includes(imageId)) return state
      return { unlockedImages: { ...state.unlockedImages, [pid]: [...routeList, imageId] } }
    })
    get().saveProgress()
  },

  // ── Finales vistos del episodio final (por ruta: «bueno:luna», «malo:sin»…) ──
  seenEndings: buildRouteEpisodes(),
  markEnding: (key) => {
    const pid = get().protagonistId
    if (!pid) return
    set((state) => {
      const list = state.seenEndings[pid] ?? []
      if (list.includes(key)) return state
      return { seenEndings: { ...state.seenEndings, [pid]: [...list, key] } }
    })
    get().saveProgress()
  },

  // ── Imagen recién desbloqueada (muestra popup en juego) ─────
  imageReveal: null,
  setImageReveal: (imageId) => set({ imageReveal: imageId }),
  clearImageReveal: () => set({ imageReveal: null }),

  // ── Última elección tomada (para HUD, no se persiste) ───────
  lastChoice: null,
  setLastChoice: (choice) => set({ lastChoice: choice }),

  // ── Llamada telefónica en curso (persiste durante las réplicas
  // propias de la protagonista entre nodos "phone") ──────────
  phoneCallActive: false,
  setPhoneCallActive: (active) => set({ phoneCallActive: active }),
  ringtonePlayed: false,
  setRingtonePlayed: (played) => set({ ringtonePlayed: played }),

  // ── Chat en curso (misma idea que la llamada, para el icono) ─
  chatActive: false,
  setChatActive: (active) => set({ chatActive: active }),

  // ── Expresión de la protagonista congelada al inicio de la
  // llamada, para que su círculo no cambie de cara mientras dura ─
  callFrozenExpression: null,
  setCallFrozenExpression: (expression) => set({ callFrozenExpression: expression }),
}))

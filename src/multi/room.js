/**
 * Sala multijugador (Firebase Realtime Database, sin guardar nada al salir).
 * Cada sala tiene dos plazas (a y b); cada jugadora escribe solo en la suya y
 * se borra sola al desconectarse. Reglas: database.rules.json.
 * Por la red solo viajan: código de sala, nombre, protagonista, episodio y el
 * número de la opción elegida. Nunca los textos del guion.
 * La clave es la pública de la web, pensada para ir en el navegador.
 */
import { initializeApp } from 'firebase/app'
import { browserSessionPersistence, initializeAuth, signInAnonymously } from 'firebase/auth'
import { get as read, getDatabase, goOffline, goOnline, onDisconnect, onValue, ref, remove, runTransaction, set as write } from 'firebase/database'
import { create } from 'zustand'
import { useGameStore } from '../store/gameStore'
import { getFirstScene } from '../constants/episodes'

const CONFIG = {
  apiKey: 'AIzaSyCWSKdHRhlfbZ6yHWv7BJkWwTbiS4igrgQ',
  authDomain: 'otomeedel-alternativo.firebaseapp.com',
  databaseURL: 'https://otomeedel-alternativo-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'otomeedel-alternativo',
  appId: '1:386185394803:web:d67181f5a5696edcd04806',
}
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

const randomCode = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => CODE_CHARS[n % CODE_CHARS.length]).join('')
export const cleanCode = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)
export const otherRoute = (id) => (id === 'soledad' ? 'ayla' : 'soledad')

// Lo común a las dos: gana siempre la versión más alta (v); si empatan, el id menor
const SHARED = { v: 0, by: '', owner: null, pick: null, ep: 4.5, run: null }
const PROGRESS = { run: null, inGame: false, ended: false, reach: 0, picks: {}, pos: 0, file: null, flags: null }
const EMPTY = { status: 'off', code: null, me: null, name: '', partner: null, partnerOnline: false, shared: SHARED, progress: PROGRESS }

export const useRoom = create(() => EMPTY)
const get = useRoom.getState
const set = useRoom.setState

let fb = null        // { auth, db }: solo se conecta al entrar en el multijugador
let session = null   // { slot, stops } de la sala actual

/** Protagonista de cada una: la primera que elige se queda con la suya; la otra recibe la que queda. */
export function pickOf(id, shared) {
  if (!id || !shared.pick) return null
  return shared.owner === id ? shared.pick : otherRoute(shared.pick)
}

const payload = () => {
  const { me, name, shared, progress } = get()
  return { uid: me, name, data: JSON.stringify({ shared, progress }) }
}

function send() {
  if (!session || get().status !== 'on') return
  write(session.slot, payload()).catch((e) => console.error('[sala]', e))
}

function newer(a, b) {
  return a.v > b.v || (a.v === b.v && a.by < b.by)
}

export function changeShared(patch) {
  const { shared, me } = get()
  set({ shared: { ...shared, ...patch, v: shared.v + 1, by: me } })
  send()
}

export function setProgress(patch) {
  set((s) => ({ progress: { ...s.progress, ...patch } }))
  send()
}

/** Entra en la partida con mi protagonista (mismo episodio para las dos). */
export function enterGame() {
  const { shared, me } = get()
  const pid = pickOf(me, shared)
  const scene = getFirstScene(shared.ep, pid)
  if (!pid || !scene) return
  const g = useGameStore.getState()
  g.selectProtagonist(pid)
  g.setSelectedEpisode(shared.ep)
  g.setScene(scene)
  set({ progress: { ...PROGRESS, run: shared.run, inGame: true } })
  g.newRun()
  g.setScreen('game')
  send()
}

export function startRun() {
  changeShared({ run: crypto.randomUUID() })
  enterGame()
}

function onState(msg) {
  const { me, shared } = get()
  if (!msg.id || msg.id === me) return
  set({ partner: { id: msg.id, name: String(msg.name).slice(0, 16), progress: msg.progress }, partnerOnline: true })
  if (msg.shared && newer(msg.shared, shared)) set({ shared: msg.shared })
  // Si quien eligió ya no está en la sala, me quedo yo como dueña de mi elección
  const s = get().shared
  if (s.pick && s.owner !== me && s.owner !== msg.id) changeShared({ owner: me, pick: otherRoute(s.pick) })
  const now = get()
  if (now.shared.run && now.progress.run !== now.shared.run) {
    // La otra ha empezado: entro con ella si está jugando; si no, es una partida vieja
    if (msg.progress?.inGame && msg.progress.run === now.shared.run) enterGame()
  }
}

function closeSession(old) {
  if (!old) return
  old.stops.forEach((stop) => stop())
  if (!old.slot) return
  onDisconnect(old.slot).cancel().catch(() => {})
  remove(old.slot).catch(() => {}).finally(() => { if (!session) goOffline(fb.db) })
}

export function leaveRoom() {
  const old = session
  session = null
  set(EMPTY)
  forget()
  closeSession(old)
}

let connecting = null
function connect() {
  // Una sola conexión a la vez (si se pide dos veces, se espera a la misma)
  connecting ??= (async () => {
    if (!fb) {
      const app = initializeApp(CONFIG)
      // Una identidad por pestaña: si recargas, sigues siendo la misma jugadora
      fb = { auth: initializeAuth(app, { persistence: browserSessionPersistence }), db: getDatabase(app) }
    }
    await fb.auth.authStateReady()
    const user = fb.auth.currentUser ?? (await signInAnonymously(fb.auth)).user
    goOnline(fb.db)
    return user.uid
  })().finally(() => { connecting = null })
  return connecting
}

/** Se empieza a conectar en cuanto se abre la pantalla de la sala, para que entrar sea rápido. */
export function warmUp() {
  connect().catch(() => {})
}

/** Ocupa una plaza libre; devuelve la referencia o un texto de error. */
async function takeSeat(room, me, isNew, resume) {
  const roomRef = ref(fb.db, `rooms/${room}`)
  const seats = (await read(roomRef)).val() ?? {}
  const others = Object.values(seats).filter((x) => x.uid !== me)
  if (isNew && Object.keys(seats).length) return 'retry'
  // Al volver tras recargar, la sala puede estar vacía un momento: se vuelve a abrir
  if (!isNew && !resume && !others.length) return 'No hay ninguna sala abierta con ese código.'
  if (others.length > 1) return 'Esa sala ya está llena: solo caben dos jugadoras.'
  const order = seats.b?.uid === me ? ['b', 'a'] : ['a', 'b']
  for (const id of order) {
    if (seats[id] && seats[id].uid !== me) continue
    const slot = ref(fb.db, `rooms/${room}/${id}`)
    const r = await runTransaction(slot, (cur) => (cur && cur.uid !== me ? undefined : payload()), { applyLocally: false }).catch(() => null)
    if (r?.committed) return slot
  }
  return 'Esa sala ya está llena: solo caben dos jugadoras.'
}

const FAIL = 'No se ha podido conectar. Comprueba tu internet y vuelve a intentarlo.'

/** create=true crea una sala; si no, se une a `code`. Devuelve un texto de error o null. */
export async function joinRoom({ name, code, create: isNew, resume = null }) {
  leaveRoom()
  const mine = { slot: null, stops: [] }
  session = mine
  const room = isNew ? randomCode() : cleanCode(code)
  set({ ...EMPTY, status: 'connecting', code: room, name })
  const enter = async () => {
    const me = await connect()
    if (session !== mine) return null
    set({ me })
    if (resume) {
      // Se recupera lo que había en la sala (protagonista elegida, episodio, partida)
      const sh = resume.shared ?? SHARED
      const owner = sh.owner && sh.owner === resume.me ? me : sh.owner
      set({ shared: { ...sh, owner }, progress: { ...PROGRESS, ...resume.progress } })
    }
    return takeSeat(room, me, isNew, !!resume)
  }
  let late = false
  const attempt = enter().catch((e) => { console.error('[sala]', e); return FAIL })
  const seat = await Promise.race([attempt, new Promise((r) => { setTimeout(() => { late = true; r(FAIL) }, 12000) })])
  // Si se canceló o tardó demasiado y luego consiguió plaza, se suelta
  if (late || session !== mine) {
    attempt.then((x) => { if (x && typeof x !== 'string') remove(x).catch(() => {}) })
  }
  if (session !== mine) return null   // se ha cancelado mientras conectaba
  if (seat === 'retry') return joinRoom({ name, create: true })
  if (typeof seat === 'string') { leaveRoom(); return seat }
  mine.slot = seat
  await onDisconnect(seat).remove().catch(() => {})
  if (session !== mine) { closeSession(mine); return null }
  set({ status: 'on' })

  mine.stops.push(onValue(ref(fb.db, `rooms/${room}`), (snap) => {
    if (session !== mine) return
    const { me, partner } = get()
    const other = Object.values(snap.val() ?? {}).find((x) => x.uid !== me)
    if (!other) { if (partner) set({ partnerOnline: false }); return }
    let data
    try { data = JSON.parse(other.data) } catch { return }
    onState({ id: other.uid, name: other.name, ...data })
  }))
  mine.stops.push(onValue(ref(fb.db, '.info/connected'), async (snap) => {
    if (session !== mine) return
    if (!snap.val()) { set({ status: 'lost', partnerOnline: false }); return }
    if (get().status !== 'lost') return
    // Vuelve la conexión: se recupera la plaza, que se había borrado sola
    try {
      await onDisconnect(seat).remove()
      await write(seat, payload())
      if (session !== mine) return
      const now = (await read(ref(fb.db, `rooms/${room}`))).val() ?? {}
      set({ status: 'on', partnerOnline: Object.values(now).some((x) => x.uid !== get().me) })
      send()
    } catch (e) { console.error('[sala]', e) }
  }))
  return null
}

// Al salir de la pantalla de juego se avisa a la otra
useGameStore.subscribe((s, prev) => {
  if (s.currentScreen === prev.currentScreen || get().status === 'off' || !get().progress.run) return
  if (s.currentScreen === 'game' || s.gameBehind) setProgress({ inGame: true })
  else if (get().progress.inGame) setProgress({ inGame: false, ended: s.currentScreen === 'episodeEnd' })
})

// ── Volver a la sala tras recargar la página ───────────────────────────
// En móvil el navegador recarga a veces la pestaña (al cambiar de app, por
// memoria…). Se guarda en la pestaña la sala y por dónde iba la partida, y al
// volver a abrir se entra otra vez sola, en la misma frase.
const KEEP = 'edelalt:sala'
let keepTimer = null

function remember() {
  keepTimer = null
  const r = get()
  if (r.status === 'off' || r.status === 'connecting' || !r.code) return
  const g = useGameStore.getState()
  const playing = (g.currentScreen === 'game' || g.gameBehind) && g.sceneId && r.progress.run
  const data = {
    code: r.code, name: r.name, me: r.me, shared: r.shared, progress: r.progress,
    game: playing ? { sceneId: g.sceneId, node: g.currentNodeId ?? null, flags: g.runFlags, pid: g.protagonistId, ep: g.selectedEpisode } : null,
  }
  try { sessionStorage.setItem(KEEP, JSON.stringify(data)) } catch { /* sin almacenamiento */ }
}
const later = () => { if (!keepTimer) keepTimer = setTimeout(remember, 250) }
function forget() {
  clearTimeout(keepTimer)
  keepTimer = null
  try { sessionStorage.removeItem(KEEP) } catch { /* nada */ }
}

useRoom.subscribe(later)
useGameStore.subscribe((s, p) => {
  if (s.currentNodeId !== p.currentNodeId || s.runFlags !== p.runFlags || s.currentScreen !== p.currentScreen || s.sceneId !== p.sceneId) later()
})
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => { if (keepTimer) { clearTimeout(keepTimer); remember() } })
  // Aviso al cerrar o recargar en mitad de una partida en sala
  window.addEventListener('beforeunload', (e) => {
    if (get().status === 'off' || !get().progress.inGame) return
    remember()
    e.preventDefault()
    e.returnValue = ''
  })
}

/** Al abrir la web: si esta pestaña estaba en una sala, se vuelve a entrar (y a la partida). */
export async function resumeRoom() {
  let data = null
  try { data = JSON.parse(sessionStorage.getItem(KEEP) || 'null') } catch { /* nada */ }
  if (!data?.code || !data.name) return false
  const g = useGameStore.getState()
  g.setGameMode('multi')
  g.setScreen('multiRoom')
  const error = await joinRoom({ name: data.name, code: data.code, resume: data })
  if (error) return false
  const gm = data.game
  if (gm?.sceneId && gm.pid) {
    g.selectProtagonist(gm.pid)
    g.setSelectedEpisode(gm.ep)
    useGameStore.setState({ runFlags: gm.flags ?? {} })
    if (gm.node) g.setPendingNode(gm.node)
    g.setScene(gm.sceneId)
    g.newRun()
    g.setScreen('game')
    send()
  }
  return true
}

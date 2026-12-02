/**
 * Sala multijugador (Supabase Realtime: presencia + mensajes, sin base de datos).
 * Por la red solo viajan: código de sala, nombre, protagonista, episodio y el
 * número de la opción elegida. Nunca los textos del guion.
 * La clave es la pública («publishable»), pensada para ir en el navegador.
 */
import { RealtimeClient } from '@supabase/realtime-js'
import { create } from 'zustand'
import { useGameStore } from '../store/gameStore'
import { getFirstScene } from '../constants/episodes'

const URL = 'wss://xlpqmpwmyvmjrdtjnkba.supabase.co/realtime/v1'
const KEY = 'sb_publishable_X6RlgDi9giwLOXeOaNp2VA_DJs-ExdU'
const ID_KEY = 'edelalt:multi-id'
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

const randomCode = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => CODE_CHARS[n % CODE_CHARS.length]).join('')
export const cleanCode = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)
export const otherRoute = (id) => (id === 'soledad' ? 'ayla' : 'soledad')

// Una por pestaña: si recargas, sigues siendo la misma jugadora
function myId() {
  let id = sessionStorage.getItem(ID_KEY)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(ID_KEY, id)
  }
  return id
}

// Lo común a las dos: gana siempre la versión más alta (v); si empatan, el id menor
const SHARED = { v: 0, by: '', owner: null, pick: null, ep: 4.5, run: null }
const PROGRESS = { run: null, inGame: false, ended: false, reach: 0, picks: {} }
const EMPTY = { status: 'off', code: null, me: null, name: '', partner: null, partnerOnline: false, shared: SHARED, progress: PROGRESS }

export const useRoom = create(() => EMPTY)
const get = useRoom.getState
const set = useRoom.setState

let client = null
let channel = null
let timer = null

/** Protagonista de cada una: la primera que elige se queda con la suya; la otra recibe la que queda. */
export function pickOf(id, shared) {
  if (!id || !shared.pick) return null
  return shared.owner === id ? shared.pick : otherRoute(shared.pick)
}

function send() {
  if (!channel || get().status !== 'on') return
  const { me, name, shared, progress } = get()
  channel.send({ type: 'broadcast', event: 'state', payload: { id: me, name, shared, progress } })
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
  g.setScreen('game')
  send()
}

export function startRun() {
  changeShared({ run: crypto.randomUUID() })
  enterGame()
}

function onState(msg) {
  const { me, shared, partner } = get()
  if (!msg?.id || msg.id === me || (partner && partner.id !== msg.id && get().partnerOnline)) return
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

export function leaveRoom() {
  clearInterval(timer)
  channel?.unsubscribe()
  client?.disconnect()
  client = channel = timer = null
  set(EMPTY)
}

/** create=true crea una sala; si no, se une a `code`. Devuelve un texto de error o null. */
export async function joinRoom({ name, code, create: isNew }) {
  leaveRoom()
  const me = myId()
  const room = isNew ? randomCode() : cleanCode(code)
  set({ ...EMPTY, status: 'connecting', code: room, me, name })
  client = new RealtimeClient(URL, { params: { apikey: KEY }, worker: true })
  const ch = client.channel(`edelalt:${room}`, { config: { broadcast: { self: false }, presence: { key: me } } })
  channel = ch
  const others = () => Object.entries(ch.presenceState()).filter(([id]) => id !== me).map(([id, m]) => ({ id, ...m[0] }))

  const error = await new Promise((resolve) => {
    const fail = setTimeout(() => resolve('No se ha podido conectar. Comprueba tu internet y vuelve a intentarlo.'), 12000)
    const done = (r) => { clearTimeout(fail); resolve(r) }
    ch.on('broadcast', { event: 'state' }, ({ payload }) => { if (get().status === 'on') onState(payload) })
    ch.on('presence', { event: 'sync' }, () => {
      if (channel !== ch) return
      const list = others()
      if (get().status === 'connecting') {
        if (isNew) return done(list.length ? 'retry' : null)
        if (list.length > 1) return done('Esa sala ya está llena: solo caben dos jugadoras.')
        if (list.length === 1) return done(null)
        // Sin nadie todavía: se espera un poco por si la lista llega tarde
        setTimeout(() => done('No hay ninguna sala abierta con ese código.'), 2500)
        return undefined
      }
      const { partner } = get()
      const still = partner && list.some((o) => o.id === partner.id)
      set({ partnerOnline: !!still })
      if (!still && list.length) set({ partner: { id: list[0].id, name: list[0].name, progress: PROGRESS }, partnerOnline: true })
      send()
      return undefined
    })
    ch.subscribe((status) => {
      if (channel !== ch) return
      if (status === 'SUBSCRIBED') {
        if (get().status === 'off') return
        if (get().status === 'connecting' && !isNew) return   // primero se mira si la sala existe
        ch.track({ name })
        if (get().status === 'lost') { set({ status: 'on' }); send() }
      } else if (get().status === 'on') set({ status: 'lost', partnerOnline: false })
    })
  })
  if (channel !== ch) return null   // se ha cancelado mientras conectaba
  if (error === 'retry') return joinRoom({ name, create: true })
  if (error) { leaveRoom(); return error }
  set({ status: 'on' })
  if (!isNew) {
    await ch.track({ name })
    const first = others()[0]
    if (first) set({ partner: { id: first.id, name: first.name, progress: PROGRESS }, partnerOnline: true })
  }
  send()
  timer = setInterval(send, 4000)
  return null
}

// Al salir de la pantalla de juego se avisa a la otra
useGameStore.subscribe((s, prev) => {
  if (s.currentScreen === prev.currentScreen || get().status === 'off' || !get().progress.run) return
  if (s.currentScreen === 'game') setProgress({ inGame: true })
  else if (get().progress.inGame) setProgress({ inGame: false, ended: s.currentScreen === 'episodeEnd' })
})

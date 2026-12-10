import { useGameStore } from '../store/gameStore'
import { PROTAGONISTS } from '../constants/characters'
import { ROUTE, routeOf } from '../constants/theme'
import { getFirstScene } from '../constants/episodes'
import { leaveRoom } from '../multi/room'
import { AltBar, EdelBackdrop } from './Edel/Edel'

/** Ruta que se está mirando (si aún no se ha elegido ninguna, la de Soledad). */
export function useRouteId() {
  const id = useGameStore((s) => s.protagonistId)
  return ROUTE[id] ? id : 'soledad'
}

/** Marco de las pantallas por ruta: colores de la ruta, barra y zona con scroll. */
export function RouteScreen({ active, children }) {
  const id = useRouteId()
  const setScreen = useGameStore((s) => s.setScreen)
  const behind = useGameStore((s) => s.gameBehind)
  return (
    <div className="alt-screen route-themed" style={routeOf(id).vars}>
      <EdelBackdrop circuits={false} />
      <div className="alt-scroll">{children}</div>
      <AltBar active={active} inGame={behind} back={behind ? { to: 'game', label: 'Volver al episodio' } : { to: 'protagonistSelect', label: 'Elegir protagonista' }} setScreen={setScreen} />
    </div>
  )
}

/** Selector «Ruta de Sara · Soledad / Ruta de Isa · Ayla». */
export function RouteTabs() {
  const id = useRouteId()
  const selectProtagonist = useGameStore((s) => s.selectProtagonist)
  // Con una partida debajo no se cambia de ruta
  if (useGameStore((s) => s.gameBehind)) return null
  return (
    <div className="alt-routes">
      {PROTAGONISTS.map((p) => (
        <button key={p.id} aria-pressed={p.id === id} onClick={() => selectProtagonist(p.id)}>
          Ruta de {ROUTE[p.id].player} · {ROUTE[p.id].name}
        </button>
      ))}
    </div>
  )
}

/** Empieza un episodio en la ruta que se está mirando. */
export function usePlayEpisode() {
  const id = useRouteId()
  return (ep) => {
    leaveRoom()   // jugar desde la lista es siempre en solitario
    const s = useGameStore.getState()
    s.setGameMode('solo')
    s.selectProtagonist(id)
    s.setSelectedEpisode(ep)
    s.setScene(getFirstScene(ep, id, 'solo'))
    s.newRun()
    s.setScreen('game')
  }
}

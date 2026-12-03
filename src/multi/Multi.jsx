import { useEffect, useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { routeOf } from '../constants/theme'
import { pickOf, useRoom } from './room'
import { partnerLabel } from './sync'

const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })

/** Estado de la otra jugadora, junto al botón de menú. */
export function PartnerBadge({ style }) {
  const { status, partner, partnerOnline } = useRoom()
  if (status === 'off') return null
  const p = partner?.progress
  const text = status === 'lost' ? 'Reconectando…'
    : !partner || !partnerOnline ? `${partner?.name ?? 'La otra jugadora'} se ha desconectado`
      : p?.ended ? `${partner.name} ha terminado` : p?.inGame ? `${partner.name} está jugando` : `${partner.name} está en la sala`
  const ok = status === 'on' && partnerOnline
  return (
    <div role="status" style={ui({ position: 'absolute', top: 22, left: 92, zIndex: 12, display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'rgba(20,20,52,.82)', border: '1.5px solid rgba(255,95,208,.5)', fontSize: 13, color: '#f4efff', pointerEvents: 'none', ...style })}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: ok ? '#8fe3a8' : '#f2c14e' }} />{text}
    </div>
  )
}

/** Tras decidir: espera a la otra y enseña qué ha elegido cada una. */
export function WaitPanel({ point, mine, onContinue }) {
  const { partner, partnerOnline, shared, progress } = useRoom()
  const sceneId = useGameStore((s) => s.sceneId)
  const p = partner?.progress
  const sameRun = !!p && p.run === progress.run
  const ready = sameRun && (p.reach >= point || p.ended)
  const index = sameRun ? p.picks?.[point] : undefined
  const pid = pickOf(partner?.id, shared)
  const [theirs, setTheirs] = useState(null)
  const [slow, setSlow] = useState(false)
  const name = partner?.name ?? 'la otra jugadora'

  useEffect(() => {
    let off = false
    if (ready && index !== undefined && pid) partnerLabel(pid, sceneId, point, index).then((t) => { if (!off) setTheirs(t) })
    return () => { off = true }
  }, [ready, index, pid, sceneId, point])
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 20000)
    return () => clearTimeout(t)
  }, [])

  const block = (who, color, label, question) => (
    <div className="edel-panel" style={{ width: '100%', padding: '14px 18px', borderLeft: `4px solid ${color}`, textAlign: 'left' }}>
      <div style={ui({ fontSize: 12, letterSpacing: '0.1em', color })}>{who}</div>
      {question && <div style={{ marginTop: 4, fontSize: 14, fontStyle: 'italic', color: '#c9c3e6' }}>{question}</div>}
      <div style={{ marginTop: 6, fontSize: 18, lineHeight: 1.4, color: '#fff' }}>{label}</div>
    </div>
  )
  const route = (id) => routeOf(id).onDark
  const gone = !partnerOnline || !p?.inGame
  return (
    <div className="edel-cursor" role="dialog" aria-label="Decisión de las dos" onClick={(e) => e.stopPropagation()}
      style={{ position: 'absolute', inset: 0, zIndex: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,10,18,.6)' }}>
      <div className="edel-hud" style={{ width: 'min(640px, 94%)', boxSizing: 'border-box', fontFamily: 'var(--font-scene)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '28px 32px', background: 'rgba(20,20,52,.96)', border: '1.5px solid rgba(255,95,208,.5)' }}>
        <div style={ui({ fontSize: 13, letterSpacing: '0.2em', color: '#ff8fdc' })}>{ready ? 'YA HABÉIS DECIDIDO LAS DOS' : `ESPERANDO A ${name.toUpperCase()}…`}</div>
        {block('TÚ HAS ELEGIDO', route(pickOf(useRoom.getState().me, shared)), mine)}
        {ready && block(`${name.toUpperCase()} HA ELEGIDO`, route(pid), theirs?.label ?? (p?.ended || index === undefined ? 'Su historia ha ido por otro camino.' : '…'), theirs?.question)}
        {!ready && <p style={{ margin: 0, fontSize: 15, color: '#c9c3e6', textAlign: 'center' }}>{gone ? `${name} no está en la partida ahora mismo.` : `Cuando ${name} llegue aquí y decida, veréis lo que ha elegido cada una.`}</p>}
        {ready
          ? <button className="edel-btn edel-hud" style={{ padding: '13px 46px', fontSize: 17 }} onClick={onContinue}>Continuar</button>
          : (slow || gone) && <button className="edel-ghost" style={{ padding: '12px 28px', fontSize: 15 }} onClick={onContinue}>Seguir sin esperar</button>}
      </div>
    </div>
  )
}

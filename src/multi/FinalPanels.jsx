/**
 * Episodio final multijugador: esperas y decisiones conjuntas en pantalla.
 *   SyncWait     · «Esperando a que … termine» (punto de sincronía)
 *   PartnerWait  · la otra elige una réplica o decisión en una escena compartida
 *   JointReveal  · las dos han elegido a la vez: se enseñan las dos respuestas
 */
import { useEffect, useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { routeOf } from '../constants/theme'
import { pickOf, useRoom } from './room'
import { jointCrack, mergePartner, partnerPassed, partnerPick, publish } from './final'

const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })
const NAME = { soledad: 'Soledad', ayla: 'Ayla' }

function usePartnerName() {
  const partner = useRoom((s) => s.partner)
  const me = useGameStore((s) => s.protagonistId)
  return partner?.name || NAME[me === 'soledad' ? 'ayla' : 'soledad']
}

/** Pasados unos segundos, se puede seguir sin esperar (por si la otra se ha ido). */
function useSlow(ms = 20000) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), ms)
    return () => clearTimeout(t)
  }, [ms])
  return slow
}

/** ¿Hay con quién esperar? Sin sala (o sin la otra en la partida), no se espera. */
function alone() {
  const r = useRoom.getState()
  return r.status === 'off' || !r.progress.run || !r.partner
}

function Shell({ title, children, dim = true }) {
  return (
    <div className="edel-cursor" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}
      style={{ position: 'absolute', inset: 0, zIndex: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', background: dim ? 'rgba(8,10,18,.6)' : 'transparent' }}>
      <div className="edel-hud" style={{ width: 'min(640px, 94%)', boxSizing: 'border-box', fontFamily: 'var(--font-scene)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '26px 30px', background: 'rgba(20,20,52,.96)', border: '1.5px solid rgba(255,95,208,.5)' }}>
        <div style={ui({ fontSize: 13, letterSpacing: '0.2em', color: '#ff8fdc', textAlign: 'center' })}>{title}</div>
        {children}
      </div>
    </div>
  )
}

const note = (t) => <p style={{ margin: 0, fontSize: 15, color: '#c9c3e6', textAlign: 'center' }}>{t}</p>
const skipBtn = (onClick) => <button className="edel-ghost" style={{ padding: '12px 28px', fontSize: 15 }} onClick={onClick}>Seguir sin esperar</button>

/** Punto de sincronía: espera a que la otra llegue a esta línea del guion. */
export function SyncWait({ node, onDone }) {
  const room = useRoom()
  const name = usePartnerName()
  const slow = useSlow()
  useEffect(() => { publish(node.pos) }, [node.id])
  const ready = alone() || partnerPassed(node.pos)
  useEffect(() => {
    if (!ready) return undefined
    mergePartner()
    const t = setTimeout(onDone, 0)
    return () => clearTimeout(t)
  }, [ready])
  if (ready) return null
  const gone = !room.partnerOnline || !room.partner?.progress?.inGame
  return (
    <Shell title={`ESPERANDO A ${name.toUpperCase()}…`}>
      {note(gone ? `${name} no está en la partida ahora mismo.` : `${name} todavía no ha terminado su parte. Seguís juntas en cuanto llegue.`)}
      {(slow || gone) && skipBtn(() => { mergePartner(); onDone() })}
    </Shell>
  )
}

/** La otra elige en una escena compartida: se espera su respuesta y se sigue por ella. */
export function PartnerWait({ node, onDone }) {
  useRoom()
  const name = usePartnerName()
  const slow = useSlow()
  useEffect(() => { publish(node.pos) }, [node.id])
  const pick = partnerPick(node.pick)
  // Si ya ha pasado por aquí sin elegir (su historia fue por otro lado), cuenta la canónica
  const letter = alone() ? 'A' : pick ?? (partnerPassed(node.pos + 1) ? 'A' : undefined)
  useEffect(() => {
    if (!letter) return undefined
    mergePartner()
    useGameStore.getState().setRunFlags({ [node.pick]: letter })
    const t = setTimeout(() => onDone(letter), 0)
    return () => clearTimeout(t)
  }, [letter])
  if (letter) return null
  return (
    <div className="edel-hud" role="status" onClick={(e) => e.stopPropagation()}
      style={ui({ position: 'absolute', left: '50%', bottom: 60, transform: 'translateX(-50%)', zIndex: 18, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 22px', background: 'rgba(20,20,52,.94)', border: '1.5px solid rgba(255,95,208,.5)', color: '#f4efff', fontSize: 16 })}>
      <span>{node.kind === 'reply' ? `${name} está eligiendo qué decir…` : `${name} está decidiendo…`}</span>
      {slow && <button className="edel-ghost" style={{ padding: '8px 18px', fontSize: 14 }} onClick={() => {
        useGameStore.getState().setRunFlags({ [node.pick]: 'A' })
        onDone('A')
      }}>Seguir sin esperar</button>}
    </div>
  )
}

/**
 * Decisión conjunta: tras elegir, espera la de la otra (que no se ve hasta que
 * las dos han elegido), calcula si hay grieta y enseña lo que eligió cada una.
 */
export function JointReveal({ node, choice, onContinue }) {
  const room = useRoom()
  const me = useGameStore((s) => s.protagonistId)
  const name = usePartnerName()
  const slow = useSlow()
  const j = node.joint
  const mp = me === 'soledad' ? 'sol' : 'ayl'
  const op = mp === 'sol' ? 'ayl' : 'sol'
  const mine = choice.set[`${mp}_${j.id}`]
  const [forced, setForced] = useState(null)
  const theirs = forced ?? (alone() ? 'A' : partnerPick(`${op}_${j.id}`) ?? (partnerPassed(node.pos + 1) ? 'A' : undefined))
  const [done, setDone] = useState(false)

  useEffect(() => {
    useGameStore.getState().setRunFlags({ [`${mp}_${j.id}`]: mine })
    publish(node.pos)
  }, [node.id])

  useEffect(() => {
    if (!theirs || done) return
    setDone(true)
    const g = useGameStore.getState()
    const sol = mp === 'sol' ? mine : theirs
    const ayl = mp === 'sol' ? theirs : mine
    const crack = j.cracks && jointCrack(j.rule, mine, theirs)
    const patch = { [`${j.id}_sol`]: sol, [`${j.id}_ayl`]: ayl, [`${j.id}_grieta`]: crack }
    if (crack) patch.mp_grietas = (g.runFlags.mp_grietas ?? 0) + 1
    if (sol === ayl) Object.assign(patch, j.onMatch ?? {})
    g.setRunFlags(patch)
  }, [theirs])

  const route = (id) => routeOf(id).onDark
  const block = (who, color, label, question) => (
    <div className="edel-panel" style={{ width: '100%', padding: '14px 18px', borderLeft: `4px solid ${color}`, textAlign: 'left' }}>
      <div style={ui({ fontSize: 12, letterSpacing: '0.1em', color })}>{who}</div>
      {question && <div style={{ marginTop: 4, fontSize: 14, fontStyle: 'italic', color: '#c9c3e6' }}>{question}</div>}
      <div style={{ marginTop: 6, fontSize: 18, lineHeight: 1.4, color: '#fff' }}>{label}</div>
    </div>
  )
  const theirLabel = j.theirs.find((o) => o.letter === theirs)?.label
  const crack = done && useGameStore.getState().runFlags[`${j.id}_grieta`]
  const partnerPid = pickOf(room.partner?.id, room.shared) ?? (me === 'soledad' ? 'ayla' : 'soledad')
  return (
    <Shell title={theirs ? 'YA HABÉIS DECIDIDO LAS DOS' : `ESPERANDO A ${name.toUpperCase()}…`}>
      {block('TÚ HAS ELEGIDO', route(me), choice.label)}
      {theirs && block(`${name.toUpperCase()} HA ELEGIDO`, route(partnerPid), theirLabel ?? '…', j.question !== node.text ? j.question : null)}
      {theirs && j.cracks && (
        <div style={ui({ fontSize: 15, letterSpacing: '0.06em', color: crack ? '#ff8fa3' : '#8fe3a8' })}>
          {crack ? 'Se abre una grieta entre las dos.' : 'Sin grieta: seguís a la par.'}
        </div>
      )}
      {!theirs && note('Elegís a la vez y en secreto. Cuando las dos hayáis decidido, veréis lo que ha elegido cada una.')}
      {theirs
        ? <button className="edel-btn edel-hud" style={{ padding: '13px 46px', fontSize: 17 }} onClick={onContinue}>Continuar</button>
        : slow && skipBtn(() => setForced('A'))}
    </Shell>
  )
}

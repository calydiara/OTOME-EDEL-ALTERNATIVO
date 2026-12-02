import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { PROTAGONISTS } from '../../constants/characters'
import { ROUTE } from '../../constants/theme'
import { AltInline, EdelBackdrop, PoweredBy } from '../../components/Edel/Edel'

/*
 * Modalidad multijugador — pantallas 03 y 04 del diseño.
 * Todavía NO hay conexión entre jugadoras: la sala solo existe en este
 * navegador (store.room) y la segunda plaza se queda esperando.
 */
const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })
const label = ui({ display: 'block', fontWeight: 700, fontSize: 11, letterSpacing: '0.1em', color: '#c9c3e6', marginBottom: 6 })
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const newCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('')

function Soon({ children }) {
  return (
    <p role="note" style={{ margin: '16px 0 0', padding: '10px 16px', border: '1.5px dashed rgba(255,95,208,.55)', background: 'rgba(255,95,208,.08)', fontSize: 14, color: '#ffd6f3', textAlign: 'center' }}>
      {children}
    </p>
  )
}

export function MultiNameScreen() {
  const setScreen = useGameStore((s) => s.setScreen)
  const setRoom = useGameStore((s) => s.setRoom)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState(false)
  const clean = name.trim()
  return (
    <div className="alt-screen">
      <EdelBackdrop />
      <div className="edel-fill" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <AltInline mode="multi" />
        <h2 className="alt-h2" style={{ fontSize: 44, marginBottom: 28 }}>Antes de entrar en la sala</h2>
        <div className="edel-panel edel-hud" style={{ width: 460, padding: '34px 38px 30px', boxShadow: '0 30px 70px rgba(0,0,0,.5)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', marginBottom: 24, border: '1.5px solid rgba(255,95,208,.6)', background: 'rgba(20,20,46,.45)' }}>
            <span style={{ flexShrink: 0, width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ff5fd0', color: '#1d1b48', fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 26 }}>{clean ? clean[0].toUpperCase() : '?'}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={ui({ display: 'block', fontSize: 10, letterSpacing: '0.16em', color: '#ff8fdc' })}>ASÍ TE VERÁ LA OTRA JUGADORA</span>
              <span style={ui({ display: 'block', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 18, fontWeight: clean ? 800 : 600, fontStyle: clean ? 'normal' : 'italic', color: clean ? '#f4efff' : '#8f8bb8' })}>{clean || 'Escribe tu nombre'}</span>
            </span>
          </div>
          <label htmlFor="alt-name" style={label}>TU NOMBRE EN LA SALA</label>
          <input id="alt-name" className="edel-input" maxLength={16} autoComplete="off" placeholder="p. ej. Sara" value={name} onChange={(e) => setName(e.target.value)} style={{ marginBottom: 6 }} />
          <div style={{ marginBottom: 18, fontFamily: "'Nunito', sans-serif", fontSize: 12, color: '#8f8bb8', textAlign: 'right' }}>{name.length} / 16</div>
          <label htmlFor="alt-code" style={label}>CÓDIGO DE SALA <span style={{ fontWeight: 600, letterSpacing: '0.02em', color: '#8f8bb8' }}>(solo si te han invitado)</span></label>
          <input id="alt-code" className="edel-input" maxLength={5} autoComplete="off" placeholder="K7Q4" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
            style={{ marginBottom: 26, fontFamily: "'Space Mono', monospace", letterSpacing: '0.3em', textTransform: 'uppercase' }} />
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="edel-ghost" disabled={!clean || code.trim().length < 4} style={{ flex: 1, padding: 14, fontSize: 15 }} onClick={() => setNotice(true)}>Unirme</button>
            <button className="edel-btn" disabled={!clean} style={{ flex: 1.3, padding: 14, fontSize: 15 }}
              onClick={() => { setRoom({ code: newCode(), name: clean, pick: null }); setScreen('multiRoom') }}>Crear sala</button>
          </div>
          {notice && <Soon>Unirse a una sala todavía no está disponible. El multijugador está en preparación.</Soon>}
        </div>
        <PoweredBy style={{ marginTop: 22 }} />
      </div>
      <div className="alt-bar"><button className="edel-ghost" onClick={() => setScreen('lobby')}>← Portada</button></div>
    </div>
  )
}

function Seat({ name, me, text, inside }) {
  return (
    <div className="edel-panel" style={{ width: 330, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', opacity: inside ? 1 : 0.7, borderStyle: inside ? 'solid' : 'dashed' }}>
      <span style={{ flexShrink: 0, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', background: me ? '#ff5fd0' : '#cfb2ff', color: '#1d1b48', fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 24 }}>{name?.[0]?.toUpperCase() ?? '?'}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={ui({ display: 'block', fontSize: 15 })}>{name ?? 'Plaza libre'} {me && <span style={{ fontWeight: 700, color: '#8f8bb8' }}>(tú)</span>}</span>
        <span style={{ display: 'block', fontSize: 13, color: '#c9c3e6' }}>{text}</span>
      </span>
      {inside && <span style={ui({ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, letterSpacing: '0.1em', color: '#8fe3a8' })}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8fe3a8', boxShadow: '0 0 6px #8fe3a8' }} />DENTRO</span>}
    </div>
  )
}

export function MultiRoomScreen() {
  const setScreen = useGameStore((s) => s.setScreen)
  const room = useGameStore((s) => s.room)
  const setRoom = useGameStore((s) => s.setRoom)
  if (!room) return <MultiNameScreen />
  const leave = () => { setRoom(null); setScreen('lobby') }
  const mine = room.pick ? `Juega con ${ROUTE[room.pick].name}` : 'Sin protagonista todavía'
  return (
    <div className="alt-screen">
      <EdelBackdrop />
      <div className="edel-fill" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '34px 60px 0' }}>
        <AltInline mode="multi" />
        <h2 className="alt-h2" style={{ fontSize: 44 }}>Sala de espera</h2>
        <div style={ui({ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, fontWeight: 700, fontSize: 13, color: '#c9c3e6' })}>
          Código de sala
          <span className="edel-hud" style={{ padding: '6px 14px', border: '1.5px solid rgba(255,95,208,.6)', fontFamily: "'Space Mono', monospace", fontSize: 16, letterSpacing: '0.3em', color: '#fff' }}>{room.code.slice(0, 2)}·{room.code.slice(2)}</span>
          <span style={{ color: '#8f8bb8' }}>· máximo 2 jugadoras</span>
        </div>
        <div style={{ display: 'flex', gap: 20, marginTop: 24 }}>
          <Seat name={room.name} me inside text={mine} />
          <Seat text="Esperando a la otra jugadora…" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: 680, marginTop: 26 }}>
          <span className="alt-kick">ELEGID PROTAGONISTA</span>
          <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, rgba(255,95,208,.5), rgba(207,178,255,.25))' }} />
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 18 }}>
          {PROTAGONISTS.map((p) => {
            const r = ROUTE[p.id]
            const on = room.pick === p.id
            return (
              <button key={p.id} aria-pressed={on} onClick={() => setRoom({ ...room, pick: on ? null : p.id })}
                style={{ width: 300, display: 'flex', gap: 16, alignItems: 'center', padding: 14, textAlign: 'left', background: 'rgba(30,30,72,.62)', border: `1.5px solid ${on ? '#ff5fd0' : 'rgba(255,95,208,.45)'}`, boxShadow: on ? '0 0 24px rgba(255,95,208,.4)' : 'none' }}>
                <span style={{ flexShrink: 0, width: 96, height: 96, overflow: 'hidden', background: r.light, border: `2px solid ${r.card}` }}><img src={`/assets/sprites/${p.id}/arc1.webp`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0', display: 'block' }} /></span>
                <span>
                  <span style={{ display: 'block', fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 26, color: '#f4efff' }}>{r.name}</span>
                  <span style={ui({ display: 'block', marginTop: 2, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: r.cardText })}>{p.age} · {p.nationality}</span>
                  <span style={ui({ display: 'inline-flex', marginTop: 10, padding: '4px 10px', fontSize: 11, border: '1.5px solid rgba(255,95,208,.5)', color: on ? '#1d1b48' : '#ff8fdc', background: on ? '#ff5fd0' : 'transparent' })}>{on ? 'Elegida' : 'Elegir'}</span>
                </span>
              </button>
            )
          })}
        </div>
        <p style={{ margin: '18px 0 0', fontStyle: 'italic', fontSize: 16, color: '#ffd6f3', textAlign: 'center' }}>La primera que elija se queda con su protagonista; la otra recibe la que queda.</p>
        <button className="edel-btn edel-hud" disabled style={{ marginTop: 14, padding: '15px 56px', fontSize: 18, letterSpacing: '0.05em' }}>Empezar partida</button>
        <Soon>El multijugador está en preparación: esta sala todavía no conecta con otra jugadora. De momento, juega en solitario.</Soon>
      </div>
      <div className="alt-bar"><button className="edel-ghost" onClick={leave}>← Portada</button></div>
      <PoweredBy style={{ position: 'absolute', bottom: 18, left: 0, right: 0 }} />
    </div>
  )
}

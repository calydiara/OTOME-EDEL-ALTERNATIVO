import { useEffect, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { PROTAGONISTS } from '../../constants/characters'
import { ROUTE } from '../../constants/theme'
import { EPISODES, getEpisodeLabel } from '../../constants/episodes'
import { changeShared, cleanCode, enterGame, joinRoom, leaveRoom, pickOf, startRun, useRoom, warmUp } from '../../multi/room'
import { AltInline, EdelBackdrop, PoweredBy } from '../../components/Edel/Edel'
import { usePortraitMenu } from '../../hooks/useMobileLandscape'

/* Modalidad multijugador — pantallas 03 y 04 del diseño (conexión en src/multi/room.js). */
const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })
const label = ui({ display: 'block', fontWeight: 700, fontSize: 11, letterSpacing: '0.1em', color: '#c9c3e6', marginBottom: 6 })
function Soon({ children }) {
  return (
    <p role="note" style={{ margin: '16px 0 0', padding: '10px 16px', border: '1.5px dashed rgba(255,95,208,.55)', background: 'rgba(255,95,208,.08)', fontSize: 14, color: '#ffd6f3', textAlign: 'center' }}>
      {children}
    </p>
  )
}

export function MultiNameScreen() {
  const setScreen = useGameStore((s) => s.setScreen)
  const [name, setName] = useState('')
  const P = usePortraitMenu()
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { warmUp() }, [])
  const enter = async (isNew) => {
    setBusy(true); setNotice(null)
    const error = await joinRoom({ name: clean, code, create: isNew })
    setBusy(false)
    if (error) setNotice(error)
    else if (useRoom.getState().status !== 'off') { if (useGameStore.getState().currentScreen === 'multiName') setScreen('multiRoom') }
  }
  const clean = name.trim()
  return (
    <div className="alt-screen">
      <EdelBackdrop />
      <div className="edel-fill" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <AltInline mode="multi" />
        <h2 className="alt-h2" style={{ fontSize: P ? 30 : 44, marginBottom: P ? 18 : 28 }}>Antes de entrar en la sala</h2>
        <div className="edel-panel edel-hud" style={{ width: P ? 'calc(100% - 28px)' : 460, boxSizing: 'border-box', padding: P ? '22px 18px 20px' : '34px 38px 30px', boxShadow: '0 30px 70px rgba(0,0,0,.5)' }}>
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
            <button className="edel-ghost" disabled={busy || !clean || cleanCode(code).length < 4} style={{ flex: 1, padding: 14, fontSize: 15 }} onClick={() => enter(false)}>Unirme</button>
            <button className="edel-btn" disabled={busy || !clean} style={{ flex: 1.3, padding: 14, fontSize: 15 }}
              onClick={() => enter(true)}>{busy ? 'Conectando…' : 'Crear sala'}</button>
          </div>
          {notice && <Soon>{notice}</Soon>}
        </div>
        <PoweredBy style={{ marginTop: 22 }} />
      </div>
      <div className="alt-bar"><button className="edel-ghost" onClick={() => { leaveRoom(); setScreen('lobby') }}>← Portada</button></div>
    </div>
  )
}

function Seat({ name, me, text, inside }) {
  const P = usePortraitMenu()
  return (
    <div className="edel-panel" style={{ width: P ? '100%' : 330, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', opacity: inside ? 1 : 0.7, borderStyle: inside ? 'solid' : 'dashed' }}>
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
  const room = useRoom()
  const P = usePortraitMenu()
  if (room.status === 'off') return <MultiNameScreen />
  const { shared, me, partner, partnerOnline } = room
  const other = partnerOnline ? partner : null
  const mine = pickOf(me, shared)
  const theirs = other ? pickOf(other.id, shared) : null
  const leave = () => { leaveRoom(); setScreen('lobby') }
  const says = (id) => (id ? `Juega con ${ROUTE[id].name}` : 'Sin protagonista todavía')
  const playing = other?.progress?.inGame && other.progress.run === shared.run
  const multiEps = Object.keys(EPISODES).map(Number).filter((ep) => EPISODES[ep].modes.includes('multi'))
  const choose = (id) => changeShared({ owner: me, pick: id })
  return (
    <div className="alt-screen">
      <EdelBackdrop />
      <div className="edel-fill" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: P ? '64px 16px 40px' : '16px 60px 0', boxSizing: 'border-box', overflowY: P ? 'auto' : undefined }}>
        <AltInline mode="multi" />
        <h2 className="alt-h2" style={{ fontSize: P ? 30 : 38 }}>Sala de espera</h2>
        <div style={ui({ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 10, fontWeight: 700, fontSize: 13, color: '#c9c3e6' })}>
          Código de sala
          <span className="edel-hud" style={{ padding: '6px 14px', border: '1.5px solid rgba(255,95,208,.6)', fontFamily: "'Space Mono', monospace", fontSize: 16, letterSpacing: '0.3em', color: '#fff' }}>{room.code.slice(0, 2)}·{room.code.slice(2)}</span>
          <span style={{ color: '#8f8bb8' }}>· máximo 2 jugadoras</span>
        </div>
        <div style={{ display: 'flex', flexDirection: P ? 'column' : 'row', alignSelf: P ? 'stretch' : 'auto', gap: P ? 10 : 20, marginTop: 16 }}>
          <Seat name={room.name} me inside text={says(mine)} />
          <Seat name={other?.name} inside={!!other} text={other ? (playing ? 'Está jugando' : says(theirs)) : 'Esperando a la otra jugadora…'} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: P ? '100%' : 680, marginTop: 16 }}>
          <span className="alt-kick">ELEGID PROTAGONISTA</span>
          <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, rgba(255,95,208,.5), rgba(207,178,255,.25))' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: P ? 'column' : 'row', alignSelf: P ? 'stretch' : 'auto', gap: P ? 10 : 40, marginTop: 12 }}>
          {PROTAGONISTS.map((p) => {
            const r = ROUTE[p.id]
            const on = mine === p.id
            const taken = other && theirs === p.id
            return (
              <button key={p.id} aria-pressed={on} disabled={taken || playing} onClick={() => choose(p.id)}
                style={{ width: P ? '100%' : 300, boxSizing: 'border-box', flexShrink: 0, display: 'flex', gap: 16, alignItems: 'center', padding: 10, textAlign: 'left', background: 'rgba(30,30,72,.62)', border: `1.5px solid ${on ? '#ff5fd0' : 'rgba(255,95,208,.45)'}`, boxShadow: on ? '0 0 24px rgba(255,95,208,.4)' : 'none' }}>
                <span style={{ flexShrink: 0, width: P ? 72 : 96, height: P ? 72 : 96, overflow: 'hidden', background: r.light, border: `2px solid ${r.card}` }}><img src={`/assets/sprites/${p.id}/${p.id === 'soledad' || p.id === 'ayla' ? 'arc2' : 'arc1'}.webp`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0', display: 'block' }} /></span>
                <span>
                  <span style={{ display: 'block', fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 26, color: '#f4efff' }}>{r.name}</span>
                  <span style={ui({ display: 'block', marginTop: 2, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: r.cardText })}>{p.age} · {p.nationality}</span>
                  <span style={ui({ display: 'inline-flex', marginTop: 10, padding: '4px 10px', fontSize: 11, border: '1.5px solid rgba(255,95,208,.5)', color: on ? '#1d1b48' : '#ff8fdc', background: on ? '#ff5fd0' : 'transparent' })}>{on ? 'Elegida' : taken ? `De ${other.name}` : 'Elegir'}</span>
                </span>
              </button>
            )
          })}
        </div>
        {mine && other && !playing
          ? <button className="edel-ghost" style={{ marginTop: 12, padding: '7px 18px', fontSize: 13 }} onClick={() => choose(mine === 'soledad' ? 'ayla' : 'soledad')}>⇄ Cambiar entre nosotras</button>
          : <p style={{ margin: '14px 0 0', fontStyle: 'italic', fontSize: 16, color: '#ffd6f3', textAlign: 'center' }}>La primera que elija se queda con su protagonista; la otra recibe la que queda.</p>}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 16, maxWidth: 900 }}>
          <span className="alt-kick">EPISODIO</span>
          {multiEps.map((ep) => {
            const on = shared.ep === ep
            return (
              <button key={ep} aria-pressed={on} disabled={!!playing} onClick={() => changeShared({ ep })}
                style={ui({ padding: '9px 18px', fontSize: 14, border: '1.5px solid rgba(255,95,208,.5)', color: on ? '#1d1b48' : '#ff8fdc', background: on ? '#ff5fd0' : 'transparent' })}>{getEpisodeLabel(ep)}</button>
            )
          })}
        </div>
        <button className="edel-btn edel-hud" disabled={!other || !mine || room.status !== 'on'} style={{ marginTop: 14, padding: '12px 52px', fontSize: 18, letterSpacing: '0.05em' }}
          onClick={playing ? enterGame : startRun}>{playing ? 'Entrar en la partida' : 'Empezar partida'}</button>
        <p style={{ margin: '10px 0 0', fontSize: 14, color: '#c9c3e6', textAlign: 'center' }}>
          {room.status === 'lost' ? 'Se ha perdido la conexión. Reconectando…'
            : !other ? 'Pásale el código a la otra jugadora para que entre.'
              : !mine ? 'Elegid protagonista para poder empezar.'
                : 'Cada una juega su ruta y os esperáis en las decisiones.'}
        </p>
      </div>
      <div className="alt-bar"><button className="edel-ghost" onClick={leave}>← Portada</button></div>
      {!P && <PoweredBy style={{ position: 'absolute', bottom: 18, left: 24 }} />}
    </div>
  )
}

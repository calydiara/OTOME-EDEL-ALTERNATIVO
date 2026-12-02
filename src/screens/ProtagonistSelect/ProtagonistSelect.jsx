import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { PROTAGONISTS } from '../../constants/characters'
import { ROUTE } from '../../constants/theme'
import { AltBar, AltInline, EdelBackdrop, PoweredBy } from '../../components/Edel/Edel'

const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })
const LINES = {
  soledad: ['Su historia ya estaba escrita', '…con tinta que aún se puede borrar.'],
  ayla: ['Esa foto ya estaba hecha', '…pero se puede volver a revelar.'],
}

/** En solitario · «¿A quién le cambias la historia?» */
export default function ProtagonistSelect() {
  const setScreen = useGameStore((s) => s.setScreen)
  const selectProtagonist = useGameStore((s) => s.selectProtagonist)
  const [pick, setPick] = useState(null)
  return (
    <div className="alt-screen">
      <EdelBackdrop />
      <div className="edel-fill" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 84 }}>
        <AltInline mode="solo" />
        <h2 className="alt-h2" style={{ fontSize: 46, lineHeight: 1.2 }}>¿A quién le cambias la historia?</h2>
        <div style={{ display: 'flex', gap: 44, marginTop: 34 }}>
          {PROTAGONISTS.map((p, i) => {
            const r = ROUTE[p.id]
            const on = pick === p.id
            return (
              <button key={p.id} aria-pressed={on} className={`alt-sel ${on ? 'on' : pick ? 'off' : ''}`}
                style={{ transform: `rotate(${i ? 1.2 : -1.2}deg)` }} onClick={() => setPick(p.id)}>
                <span className="alt-tape" aria-hidden="true" style={i ? { right: 40, transform: 'rotate(5deg)' } : { left: 40, transform: 'rotate(-4deg)' }} />
                <span style={{ position: 'relative', flexShrink: 0, width: 200, alignSelf: 'stretch', overflow: 'hidden', background: r.light, borderRight: `2px solid ${r.card}` }}>
                  <img src={`/assets/sprites/${p.id}/arc1.webp`} alt={r.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0' }} />
                </span>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: '26px 24px 22px' }}>
                  <span style={ui({ fontSize: 11, letterSpacing: '0.2em', color: '#ff8fdc' })}>RUTA ALTERNATIVA</span>
                  <span style={{ marginTop: 4, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 46, lineHeight: 1 }}>{r.name}</span>
                  <span style={ui({ marginTop: 6, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: r.cardText })}>{p.age} · {p.nationality}</span>
                  <span style={{ marginTop: 18, fontSize: 15, color: '#c9c3e6' }}><span className="alt-struck">{LINES[p.id][0]}</span></span>
                  <span style={{ marginTop: 2, fontFamily: "'Caveat', cursive", fontWeight: 700, fontSize: 28, color: '#fff' }}>{LINES[p.id][1]}</span>
                  <span style={ui({ marginTop: 'auto', fontSize: 12, letterSpacing: '0.08em', color: on ? '#ff8fdc' : '#8f8bb8' })}>{on ? '✦ Elegida' : 'Toca para elegirla'}</span>
                </span>
              </button>
            )
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 34 }}>
          <span style={ui({ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, letterSpacing: '0.14em', color: '#8f8bb8' })}>POVS DE NPC <span style={{ padding: '2px 8px', border: '1px solid rgba(207,178,255,.4)', color: '#c9c3e6' }}>0 / 5</span></span>
          <button className="edel-btn edel-hud" disabled={!pick} style={{ padding: '16px 54px', fontSize: 18, letterSpacing: '0.05em' }}
            onClick={() => { selectProtagonist(pick); setScreen('episodeList') }}>
            {pick ? `Jugar con ${ROUTE[pick].name}` : 'Elige protagonista'}
          </button>
          <PoweredBy />
        </div>
      </div>
      <AltBar back={{ to: 'lobby', label: 'Portada' }} setScreen={(id) => { if (pick) selectProtagonist(pick); setScreen(id) }} />
    </div>
  )
}

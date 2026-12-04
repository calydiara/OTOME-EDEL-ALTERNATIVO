import { useGameStore } from '../../store/gameStore'
import { leaveRoom } from '../../multi/room'
import { AltLogo, EdelBackdrop, PoweredBy, Spark } from '../../components/Edel/Edel'
import { usePortraitMenu } from '../../hooks/useMobileLandscape'

const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })
const icon = { width: 30, height: 30, fill: 'none', stroke: '#ff5fd0', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }

function ModeCard({ icon: path, tag, tagStyle, title, text, cta, onClick }) {
  return (
    <button className="mode-card edel-hud" onClick={onClick}>
      <span style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between' }}>
        <svg viewBox="0 0 24 24" aria-hidden="true" style={icon}>{path}</svg>
        <span className="mode-tag" style={tagStyle}>{tag}</span>
      </span>
      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 30, lineHeight: 1 }}>{title}</span>
      <span className="mode-text" style={{ fontSize: 14, lineHeight: 1.5, color: '#c9c3e6' }}>{text}</span>
      <span style={ui({ marginTop: 4, fontSize: 13, letterSpacing: '0.08em', color: '#ff8fdc' })}>{cta} →</span>
    </button>
  )
}

/** Portada: logo y elección de modalidad (en solitario / multijugador). */
export default function LobbyScreen() {
  const setScreen = useGameStore((s) => s.setScreen)
  const setGameMode = useGameStore((s) => s.setGameMode)
  const go = (mode, screen) => { leaveRoom(); setGameMode(mode); setScreen(screen) }
  const P = usePortraitMenu()
  const rule = { width: P ? 22 : 46, height: 1, background: 'rgba(255,95,208,.7)' }
  return (
    <div className="alt-screen">
      <div className="edel-sky edel-fill" />
      <img src="/assets/portada_otomeEDEL_alternativo.webp" alt="" className={P ? 'alt-pan' : 'alt-cover'} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: P ? '108%' : '100%', objectFit: 'cover' }} />
      <div className="edel-fill" style={{ pointerEvents: 'none', background: P ? 'linear-gradient(rgba(20,20,46,0) 0%, rgba(20,20,46,0) 30%, rgba(20,20,46,.6) 42%, rgba(20,20,46,.93) 56%, rgba(20,20,46,.97) 100%)' : 'linear-gradient(rgba(20,20,46,0) 0%, rgba(20,20,46,0) 34%, rgba(20,20,46,.55) 52%, rgba(20,20,46,.9) 74%, rgba(20,20,46,.96) 100%)' }} />
      <EdelBackdrop sky={false} />
      <Spark size={30} color="#ff5fd0" style={{ position: 'absolute', top: 90, left: 80, animation: 'heartDrift 5s ease-in-out infinite' }} />
      <Spark size={24} color="#ffd6f3" style={{ position: 'absolute', top: 150, right: 110, animation: 'heartDrift 5.6s ease-in-out infinite' }} />
      <div className="edel-fill" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'center', padding: P ? '0 18px 50px' : '0 0 92px' }}>
        <AltLogo size={P ? 62 : 108} tracking="0.18em" />
        <div style={{ display: 'flex', alignItems: 'center', gap: P ? 10 : 18, marginTop: P ? 22 : 42 }}>
          <span style={rule} />
          <span style={{ fontStyle: 'italic', fontSize: P ? 16 : 20, color: '#ffd6f3', letterSpacing: '0.04em' }}>¿y si no hubiera pasado así?</span>
          <span style={rule} />
        </div>
        <div className="alt-kick" style={{ marginTop: P ? 12 : 24 }}>ELIGE CÓMO JUGAR</div>
        <div style={{ display: 'flex', flexDirection: P ? 'column' : 'row', alignSelf: P ? 'stretch' : 'auto', gap: P ? 12 : 28, marginTop: P ? 12 : 16 }}>
          <ModeCard title="En solitario" tag="1 jugadora" cta="Jugar sola" onClick={() => go('solo', 'protagonistSelect')}
            tagStyle={{ border: '1.5px solid rgba(207,178,255,.55)', color: '#e9dcff' }}
            text="Elige protagonista y escribe tu propia versión de lo que pasó."
            icon={<><circle cx="12" cy="8" r="3.6" /><path d="M5 20c1-4 4-6 7-6s6 2 7 6" /></>} />
          <ModeCard title="Multijugador" tag="2 jugadoras" cta="Crear o unirse a sala" onClick={() => go('multi', 'multiName')}
            tagStyle={{ background: '#ff5fd0', color: '#1d1b48' }}
            text="Entrad las dos en la sala, repartíos a Ayla y Soledad y decidid juntas."
            icon={<><circle cx="8.5" cy="8.5" r="3.2" /><circle cx="16.5" cy="9.5" r="2.6" /><path d="M2.5 20c.8-3.6 3.4-5.4 6-5.4s5.2 1.8 6 5.4" /><path d="M15 14.8c2.6-.3 5.4 1.2 6.3 4.7" /></>} />
        </div>
      </div>
      <PoweredBy style={{ position: 'absolute', bottom: 20, left: 0, right: 0 }} />
    </div>
  )
}

import { useGameStore } from '../../store/gameStore'
import { AltLogo, EdelBackdrop, PoweredBy } from '../../components/Edel/Edel'
import { usePortraitMenu } from '../../hooks/useMobileLandscape'

const h3 = { margin: '0 0 8px', fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: 12, letterSpacing: '0.18em', color: '#ff8fdc' }
const p = { margin: 0, fontSize: 15, lineHeight: 1.55, color: '#c9c3e6', textWrap: 'pretty' }
const cap = { ...h3, fontSize: 10, letterSpacing: '0.16em', color: '#8f8bb8', marginBottom: 4 }

export default function CreditsScreen() {
  const setScreen = useGameStore((s) => s.setScreen)
  const P = usePortraitMenu()
  return (
    <div className="alt-screen">
      <EdelBackdrop />
      <div className="edel-fill" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'safe center', overflowY: 'auto', padding: P ? '20px 14px' : '20px 0' }}>
        <AltLogo size={48} as="div" />
        <h2 className="alt-h2" style={{ fontSize: 34, marginTop: 24 }}>Créditos</h2>
        <div className="edel-panel edel-hud" style={{ width: P ? '100%' : 820, boxSizing: 'border-box', flexShrink: 0, marginTop: 14, padding: P ? '20px 18px' : '28px 44px 24px', boxShadow: '0 30px 70px rgba(0,0,0,.45)' }}>
          <p style={{ margin: 0, fontSize: P ? 16 : 18, lineHeight: 1.55, textWrap: 'pretty' }}>EDEL alternativo es un juego interactivo construido para generar realidades alternativas a la campaña de rol «EDEL». Aquí la historia puede ir por caminos que en la mesa nunca se tomaron, y todo gira en torno a una pregunta: <b style={{ color: '#ff8fdc' }}>¿qué pasa cuando las protagonistas atraviesan la cuarta pared?</b></p>
          <div style={{ display: 'grid', gridTemplateColumns: P ? '1fr' : '1fr 1fr', gap: P ? 18 : '22px 36px', marginTop: 24 }}>
            <div><h3 style={h3}>EPISODIOS ESPECIALES</h3><p style={p}>No todos los episodios de la campaña tendrán su versión especial: solo los que tengan sentido en cada momento vital de las jugadoras. Cada uno lleva su fecha de publicación, para que se vea cuándo se creó y en qué punto de su vida estaban ellas entonces.</p></div>
            <div><h3 style={h3}>HISTORIAS QUE NO PASARON</h3><p style={p}>También caben episodios que nunca ocurrieron en la serie, como el especial de las elecciones del 29N o uno en la ruta de Sara para preparar el teórico del carnet de conducir… y dejar de fallar preguntas por no leerlas bien.</p></div>
            <div><h3 style={h3}>CAMEOS Y GUIÑOS</h3><p style={p}>Solo aquí pueden aparecer cameos de personajes de otros otomes y de personas reales de la vida de las jugadoras, además de guiños a conversaciones personales.</p></div>
            <div style={{ padding: '14px 16px', border: '1.5px dashed rgba(255,95,208,.55)', background: 'rgba(255,95,208,.08)' }}><h3 style={{ ...h3, color: '#fff' }}>PRIVACIDAD</h3><p style={{ ...p, color: '#f4efff' }}>En ningún momento se mencionan datos personales de las jugadoras. Su privacidad se respeta siempre.</p></div>
          </div>
          <div style={{ height: 1, margin: '22px 0 16px', background: 'linear-gradient(90deg, transparent, rgba(255,95,208,.6), transparent)' }} />
          <div style={{ display: 'grid', gridTemplateColumns: P ? '1fr' : 'repeat(3, 1fr)', gap: 18, textAlign: 'center', fontSize: 14, color: '#c9c3e6' }}>
            <div><div style={cap}>HISTORIA ORIGINAL Y DIRECCIÓN</div><b style={{ color: '#f4efff' }}>cadia.ink</b></div>
            <div><div style={cap}>DISEÑO Y ADAPTACIÓN INTERACTIVA</div><b style={{ color: '#f4efff' }}>saramarillo</b></div>
            <div><div style={cap}>PERSONAJES</div><b style={{ color: '#f0b45f' }}>Soledad</b> · saramarillo<br /><b style={{ color: '#8fe3a8' }}>Ayla</b> · isaweakness</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: P ? 'column' : 'row', alignItems: 'center', gap: 18, marginTop: 16 }}>
          <button className="edel-ghost edel-hud" style={{ padding: '12px 30px', fontSize: 15 }} onClick={() => setScreen(useGameStore.getState().gameBehind ? 'game' : 'protagonistSelect')}>{useGameStore.getState().gameBehind ? 'Volver al episodio' : 'Volver'}</button>
          <PoweredBy />
        </div>
      </div>
    </div>
  )
}

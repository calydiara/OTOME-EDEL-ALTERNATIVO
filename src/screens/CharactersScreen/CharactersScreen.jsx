import { useGameStore } from '../../store/gameStore'
import { NPC_CHARACTERS, PROTAGONISTS } from '../../constants/characters'
import { ROUTE } from '../../constants/theme'
import { RouteScreen, RouteTabs, useRouteId } from '../../components/RouteScreen'
import { usePortraitMenu } from '../../hooks/useMobileLandscape'

const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })

export default function CharactersScreen() {
  const id = useRouteId()
  const affinities = useGameStore((s) => s.affinities[id]) ?? {}
  const P = usePortraitMenu()
  const met = useGameStore((s) => s.encounteredNPCs[id]) ?? []
  const people = [
    ...PROTAGONISTS.filter((p) => p.id !== id).map((p) => ({ ...p, name: ROUTE[p.id].name, role: `Ruta ${ROUTE[p.id].name}`, color: ROUTE[p.id].card })),
    ...NPC_CHARACTERS.filter((c) => !c.hideFromList && (!c.protagonistOnly || c.protagonistOnly === id)),
  ].filter((c) => met.includes(c.id))

  return (
    <RouteScreen active="characters">
      <div style={{ display: 'flex', flexDirection: P ? 'column' : 'row', alignItems: P ? 'stretch' : 'center', gap: P ? 8 : 0, justifyContent: 'space-between' }}>
        <h2 className="alt-h2" style={{ fontSize: P ? 30 : 42 }}>Personajes</h2>
        <RouteTabs />
      </div>
      <p style={{ margin: '6px 0 0', fontFamily: "'Nunito', sans-serif", fontSize: 13, letterSpacing: '0.06em', color: '#a9a5cc' }}>Solo se muestran los personajes que ya han aparecido. La afinidad es la de tu última partida de «29N».</p>
      {people.length === 0 && <p style={{ marginTop: 40, fontSize: 17, color: '#c9c3e6' }}>Todavía no has conocido a nadie en esta ruta.</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: P ? 16 : 26, marginTop: P ? 18 : 26 }}>
        {people.map((c) => {
          const v = affinities[c.id] ?? 0
          const neg = v < 0
          return (
            <div key={c.id} className="edel-panel edel-hud" style={{ width: P ? '100%' : 300, borderTop: `4px solid ${c.color}`, boxShadow: '0 14px 34px rgba(0,0,0,.3)' }}>
              <div style={{ display: 'flex', gap: 16, padding: '22px 22px 0' }}>
                <div style={{ width: 84, height: 84, flexShrink: 0, overflow: 'hidden', border: `2px solid ${c.color}`, background: '#e9dcff' }}>
                  <img src={c.avatar} alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `/assets/sprites/${c.spriteDir ?? c.id}/arc1.webp` }} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0', display: 'block' }} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 26, lineHeight: 1.1 }}>{c.name}</div>
                  <div style={ui({ marginTop: 4, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: `color-mix(in srgb, ${c.color} 45%, white)` })}>{c.role}</div>
                </div>
              </div>
              <div style={{ padding: '18px 22px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={ui({ fontSize: 11, letterSpacing: '0.1em', color: '#a9a5cc' })}>AFINIDAD</span>
                  <span style={ui({ fontSize: 13, color: neg ? '#c9c9d4' : '#ff8fdc' })}>{neg ? `−${-v}` : v}%</span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.abs(v)}%`, background: neg ? 'linear-gradient(90deg,#8b8b97,#d6d6de)' : 'linear-gradient(90deg,#c2187f,#ff5fd0)' }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </RouteScreen>
  )
}
